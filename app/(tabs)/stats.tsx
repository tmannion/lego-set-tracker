import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useSets } from '@/context/SetsContext';
import { LegoSet } from '@/types/LegoSet';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

type Totals = { sets: number; value: number; pieces: number };

const totalsFor = (sets: LegoSet[]): Totals => ({
  sets: sets.length,
  value: sets.reduce((sum, set) => sum + set.price, 0),
  pieces: sets.reduce((sum, set) => sum + set.pieceCount, 0),
});

type StatsCardProps = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  totals: Totals;
};

const StatsCard = ({ title, icon, totals }: StatsCardProps) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <Ionicons name={icon} size={18} color={Colors.accent} />
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
    <View style={styles.numbers}>
      <View style={styles.number}>
        <Text style={styles.value}>{totals.sets}</Text>
        <Text style={styles.label}>{totals.sets === 1 ? 'Set' : 'Sets'}</Text>
      </View>
      <View style={styles.number}>
        <Text style={styles.value}>€{totals.value.toFixed(2)}</Text>
        <Text style={styles.label}>Value</Text>
      </View>
      <View style={styles.number}>
        <Text style={styles.value}>{totals.pieces.toLocaleString()}</Text>
        <Text style={styles.label}>Pieces</Text>
      </View>
    </View>
  </View>
);

export default function Stats() {
  const { sets } = useSets();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatsCard title="Wishlist" icon="heart" totals={totalsFor(sets.filter((s) => s.status === 'wanted'))} />
      <StatsCard title="Owned" icon="checkmark-circle" totals={totalsFor(sets.filter((s) => s.status === 'owned'))} />
      <StatsCard title="All sets" icon="cube" totals={totalsFor(sets)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },
  numbers: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  number: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
    borderRadius: Radius.md,
    padding: Spacing.sm,
  },
  value: {
    color: Colors.textPrice,
    fontSize: FontSize.md,
    fontWeight: 'bold',
  },
  label: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
  },
});
