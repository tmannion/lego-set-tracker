export type LegoSet = {
  id: string;
  name: string;
  number: number;
  theme: string;
  price: number;
  pieceCount: number;
  imageUrl?: string;
  stores?: string[];
  retirementDate?: string; // local date, yyyy-mm-dd
  note?: string;
};

/** A set before it has been given an id. */
export type NewLegoSet = Omit<LegoSet, 'id'>;
