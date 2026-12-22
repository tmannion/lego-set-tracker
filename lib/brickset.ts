// Brickset API v3: https://brickset.com/article/52664/api-version-3-documentation

const API_URL = 'https://brickset.com/api/v3.asmx';
const API_KEY = process.env.EXPO_PUBLIC_BRICKSET_KEY;

/** What a lookup can fill in on the set form. Missing values stay undefined. */
export type SetLookup = {
  number: string; // e.g. "10307" (without the -1 variant)
  name: string;
  theme: string;
  pieceCount?: number;
  price?: number;
  imageUrl?: string;
  retirementDate?: string; // yyyy-mm-dd
  setId?: number; // Brickset's own id, needed to fetch reviews
  reviewCount?: number;
};

// Only the fields of Brickset's `sets` class that we read.
type BricksetPrice = {
  retailPrice?: number | null;
  dateLastAvailable?: string | null;
};

type BricksetSet = {
  setID?: number;
  reviewCount?: number;
  number: string;
  name: string;
  theme: string;
  pieces?: number | null;
  image?: { imageURL?: string | null };
  exitDate?: string | null;
  LEGOCom?: { DE?: BricksetPrice };
  barcode?: { EAN?: string | null; UPC?: string | null };
};

type BricksetReview = {
  title?: string;
  review?: string; // HTML when HTML is true
  rating?: { overall?: number };
};

type BricksetResponse = {
  status: 'success' | 'error';
  message?: string;
  matches?: number;
  sets?: BricksetSet[];
  reviews?: BricksetReview[];
};

/** One review as plain text, ready to summarise. */
export type SetReview = {
  title: string;
  rating?: number; // overall, out of 5
  text: string;
};

export class LookupError extends Error {}

/** Short note shown under the set number after a successful lookup. */
export const foundMessage = (found: SetLookup) =>
  found.price === undefined ? 'Found it. No euro price on Brickset, so add one.' : 'Found it. Check the details below.';

// "2026-12-31T00:00:00Z" -> "2026-12-31"
const toDay = (date?: string | null) => (date ? date.slice(0, 10) : undefined);

// Call one Brickset API method (POST form) and return its reply.
async function callBrickset(method: string, params: Record<string, string>): Promise<BricksetResponse> {
  if (!API_KEY) {
    throw new LookupError('No Brickset key. Add EXPO_PUBLIC_BRICKSET_KEY to .env.local and restart Expo.');
  }

  // Built by hand: React Native's URLSearchParams has gaps on some versions.
  const fields: Record<string, string> = { apiKey: API_KEY, ...params };
  const body = Object.entries(fields)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  let data: BricksetResponse;
  try {
    const response = await fetch(`${API_URL}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    data = await response.json();
  } catch {
    throw new LookupError('Could not reach Brickset. Check your internet connection.');
  }

  if (data.status !== 'success') {
    throw new LookupError(`Brickset: ${data.message ?? 'unknown error'}`);
  }
  return data;
}

// Send one getSets search and return the matching sets.
async function getSets(params: Record<string, string>): Promise<BricksetSet[]> {
  const data = await callBrickset('getSets', { userHash: '', params: JSON.stringify(params) });
  return data.sets ?? [];
}

// Review text arrives as HTML. Keep the words, drop the tags.
const htmlToText = (html: string) =>
  html
    .replace(/<br\s*\/?>|<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/** Fetch a set's Brickset reviews as plain text. Uses one Brickset call. */
export async function getReviews(setId: number): Promise<SetReview[]> {
  const data = await callBrickset('getReviews', { setID: String(setId) });
  return (data.reviews ?? []).map((review) => ({
    title: review.title ?? '',
    rating: review.rating?.overall,
    text: htmlToText(review.review ?? ''),
  }));
}

const toLookup = (set: BricksetSet): SetLookup => {
  // LEGO.com Germany is the only euro price Brickset has; Irish prices are usually the same.
  const euro = set.LEGOCom?.DE;

  return {
    number: set.number,
    name: set.name,
    theme: set.theme,
    pieceCount: set.pieces ?? undefined,
    price: euro?.retailPrice ?? undefined,
    imageUrl: set.image?.imageURL ?? undefined,
    retirementDate: toDay(set.exitDate) ?? toDay(euro?.dateLastAvailable),
    setId: set.setID,
    reviewCount: set.reviewCount,
  };
};

/** Look up a set by its number, e.g. "10307" or "10307-1". */
export async function lookupSet(number: string): Promise<SetLookup> {
  const trimmed = number.trim();
  // Brickset wants {number}-{variant}; the first release of a set is variant 1.
  const setNumber = trimmed.includes('-') ? trimmed : `${trimmed}-1`;

  const set = (await getSets({ setNumber }))[0];
  if (!set) {
    throw new LookupError(`No set found with number ${setNumber}.`);
  }
  return toLookup(set);
}

/** Look up a set by the barcode on its box (EAN or UPC). */
export async function lookupBarcode(code: string): Promise<SetLookup> {
  // Brickset's free-text "query" also matches barcodes (checked 2026-12-22 with 75192's EAN).
  const sets = await getSets({ query: code });
  const set = sets.find((s) => s.barcode?.EAN === code || s.barcode?.UPC === code) ?? sets[0];
  if (!set) {
    throw new LookupError(`No set found for barcode ${code}.`);
  }
  return toLookup(set);
}
