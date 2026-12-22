/** Wishlist sets are "wanted"; sets you have are "owned". */
export type SetStatus = 'wanted' | 'owned';

export type Priority = 'high' | 'medium' | 'low';

export type LegoSet = {
  id: string;
  status: SetStatus;
  name: string;
  number: number;
  theme: string;
  price: number;
  pieceCount: number;
  imageUrl?: string;
  stores?: string[];
  retirementDate?: string; // local date, yyyy-mm-dd
  note?: string;
  priority?: Priority;
};

/** A set before it has been given an id. */
export type NewLegoSet = Omit<LegoSet, 'id'>;
