# LEGO Set Tracker — Project Standards

## Platform & Runtime

- **Expo SDK 57**, React Native 0.86, React 19.2, TypeScript.
- Target: **Expo Go** — do not use bare workflow features, native modules that
  require `expo prebuild`, or anything incompatible with Expo Go.
- Always check the Expo v57 docs at https://docs.expo.dev/versions/v57.0.0/
  before using any Expo API.
- Add Expo packages with `npx expo install <pkg>` so versions match SDK 57.
- Installs use the public npm registry (pinned in `.npmrc`).

## Navigation

- Use **Expo Router** file-based routing exclusively. No manual
  `NavigationContainer` or React Navigation wiring.
- Tab routes live in `app/(tabs)/`. New top-level screens go in `app/`.
- Link between screens with `<Link>` or `router.push()` from `expo-router`.

## Styling

- Use **`StyleSheet.create()`** only. No NativeWind, no Tailwind, no
  styled-components.
- All color, spacing, font-size, and border-radius tokens live in
  `constants/theme.ts`. Do not hardcode raw hex strings or magic numbers
  in component files — import from theme.
- Light theme: soft periwinkle background (`#F0F4FF`), white cards,
  indigo accent (`#5C6BC0`), orange secondary accent (`#FF6B35`), dark
  text (`#1A1D2E`).
- Status colors are always paired with a text label or shape so they are
  not hue-only (accessibility — user has red-green colorblindness).

## Component Architecture

- `components/ui/` — dumb, reusable primitives (`TextField`, `Button`,
  `DatePicker`, later `Badge`, `Chip`, etc.).
- `components/` — composed, app-specific components built from the
  primitives: `SetCard`.
- Each component gets its own file. No barrel `index.ts` re-exports
  unless explicitly requested.
- Props typed with an explicit `type XxxProps = { ... }` in the same file,
  above the component function.

## Data Layer

- Today sets are held in React Context (`context/SetsContext.tsx`) and
  are lost when the app restarts.
- On-device storage will use **`expo-sqlite`** (Expo Go compatible).
  Not Prisma (needs a Node server) and not MySQL (cannot run in Expo Go).

## Working Style

- **Vibe coding.** The goal is a simple, nice-to-use prototype. Build
  features directly: write the code, run the checks, explain briefly what
  changed. No line-by-line teaching.
- Keep changes small and focused on one task (one GitHub issue).
- Before committing, run `npx tsc --noEmit` and `npm run lint`.

## Code Quality

- Always use TypeScript with explicit prop types. Avoid `any`.
- Prefer functional components with hooks. No class components.
- Keep components focused — if a component needs to handle too many
  concerns, extract a child component or a custom hook.
- Follow React hooks rules: only call hooks at the top level of a
  function component or custom hook.
- Use `const` for all component functions and variables unless mutation
  is needed.
