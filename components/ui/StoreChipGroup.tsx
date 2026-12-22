import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type StoreChipGroupProps = {
  label: string;
  options: readonly string[];
  value: string[];
  onChange: (stores: string[]) => void;
  optional?: boolean;
};

/** Tappable store chips. Selected chips show a tick as well as colour (colour-blind safe). */
export default function StoreChipGroup({ label, options, value, onChange, optional = false }: StoreChipGroupProps) {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const [isAddingOther, setIsAddingOther] = useState(false);
  const [otherText, setOtherText] = useState('');

  // Show the fixed stores first, then any extra stores already on this set.
  const chips = [...options, ...value.filter((store) => !options.includes(store))];

  const toggle = (store: string) =>
    onChange(value.includes(store) ? value.filter((s) => s !== store) : [...value, store]);

  const addOther = () => {
    const store = otherText.trim();
    if (store && !value.includes(store)) onChange([...value, store]);
    setOtherText('');
    setIsAddingOther(false);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {label}
        {optional && <Text style={styles.optional}> (optional)</Text>}
      </Text>
      <View style={styles.chips}>
        {chips.map((store) => {
          const isSelected = value.includes(store);
          return (
            <Pressable
              key={store}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => toggle(store)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isSelected }}
            >
              {isSelected && <Ionicons name="checkmark" size={14} color={Colors.onAccent} />}
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{store}</Text>
            </Pressable>
          );
        })}
        {!isAddingOther && (
          <Pressable style={[styles.chip, styles.chipOther]} onPress={() => setIsAddingOther(true)}>
            <Ionicons name="add" size={14} color={Colors.accent} />
            <Text style={styles.chipText}>Other</Text>
          </Pressable>
        )}
      </View>
      {isAddingOther && (
        <TextInput
          style={styles.otherInput}
          placeholder="Store name, then Done"
          placeholderTextColor={Colors.textSecondary}
          value={otherText}
          onChangeText={setOtherText}
          onSubmitEditing={addOther}
          onBlur={addOther}
          returnKeyType="done"
          autoFocus
        />
      )}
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundInput,
  },
  chipSelected: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  chipOther: {
    borderStyle: 'dashed',
    borderColor: Colors.accent,
  },
  chipText: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
  },
  chipTextSelected: {
    color: Colors.onAccent,
    fontWeight: '600',
  },
  otherInput: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.backgroundInput,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
});
