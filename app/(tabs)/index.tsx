import SetCard from '@/components/SetCard';
import Button from '@/components/ui/Button';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { useSets } from '@/context/SetsContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

export default function Wishlist() {
  const { sets } = useSets();

  const totalPrice = sets.reduce((sum, set) => sum + set.price, 0);

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={[styles.list, sets.length === 0 && styles.listEmpty]}
      data={sets}
      keyExtractor={(set) => set.id}
      renderItem={({ item }) => (
        <SetCard set={item} onPress={() => router.push({ pathname: '/set/[id]', params: { id: item.id } })} />
      )}
      ListHeaderComponent={
        sets.length > 0 ? (
          <Text style={styles.subtitle}>
            {sets.length} {sets.length === 1 ? 'set' : 'sets'} · €{totalPrice.toFixed(2)}
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Ionicons name="cube-outline" size={64} color={Colors.accent} />
          <Text style={styles.emptyTitle}>No sets yet</Text>
          <Text style={styles.emptyText}>Add the LEGO sets you want, and they will show up here.</Text>
          <View style={styles.emptyButton}>
            <Button label="Add your first set" onPress={() => router.push('/set/new')} />
          </View>
        </View>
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
  listEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
  },
  empty: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    textAlign: 'center',
  },
  emptyButton: {
    alignSelf: 'stretch',
  },
});
