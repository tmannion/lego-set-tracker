import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Colors, FontSize, Spacing, Radius, themed } from '@/constants/theme';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'danger';
};

export default function Button({ label, onPress, variant = 'primary' }: Props) {
  const isDanger = variant === 'danger';

  return(
    <TouchableOpacity style={[styles.button, isDanger && styles.dangerButton]} onPress={onPress}>
      <Text style={[styles.buttonText, isDanger && styles.dangerText]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = themed(() => StyleSheet.create({
  button: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  buttonText: {
    color: Colors.onAccent,
    fontSize: FontSize.md,
    fontWeight: 'bold',
  },
  // Outlined, so the danger action is shown by text and outline, not colour alone.
  dangerButton: {
    backgroundColor: Colors.backgroundCard,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  dangerText: {
    color: Colors.error,
  },
}));
