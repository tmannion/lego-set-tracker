// Gemini API (generateContent): https://ai.google.dev/gemini-api/docs
import type { SetReview } from '@/lib/brickset';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_KEY;
// "-latest" alias follows Google's current Flash model. Override in .env.local if it stops working.
const MODEL = process.env.EXPO_PUBLIC_GEMINI_MODEL || 'gemini-flash-latest';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

// Keeps the request small. The two Eiffel Tower reviews are about 11,000 characters.
const MAX_REVIEW_CHARS = 30000;

export class SummaryError extends Error {}

export const hasGeminiKey = () => !!API_KEY;

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  error?: { message?: string };
};

/** Summarise a set's reviews as 3-5 short labelled bullets ("• Value: ..."). */
export async function summarizeReviews(setName: string, reviews: SetReview[]): Promise<string> {
  if (!API_KEY) {
    throw new SummaryError('No Gemini key. Add EXPO_PUBLIC_GEMINI_KEY to .env.local and restart Expo.');
  }

  const reviewText = reviews
    .map((r, i) => `Review ${i + 1}: ${r.title}${r.rating ? ` (${r.rating}/5)` : ''}\n${r.text}`)
    .join('\n\n')
    .slice(0, MAX_REVIEW_CHARS);

  const prompt =
    `Summarise these Brickset reviews of the LEGO set "${setName}" as 3 to 5 bullet points. ` +
    'Each bullet is one short sentence (at most 20 words) and starts with a label, such as ' +
    '"Value:", "Difficulty:", "Build:", "Display:" or "Downsides:". ' +
    'Start each bullet on a new line with "• ". Plain text only: no markdown, no intro, no closing line.\n\n' +
    reviewText;

  let data: GeminiResponse;
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    data = await response.json();
  } catch {
    throw new SummaryError('Could not reach Gemini. Check your internet connection.');
  }

  if (data.error) {
    throw new SummaryError(`Gemini: ${data.error.message ?? 'unknown error'}`);
  }
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
  if (!text) {
    throw new SummaryError('Gemini returned no summary.');
  }
  // Gemini sometimes uses markdown bullets ("* " / "- ") and **bold** anyway; show them as plain "• ".
  return text
    .split('\n')
    .map((line) => line.trim().replace(/^[*-]\s+/, '• ').replace(/\*\*/g, ''))
    .filter(Boolean)
    .join('\n');
}
