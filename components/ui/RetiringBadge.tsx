import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { getRetirementStatus } from '@/lib/retirement';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

type RetiringBadgeProps = {
  retirementDate?: string;
};

/** "Retiring soon" or "Retired" badge. Icon + text, so it does not rely on colour. Renders nothing otherwise. */
export default function RetiringBadge({ retirementDate }: RetiringBadgeProps) {
  const status = getRetirementStatus(retirementDate);
  if (!status) return null;

  const isRetired = status === 'retired';
  return (
    <View style={[styles.badge, isRetired && styles.badgeRetired]}>
      <Ionicons
        name={isRetired ? 'close-circle-outline' : 'hourglass-outline'}
        size={13}
        color={isRetired ? Colors.textSecondary : Colors.retiring}
      />
      <Text style={[styles.text, isRetired && styles.textRetired]}>{isRetired ? 'Retired' : 'Retiring soon'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.retiring,
    backgroundColor: Colors.retiringBackground,
  },
  badgeRetired: {
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundDark,
  },
  text: {
    color: Colors.retiring,
    fontSize: FontSize.xs,
    fontWeight: 'bold',
  },
  textRetired: {
    color: Colors.textSecondary,
  },
});
