import SetCard from '@/components/SetCard';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { useSets } from '@/context/SetsContext';
import { FlatList, StyleSheet, Text } from 'react-native';

export default function Wishlist() {
  const { sets } = useSets();

  const totalPrice = sets.reduce((sum, set) => sum + set.price, 0);

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.list}
      data={sets}
      keyExtractor={(set) => set.id}
      renderItem={({ item }) => <SetCard set={item} />}
      ListHeaderComponent={
        <Text style={styles.subtitle}>
          {sets.length} sets · €{totalPrice.toFixed(2)}
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
  },
  list: {
    padding: Spacing.md,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
  },
});
