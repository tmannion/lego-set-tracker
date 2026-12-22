// Brickset API v3: https://brickset.com/article/52664/api-version-3-documentation

const API_URL = 'https://brickset.com/api/v3.asmx/getSets';
const API_KEY = process.env.EXPO_PUBLIC_BRICKSET_KEY;

/** What a lookup can fill in on the set form. Missing values stay undefined. */
export type SetLookup = {
  name: string;
  theme: string;
  pieceCount?: number;
  price?: number;
  imageUrl?: string;
  retirementDate?: string; // yyyy-mm-dd
};

// Only the fields of Brickset's `sets` class that we read.
type BricksetPrice = {
  retailPrice?: number | null;
  dateLastAvailable?: string | null;
};

type BricksetSet = {
  name: string;
  theme: string;
  pieces?: number | null;
  image?: { imageURL?: string | null };
  exitDate?: string | null;
  LEGOCom?: { DE?: BricksetPrice };
};

type BricksetResponse = {
  status: 'success' | 'error';
  message?: string;
  matches?: number;
  sets?: BricksetSet[];
};

export class LookupError extends Error {}

// "2026-12-31T00:00:00Z" -> "2026-12-31"
const toDay = (date?: string | null) => (date ? date.slice(0, 10) : undefined);

/** Look up a set by its number, e.g. "10307" or "10307-1". */
export async function lookupSet(number: string): Promise<SetLookup> {
  if (!API_KEY) {
    throw new LookupError('No Brickset key. Add EXPO_PUBLIC_BRICKSET_KEY to .env.local and restart Expo.');
  }

  const trimmed = number.trim();
  // Brickset wants {number}-{variant}; the first release of a set is variant 1.
  const setNumber = trimmed.includes('-') ? trimmed : `${trimmed}-1`;

  // Built by hand: React Native's URLSearchParams has gaps on some versions.
  const fields: Record<string, string> = {
    apiKey: API_KEY,
    userHash: '',
    params: JSON.stringify({ setNumber }),
  };
  const body = Object.entries(fields)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  let data: BricksetResponse;
  try {
    const response = await fetch(API_URL, {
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

  const set = data.sets?.[0];
  if (!set) {
    throw new LookupError(`No set found with number ${setNumber}.`);
  }

  // LEGO.com Germany is the only euro price Brickset has; Irish prices are usually the same.
  const euro = set.LEGOCom?.DE;

  return {
    name: set.name,
    theme: set.theme,
    pieceCount: set.pieces ?? undefined,
    price: euro?.retailPrice ?? undefined,
    imageUrl: set.image?.imageURL ?? undefined,
    retirementDate: toDay(set.exitDate) ?? toDay(euro?.dateLastAvailable),
  };
}
