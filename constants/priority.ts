import { PALETTES } from '@/constants/theme';
import { Priority } from '@/types/LegoSet';

// Priority colours are the same in light and dark mode, so the light palette is used here.
const Colors = PALETTES.light;

/** Shape + label + colour for each priority, so it never relies on colour alone (colour-blind safe). */
export const PRIORITIES: Record<Priority, { label: string; symbol: string; color: string }> = {
  high: { label: 'High', symbol: '♦', color: Colors.priorityHigh },
  medium: { label: 'Medium', symbol: '■', color: Colors.priorityMedium },
  low: { label: 'Low', symbol: '○', color: Colors.priorityLow },
};

export const PRIORITY_ORDER: Priority[] = ['high', 'medium', 'low'];
