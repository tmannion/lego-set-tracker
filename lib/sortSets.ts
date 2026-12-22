import type { LegoSet, Priority } from '@/types/LegoSet';

export type SortKey = 'added' | 'price' | 'name' | 'retiring' | 'priority';

export const SORT_LABELS: Record<SortKey, string> = {
  added: 'Added',
  price: 'Price',
  name: 'Name',
  retiring: 'Retiring',
  priority: 'Priority',
};

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

/** Keep sets whose name or number contains the search text (case does not matter). */
export function searchSets(sets: LegoSet[], query: string): LegoSet[] {
  const q = query.trim().toLowerCase();
  if (!q) return sets;
  return sets.filter((set) => set.name.toLowerCase().includes(q) || String(set.number).includes(q));
}

/**
 * Sort a copy of the list. Added = oldest first (the saved order), Price = cheapest first,
 * Name = A-Z, Retiring = soonest date first, Priority = High first. Sets with no retire date
 * or no priority go last.
 */
export function sortSets(sets: LegoSet[], key: SortKey): LegoSet[] {
  const list = [...sets];
  switch (key) {
    case 'price':
      return list.sort((a, b) => a.price - b.price);
    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name));
    case 'retiring':
      // yyyy-mm-dd strings sort in date order; sets with no date go last.
      return list.sort((a, b) => {
        if (!a.retirementDate || !b.retirementDate) return (a.retirementDate ? 0 : 1) - (b.retirementDate ? 0 : 1);
        return a.retirementDate < b.retirementDate ? -1 : a.retirementDate > b.retirementDate ? 1 : 0;
      });
    case 'priority':
      return list.sort((a, b) => (a.priority ? PRIORITY_RANK[a.priority] : 3) - (b.priority ? PRIORITY_RANK[b.priority] : 3));
    default:
      return list;
  }
}
