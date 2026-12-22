import { ColorScheme, PALETTES, Palette } from '@/constants/theme';
import { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { Storage } from 'expo-sqlite/kv-store';

/** "system" follows the phone's light/dark setting. */
export type AppearanceMode = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'appearance';

const readMode = (): AppearanceMode => {
  const saved = Storage.getItemSync(STORAGE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
};

type AppearanceContextType = {
  mode: AppearanceMode;
  scheme: ColorScheme;
  colors: Palette;
  setMode: (mode: AppearanceMode) => void;
};

const AppearanceContext = createContext<AppearanceContextType | null>(null);

/**
 * Picks light or dark from the saved setting (or the phone) and hands the palette to every screen.
 * Screens read it with useColors() / useThemedStyles(), so a switch just repaints them in place.
 */
export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<AppearanceMode>(readMode);
  const deviceScheme = useColorScheme();
  const scheme: ColorScheme = mode === 'system' ? (deviceScheme === 'dark' ? 'dark' : 'light') : mode;

  const value = useMemo<AppearanceContextType>(
    () => ({
      mode,
      scheme,
      colors: PALETTES[scheme],
      setMode: (next) => {
        Storage.setItemSync(STORAGE_KEY, next);
        setModeState(next);
      },
    }),
    [mode, scheme],
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance(): AppearanceContextType {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error('useAppearance must be used inside AppearanceProvider');
  return context;
}

/** The active colour palette. */
export const useColors = (): Palette => useAppearance().colors;

// Each style factory is built once per palette and shared by every component that uses it.
const styleCache = new WeakMap<object, Map<Palette, unknown>>();

/**
 * Styles for the active palette. Define them outside the component:
 *   const makeStyles = (Colors: Palette) => StyleSheet.create({ ... });
 * then inside it: const styles = useThemedStyles(makeStyles);
 */
export function useThemedStyles<T>(makeStyles: (colors: Palette) => T): T {
  const colors = useColors();
  let byPalette = styleCache.get(makeStyles) as Map<Palette, T> | undefined;
  if (!byPalette) {
    byPalette = new Map();
    styleCache.set(makeStyles, byPalette);
  }
  let styles = byPalette.get(colors);
  if (!styles) {
    styles = makeStyles(colors);
    byPalette.set(colors, styles);
  }
  return styles;
}
