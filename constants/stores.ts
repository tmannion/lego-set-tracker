/** Stores offered as chips on the set form. Others can be added with "+ Other". */
export const STORES = ['Smyths IE', 'Amazon UK', 'Amazon IE', 'LEGO.com'] as const;

/** Search page for a set number on each store (opened from the Set details screen). */
export const STORE_SEARCH_URLS: Record<(typeof STORES)[number], (setNumber: number) => string> = {
  'Smyths IE': (n) => `https://www.smythstoys.com/ie/en-ie/search/?text=${n}`,
  'Amazon UK': (n) => `https://www.amazon.co.uk/s?k=LEGO+${n}`,
  'Amazon IE': (n) => `https://www.amazon.ie/s?k=LEGO+${n}`,
  'LEGO.com': (n) => `https://www.lego.com/en-ie/search?q=${n}`,
};
