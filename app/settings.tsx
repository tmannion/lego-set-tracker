import { Colors, FontSize, Radius, Spacing, themed } from '@/constants/theme';
import { AppearanceMode, useAppearance } from '@/context/AppearanceContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

// iOS closes a modal in about 0.35 s. Switching the palette redraws the whole app, and the router
// puts back whatever screen was open, so switching while Settings is still showing reopens it.
// Close it first, then switch once it has gone.
const MODAL_CLOSE_MS = 400;

const APPEARANCE_OPTIONS: { mode: AppearanceMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { mode: 'system', label: 'Match device', icon: 'phone-portrait-outline' },
  { mode: 'light', label: 'Light', icon: 'sunny-outline' },
  { mode: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export default function Settings() {
  const { mode, setMode } = useAppearance();

  const pick = (next: AppearanceMode) => {
    if (next === mode) return;
    router.back();
    setTimeout(() => setMode(next), MODAL_CLOSE_MS);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Appearance</Text>
      <View style={styles.card}>
        {APPEARANCE_OPTIONS.map((option, i) => {
          const isSelected = option.mode === mode;
          return (
            <Pressable
              key={option.mode}
              style={[styles.row, i < APPEARANCE_OPTIONS.length - 1 && styles.rowDivider]}
              onPress={() => pick(option.mode)}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
            >
              <Ionicons name={option.icon} size={20} color={Colors.textSecondary} />
              <Text style={styles.rowText}>{option.label}</Text>
              {isSelected && <Ionicons name="checkmark" size={20} color={Colors.accent} />}
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.note}>Picking a mode closes Settings and redraws the app.</Text>
    </ScrollView>
  );
}

const styles = themed(() => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
  },
  content: {
    padding: Spacing.md,
  },
  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowText: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  note: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    marginTop: Spacing.sm,
  },
}));
