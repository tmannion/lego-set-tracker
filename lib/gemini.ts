// Gemini API (generateContent): https://ai.google.dev/gemini-api/docs
import type { SetReview } from '@/lib/brickset';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_KEY;
// Free-tier text models, tried in order until one answers. All answered a test call on 2026-12-22
// (some were "high demand" at the time, which is why we fall through to the next).
// EXPO_PUBLIC_GEMINI_MODEL in .env.local, if set, is tried first.
const FREE_MODELS = [
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemma-4-31b-it',
];
const MODELS = [process.env.EXPO_PUBLIC_GEMINI_MODEL, ...FREE_MODELS].filter(
  (m, i, all): m is string => !!m && all.indexOf(m) === i,
);
const modelUrl = (model: string) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

// Busy models either fail fast (503) or hang; stop waiting after this and try the next one.
// In testing the free Lite models answered in under 1s; the hung ones never answered in 40s.
const MODEL_TIMEOUT_MS = 20000;

// Keeps the request small. The two Eiffel Tower reviews are about 11,000 characters.
const MAX_REVIEW_CHARS = 30000;

export class SummaryError extends Error {}

export const hasGeminiKey = () => !!API_KEY;

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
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

  const body = JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] });
  let lastError = 'no model answered';
  let text: string | undefined;

  for (const model of MODELS) {
    try {
      text = await askModel(model, body);
      break;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
  }

  if (!text) {
    throw new SummaryError(`Gemini: every model failed (last: ${lastError}). Try again later.`);
  }
  // Gemini sometimes uses markdown bullets ("* " / "- ") and **bold** anyway; show them as plain "• ".
  return text
    .split('\n')
    .map((line) => line.trim().replace(/^[*-]\s+/, '• ').replace(/\*\*/g, ''))
    .filter(Boolean)
    .join('\n');
}

// One generateContent call to one model. Throws on error, timeout or an empty reply.
async function askModel(model: string, body: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);
  let data: GeminiResponse;
  try {
    const response = await fetch(modelUrl(model), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY ?? '' },
      body,
      signal: controller.signal,
    });
    data = await response.json();
  } catch {
    throw new Error(controller.signal.aborted ? `${model} timed out` : 'could not reach Gemini');
  } finally {
    clearTimeout(timer);
  }

  if (data.error) {
    throw new Error(`${model}: ${data.error.message ?? 'unknown error'}`);
  }
  // Some models send their "thinking" as extra parts; keep only the answer.
  const text = data.candidates?.[0]?.content?.parts
    ?.filter((p) => !p.thought)
    .map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!text) {
    throw new Error(`${model} returned no summary`);
  }
  return text;
}
