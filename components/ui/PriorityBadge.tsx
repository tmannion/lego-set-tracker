import { PRIORITIES } from '@/constants/priority';
import { Colors, FontSize, Radius, Spacing, themed } from '@/constants/theme';
import { Priority } from '@/types/LegoSet';
import { StyleSheet, Text, View } from 'react-native';

type PriorityBadgeProps = {
  priority?: Priority;
};

/** "♦ High" / "■ Medium" / "○ Low" badge. Renders nothing when there is no priority. */
export default function PriorityBadge({ priority }: PriorityBadgeProps) {
  if (!priority) return null;
  const { label, symbol, color } = PRIORITIES[priority];

  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.symbol, { color }]}>{symbol}</Text>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    borderWidth: 1,
    backgroundColor: Colors.backgroundCard,
  },
  symbol: {
    fontSize: FontSize.sm,
    fontWeight: 'bold',
  },
  text: {
    color: Colors.textPrimary,
    fontSize: FontSize.xs,
    fontWeight: 'bold',
  },
}));
