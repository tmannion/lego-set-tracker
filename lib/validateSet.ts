import type { SetLookup } from '@/lib/brickset';
import { NewLegoSet, Priority, SetStatus } from '@/types/LegoSet';

/** Raw text from the set form, before it is turned into a set. */
export type SetFormValues = {
  status: SetStatus;
  priority: Priority | null;
  name: string;
  number: string;
  theme: string;
  price: string;
  pieceCount: string;
  imageUrl: string;
  stores: string[];
  retireDate: Date | null;
  note: string;
};

export type SetFormErrors = Partial<Record<'name' | 'number' | 'price' | 'theme' | 'pieceCount', string>>;

export const EMPTY_SET_FORM: SetFormValues = {
  status: 'wanted',
  priority: null,
  name: '',
  number: '',
  theme: '',
  price: '',
  pieceCount: '',
  imageUrl: '',
  stores: [],
  retireDate: null,
  note: '',
};

const isWholeNumber = (text: string) => /^\d+$/.test(text.trim());

// Accept "12,99" as well as "12.99"
const toPrice = (text: string) => Number(text.trim().replace(',', '.'));

// Local yyyy-mm-dd. toISOString() uses UTC, which gives the day before in Irish summer time.
const toDateString = (d: Date) => {
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

export const validateSet = (values: SetFormValues): SetFormErrors => {
  const errors: SetFormErrors = {};
  if (!values.name.trim()) errors.name = 'Enter a set name';
  if (!isWholeNumber(values.number)) errors.number = 'Enter a set number, e.g. 10307';
  const price = toPrice(values.price);
  if (!values.price.trim() || Number.isNaN(price) || price < 0) errors.price = 'Enter a price, e.g. 99.99';
  if (!values.theme.trim()) errors.theme = 'Enter a theme';
  if (!isWholeNumber(values.pieceCount)) errors.pieceCount = 'Enter a piece count';
  return errors;
};

// yyyy-mm-dd back to a local Date (new Date('yyyy-mm-dd') would read it as UTC).
export const fromDateString = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/** Fill the form from a saved set (for Edit). */
export const toFormValues = (set: NewLegoSet): SetFormValues => ({
  status: set.status,
  priority: set.priority ?? null,
  name: set.name,
  number: String(set.number),
  theme: set.theme,
  price: set.price.toFixed(2),
  pieceCount: String(set.pieceCount),
  imageUrl: set.imageUrl ?? '',
  stores: set.stores ?? [],
  retireDate: set.retirementDate ? fromDateString(set.retirementDate) : null,
  note: set.note ?? '',
});

/** Fill the form from a Brickset lookup. Values Brickset does not have keep what was typed. */
export const withLookup = (values: SetFormValues, found: SetLookup): SetFormValues => ({
  ...values,
  number: found.number,
  name: found.name,
  theme: found.theme,
  pieceCount: found.pieceCount !== undefined ? String(found.pieceCount) : values.pieceCount,
  price: found.price !== undefined ? found.price.toFixed(2) : values.price,
  imageUrl: found.imageUrl ?? values.imageUrl,
  retireDate: found.retirementDate ? fromDateString(found.retirementDate) : values.retireDate,
});

/** Turn valid form values into a set. Call validateSet first. */
export const toNewSet = (values: SetFormValues): NewLegoSet => ({
  status: values.status,
  priority: values.priority ?? undefined,
  name: values.name.trim(),
  number: parseInt(values.number, 10),
  theme: values.theme.trim(),
  price: toPrice(values.price),
  pieceCount: parseInt(values.pieceCount, 10),
  imageUrl: values.imageUrl.trim() || undefined,
  stores: values.stores.length > 0 ? values.stores : undefined,
  retirementDate: values.retireDate ? toDateString(values.retireDate) : undefined,
  note: values.note.trim() || undefined,
});
