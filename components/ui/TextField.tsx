import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import { View, Text, TextInput, StyleSheet, KeyboardTypeOptions } from 'react-native';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';

type TextFieldProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: KeyboardTypeOptions;
  optional?: boolean;
  lineNo?: number;
  error?: string;
};

export default function TextField({ label, placeholder, value,  onChangeText,  keyboardType = 'default',  optional = false, lineNo = 1, error }: TextFieldProps) {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const isMultiline = lineNo > 1;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {label}
        {optional && <Text style={styles.optional}> (optional)</Text>}
      </Text>
      <TextInput
        multiline={isMultiline}
        numberOfLines={lineNo}
        style={[styles.input, isMultiline && styles.inputMultiline, !!error && styles.inputError]}
        placeholder={placeholder}
        placeholderTextColor={Colors.textSecondary}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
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
  input: {
    backgroundColor: Colors.backgroundInput,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  inputMultiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: Colors.error,
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
  },
});
