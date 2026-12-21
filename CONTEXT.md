# LEGO Set Tracker — Project Context

## What this app is

A simple mobile wishlist for LEGO sets. Add the sets you want, with price,
piece count, theme, picture, stores, retirement date and notes, and see
them in one list with a running total.

MVP goal: a first prototype that is nice to use and keeps your sets after
the app closes. Later ideas (owned sets, store price lookups, alerts) are
out of scope for the MVP.

Built with: Expo SDK 57, Expo Router, React Native 0.86, TypeScript, Expo Go.

Tasks: [GitHub Issues](https://github.com/tmannion/lego-set-tracker/issues).

---

## Current state

| Area | State |
|------|-------|
| Home tab (`app/(tabs)/index.tsx`) | Wishlist of `SetCard`s, set count and total € |
| Add tab (`app/(tabs)/add-item.tsx`) | Form with inline validation; clears after submit |
| Storage | In memory only (React Context), starts with 3 sample sets |
| Edit / delete | Not built yet |
| Card | Shows image, name, number, theme, price, pieces. Not stores, date or notes yet |

### File structure

```
app/
  _layout.tsx              — root layout, wraps everything in SetsProvider
  (tabs)/
    _layout.tsx            — tab bar, uses theme tokens
    index.tsx              — Wishlist screen, reads from SetsContext
    add-item.tsx           — Add Set form, writes to SetsContext

components/
  SetCard.tsx              — card with image, name/theme pill, price, piece count
  ui/
    TextField.tsx          — labelled TextInput with optional error text
    Button.tsx             — reusable TouchableOpacity button
    DatePicker.tsx         — controlled date field that opens a modal picker

constants/
  theme.ts                 — colour, spacing, radius, font size tokens

context/
  SetsContext.tsx          — React Context + SetsProvider for shared set list

data/
  dummy.ts                 — LegoSet type + DUMMY_SETS initial data
```

---

## Data shape (`data/dummy.ts`)

```ts
export type LegoSet = {
  id: string;
  name: string;
  number: number;
  theme: string;
  price: number;
  pieceCount: number;
  imageUrl?: string;
  stores?: string;
  retirementDate?: string; // local date, yyyy-mm-dd
  note?: string;
};
```

---

## Add Set form

| Field | Required | Rule |
|-------|----------|------|
| Set Name | yes | not blank |
| Set Number | yes | whole number |
| Price (€) | yes | number ≥ 0, accepts `12.99` or `12,99` |
| Theme | yes | not blank |
| Piece Count | yes | whole number |
| Image URL | no | |
| Available Stores | no | free text |
| Retire Date | no | date picker |
| Notes | no | multi-line |

- Errors show under each field after a failed submit.
- Empty optional fields are saved as `undefined`.
- `id` is `Date.now().toString()` until storage is added.

---

## Colour theme (`constants/theme.ts`)

Light theme: periwinkle background `#F0F4FF`, white cards, indigo accent
`#5C6BC0`, orange secondary `#FF6B35`, text `#1A1D2E` / `#6B7280`,
error `#DC2626`. Priority tokens (High ♦ / Medium ■ / Low ○) exist but are
not used yet.

---

## Dependencies worth knowing

- `react-native-modal-datetime-picker` — wraps the native date picker in a
  modal with Done/Cancel.
- `.npmrc` pins the public npm registry so the lockfile never points at a
  work registry.
