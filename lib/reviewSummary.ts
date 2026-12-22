import { LookupError, type SetLookup, getReviews, lookupSet } from '@/lib/brickset';
import { SummaryError, hasGeminiKey, summarizeReviews } from '@/lib/gemini';

export type ReviewSummaryResult = {
  summary?: string; // goes into Notes
  message: string; // short line shown above Notes
};

/** Fetch a looked-up set's Brickset reviews and have Gemini summarise them. Never throws. */
export async function getReviewSummary(found: SetLookup): Promise<ReviewSummaryResult> {
  if (!hasGeminiKey()) {
    return { message: 'Add EXPO_PUBLIC_GEMINI_KEY to .env.local to get a review summary.' };
  }
  // reviewCount comes with the lookup, so sets with no reviews cost no extra Brickset call.
  if (!found.setId || !found.reviewCount) {
    return { message: 'No reviews on Brickset for this set.' };
  }

  try {
    const reviews = (await getReviews(found.setId)).filter((r) => r.text);
    if (reviews.length === 0) {
      return { message: 'No reviews on Brickset for this set.' };
    }
    const summary = await summarizeReviews(found.name, reviews);
    const count = reviews.length === 1 ? '1 review' : `${reviews.length} reviews`;
    return { summary, message: `Review summary from ${count} on Brickset (by Gemini).` };
  } catch (error) {
    const reason = error instanceof LookupError || error instanceof SummaryError ? error.message : 'unknown error';
    return { message: `No review summary. ${reason}` };
  }
}

/** Review summary from just a set number (for the Summarise reviews button). Never throws. */
export async function getReviewSummaryForNumber(number: string): Promise<ReviewSummaryResult> {
  if (!number.trim()) {
    return { message: 'Type a set number first.' };
  }
  try {
    // One getSets call to find the set's Brickset id; the form's other fields are not touched.
    return await getReviewSummary(await lookupSet(number));
  } catch (error) {
    return { message: `No review summary. ${error instanceof LookupError ? error.message : 'unknown error'}` };
  }
}
