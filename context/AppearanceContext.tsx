import { ColorScheme, setColorScheme } from '@/constants/theme';
import { createContext, Fragment, useContext, useState } from 'react';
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
  setMode: (mode: AppearanceMode) => void;
};

const AppearanceContext = createContext<AppearanceContextType | null>(null);

/**
 * Picks light or dark from the saved setting (or the phone), switches the palette, and redraws
 * everything under it when the scheme changes. The redraw returns the app to its first screen.
 */
export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<AppearanceMode>(readMode);
  const deviceScheme = useColorScheme();
  const scheme: ColorScheme = mode === 'system' ? (deviceScheme === 'dark' ? 'dark' : 'light') : mode;

  // Set before the children render, so every style and colour read below uses this palette.
  setColorScheme(scheme);

  const setMode = (next: AppearanceMode) => {
    Storage.setItemSync(STORAGE_KEY, next);
    setModeState(next);
  };

  return (
    <AppearanceContext.Provider value={{ mode, scheme, setMode }}>
      {/* A new key remounts the app, so screens built with the old palette are redrawn. */}
      <Fragment key={scheme}>{children}</Fragment>
    </AppearanceContext.Provider>
  );
}

export function useAppearance(): AppearanceContextType {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error('useAppearance must be used inside AppearanceProvider');
  return context;
}
