import { Appearance } from 'react-native';

const LightColors = {
  // Backgrounds
  backgroundDark: '#F0F4FF',
  backgroundCard: '#FFFFFF',
  backgroundInput: '#FFFFFF',

  // Text
  textPrimary: '#1A1D2E',
  textSecondary: '#6B7280',
  textPrice: '#5C6BC0',

  // Accents
  accent: '#5C6BC0',
  accentSecondary: '#FF6B35',

  // Priority badges — shape + label paired for colorblind safety
  // High:   ♦ solid diamond
  priorityHigh: '#F43F5E',
  // Medium: ■ solid square
  priorityMedium: '#F59E0B',
  // Low:    ○ circle
  priorityLow: '#06B6D4',

  // Retiring soon
  retiring: '#FF6B35',
  retiringBackground: 'rgba(255, 107, 53, 0.12)',

  // Picture placeholder (soft indigo brick)
  placeholderBackground: '#E4E9FB',
  placeholderBrick: '#B8C1EC',

  // Home screen brick stripes (LEGO-style colours; blue matches the app icon)
  brickYellow: '#F5C400',
  brickYellowDark: '#C99F00',
  brickBlue: '#1C64D4',
  brickBlueDark: '#134BA3',
  brickOrange: '#FF6B35',
  brickOrangeDark: '#D65022',

  // Form errors
  error: '#DC2626',

  // Text and icons on accent / coloured buttons (white in both modes)
  onAccent: '#FFFFFF',
  // Behind set pictures: stays white in dark mode, because product photos have white backgrounds
  pictureBackground: '#FFFFFF',

  // Border / divider
  border: '#DDE3F0',
};

// Dark mode: same keys, darker surfaces and lighter text. Brick, priority and retiring colours stay the same.
const DarkColors: Palette = {
  ...LightColors,
  backgroundDark: '#11131C',
  backgroundCard: '#1C2030',
  backgroundInput: '#232838',
  textPrimary: '#EEF0F8',
  textSecondary: '#A0A6B8',
  textPrice: '#9FA8F0',
  accent: '#7C8BE8',
  retiringBackground: 'rgba(255, 107, 53, 0.18)',
  error: '#F87171',
  border: '#2E3447',
};

type Palette = { [K in keyof typeof LightColors]: string };

export type ColorScheme = 'light' | 'dark';

const PALETTES: Record<ColorScheme, Palette> = { light: LightColors, dark: DarkColors };
let activeScheme: ColorScheme = Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';

/** Switch the palette. AppearanceProvider calls this, then redraws the app so every screen picks it up. */
export function setColorScheme(scheme: ColorScheme) {
  activeScheme = scheme;
}

export const getColorScheme = () => activeScheme;

/** Always the colours of the active light/dark palette (reads it on every use). */
export const Colors: Palette = new Proxy({} as Palette, {
  get: (_target, key) => PALETTES[activeScheme][key as keyof Palette],
});

/**
 * StyleSheet that follows the active palette. Use instead of a plain StyleSheet.create:
 *   const styles = themed(() => StyleSheet.create({ ... }));
 * Each palette's styles are built once, the first time they are used.
 */
export function themed<T extends object>(make: () => T): T {
  const cache: Partial<Record<ColorScheme, T>> = {};
  const current = () => (cache[activeScheme] ??= make());
  return new Proxy({} as T, {
    get: (_target, key) => current()[key as keyof T],
  });
}

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 18,
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 24,
} as const;
