# LEGO Set Tracker — Project Context

## What this app is

A simple mobile wishlist for LEGO sets. Add the sets you want, with price,
piece count, theme, picture, stores, retirement date and notes, and see
them in one list with a running total.

MVP goal: a first prototype that is nice to use and keeps your sets after
the app closes. Later ideas (owned sets, store price lookups, alerts) are
out of scope for the MVP.

App name: **Brick List**. Icon: `assets/images/icon.png` (yellow brick + checklist on blue); splash, favicon and Android icons are cut from it.

Built with: Expo SDK 58, Expo Router, React Native 0.88, TypeScript, Expo Go.

Tasks: [GitHub Issues](https://github.com/tmannion/lego-set-tracker/issues).

---

## Current state

| Area | State |
|------|-------|
| Home (`app/(tabs)/index.tsx`) | Brick cards linking to Wishlist / Owned, Retiring soon card, fun facts |
| Wishlist (`app/(tabs)/wishlist.tsx`) | `SetCard` list, set count and total €, **+** in header; empty-list message with an Add button |
| Add a Set (`app/set/new.tsx`) | Modal form with inline validation; closes after save |
| Look up | Set Number + **Look up** fills name, theme, pieces, € price, image, retire date from Brickset |
| Scan | Barcode icon in Wishlist header → camera → filled Add form (EAN/UPC via Brickset `query`) |
| Storage | On the phone with `expo-sqlite` (`sets.db`); survives closing the app |
| Edit | Details screen → Edit → Save Changes |
| Delete | Details screen → Delete Set → confirm |
| Card | Shows image, name, number, theme, price, pieces. Tap opens Set details |
| Set details (`app/set/[id].tsx`) | All fields, including retire date, stores, notes |

### File structure

```
app/
  _layout.tsx              — root Stack, wraps everything in SetsProvider
  (tabs)/
    _layout.tsx            — Home / Wishlist / Owned tabs; Scan and + in each header
    index.tsx              — Home tab: brick cards (Wishlist, Owned, Retiring soon) + fun facts
    wishlist.tsx           — Wishlist tab (SetList status="wanted"; ?sort= from Home)
    owned.tsx              — Owned tab (SetList status="owned")
  settings.tsx             — Settings modal (hamburger, top left): Appearance
  scan.tsx                 — Scan a Set modal: camera reads box barcode / QR, looks up, opens Add filled in
  set/
    new.tsx                — Add a Set modal, uses SetForm, closes on save; ?prefill= from the scanner
    [id].tsx               — Set details: every field, opened by tapping a card; Edit in header
    [id]/edit.tsx          — Edit Set modal, SetForm filled from the saved set

components/
  BrickCard.tsx            — Home card: LEGO-brick stripe, totals, up to 4 set pictures
  SetList.tsx              — list for one status: search, sort chips, cards, count + total, empty message
  SetTile.tsx              — small grid card (brick top, picture, name, price)
  SwipeableSetCard.tsx     — SetCard with swipe actions: Owned / Wishlist, Delete
  SetCard.tsx              — card: brick top (yellow Wishlist / blue Owned), whole picture (contain), name/number/theme below, price, pieces
  SetForm.tsx              — the set form (Add and Edit)
  SetImage.tsx             — set picture with brick placeholder (no image / load failed)
  StoreLinks.tsx           — Shop list on Set details: opens each store's search for the set
  ui/
    TextField.tsx          — labelled TextInput with optional error text
    Button.tsx             — reusable button (primary / danger)
    DatePicker.tsx         — controlled date field with modal picker
    StoreChipGroup.tsx     — tappable store chips + "Other"
    BrickStripe.tsx        — LEGO-brick top (studs + stripe), shared by BrickCard and SetCard
    RetiringBadge.tsx      — "Retiring soon" / "Retired" badge (icon + text)
    PriorityBadge.tsx      — ♦ High / ■ Medium / ○ Low badge
    PrioritySelector.tsx   — priority choice on the form (wishlist sets only)

constants/priority.ts      — PRIORITIES: symbol, label, colour
constants/stores.ts        — STORES chip list + STORE_SEARCH_URLS (search page per store)
constants/theme.ts         — light + dark palettes (PALETTES), spacing, radius, font size tokens
context/AppearanceContext.tsx — Match device / Light / Dark (saved); useColors(), useThemedStyles()
context/SetsContext.tsx    — SetsProvider + useSets() hook, loads/saves via lib/storage
lib/brickset.ts            — lookupSet(number), lookupBarcode(code), getReviews(setId) via Brickset API v3
lib/gemini.ts              — summarizeReviews() via Gemini generateContent
lib/reviewSummary.ts       — getReviewSummary(): reviews → Gemini → text for Notes
lib/retirement.ts          — getRetirementStatus(): soon = within RETIRING_SOON_DAYS (90)
lib/scanCode.ts            — parseScannedCode(): barcode, set number in a QR, or unknown
lib/shareWishlist.ts       — wishlist as text for the Share sheet
lib/sortSets.ts            — searchSets(), sortSets(): Added / Price / Name / Retiring / Priority
lib/storage.ts             — SQLite table, migrate(), loadSets(), insertSet(), updateSetRow(), deleteSetRow()
lib/validateSet.ts         — form values, validation, form ↔ set
types/LegoSet.ts           — LegoSet / NewLegoSet types
```

---

## Data shape (`types/LegoSet.ts`)

```ts
export type LegoSet = {
  id: string;
  status: 'wanted' | 'owned'; // database v2 (#9); older sets are 'wanted'
  name: string;
  number: number;
  theme: string;
  price: number;
  pieceCount: number;
  imageUrl?: string;
  stores?: string[];        // saved as a JSON list
  retirementDate?: string; // local date, yyyy-mm-dd
  note?: string;
  priority?: 'high' | 'medium' | 'low'; // database v3 (#12)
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
| Available Stores | no | chips + Other |
| Retire Date | no | date picker |
| Notes | no | multi-line |

- Errors show under each field after a failed submit.
- Empty optional fields are saved as `undefined`.
- `id` is set by `addSet` with `Date.now().toString()`.

---

## Colour theme (`constants/theme.ts`)

Light theme: periwinkle background `#F0F4FF`, white cards, indigo accent
`#5C6BC0`, orange secondary `#FF6B35`, text `#1A1D2E` / `#6B7280`,
error `#DC2626`. Priority tokens (High ♦ / Medium ■ / Low ○) are used by `constants/priority.ts`.

---

## Dependencies worth knowing

- `react-native-modal-datetime-picker` — wraps the native date picker in a
  modal with Done/Cancel.
- `.npmrc` pins the public npm registry so the lockfile never points at a
  work registry.

---

## Brickset lookup (`lib/brickset.ts`)

- Needs a free key from https://brickset.com/tools/webservices/requestkey in
  `.env.local` as `EXPO_PUBLIC_BRICKSET_KEY` (see `.env.example`). Restart Expo after adding it.
- `getSets` with `setNumber` `{number}-1`. Price is LEGO.com **DE** (the only euro price);
  retire date is `exitDate`, else DE `dateLastAvailable`.
- The key ships inside the app (`EXPO_PUBLIC_`). Fine for a personal app.

---

## Review summary in Notes (`lib/reviewSummary.ts`)

- After a lookup or scan, if Notes is empty and Brickset says the set has reviews:
  `getReviews` (1 extra Brickset call) → Gemini summary (3-5 labelled bullets) → Notes.
- Needs `EXPO_PUBLIC_GEMINI_KEY` in `.env.local` (free key, no billing).
- Tries free models in order (`FREE_MODELS` in `lib/gemini.ts`), 20s each, until one answers.
  Optional `EXPO_PUBLIC_GEMINI_MODEL` is tried first.
- **Summarise reviews** button above Notes: summary from just the set number (1 getSets +
  1 getReviews call); adds below any Notes already there.
- Never replaces Notes you typed. Status line shows above Notes.

---

## Styles and dark mode

- Styles that use colours: `const makeStyles = (Colors: Palette) => StyleSheet.create({ ... });`
  outside the component, then `const styles = useThemedStyles(makeStyles);` inside it.
  Colours in JSX: `const Colors = useColors();`. Both come from `context/AppearanceContext.tsx`.
- A mode switch repaints screens in place (no reload). Use `Colors.onAccent` for text on coloured buttons.
- Settings → Appearance: Match device / Light / Dark, saved with `expo-sqlite/kv-store`.
  Takes effect straight away.
