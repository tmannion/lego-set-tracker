import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import { PRIORITIES, PRIORITY_ORDER } from '@/constants/priority';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import { Priority } from '@/types/LegoSet';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type PrioritySelectorProps = {
  value: Priority | null;
  onChange: (priority: Priority | null) => void;
};

/** High / Medium / Low choice. Tap the picked one again to clear it. */
export default function PrioritySelector({ value, onChange }: PrioritySelectorProps) {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        Priority<Text style={styles.optional}> (optional)</Text>
      </Text>
      <View style={styles.row}>
        {PRIORITY_ORDER.map((priority) => {
          const { label, symbol, color } = PRIORITIES[priority];
          const isSelected = value === priority;
          return (
            <Pressable
              key={priority}
              style={[styles.option, isSelected && { borderColor: color, backgroundColor: Colors.backgroundDark }]}
              onPress={() => onChange(isSelected ? null : priority)}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${label} priority`}
            >
              <Text style={[styles.symbol, { color }]}>{symbol}</Text>
              <Text style={[styles.text, isSelected && styles.textSelected]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const makeStyles = (Colors: Palette) => StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.md,
  },
  label: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  optional: {
    color: Colors.textSecondary,
    fontWeight: '400',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundInput,
  },
  symbol: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
  },
  text: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  textSelected: {
    color: Colors.textPrimary,
    fontWeight: 'bold',
  },
});
