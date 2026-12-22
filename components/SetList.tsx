import SetCard from '@/components/SetCard';
import Button from '@/components/ui/Button';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { useSets } from '@/context/SetsContext';
import { SetStatus } from '@/types/LegoSet';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

type SetListProps = {
  status: SetStatus;
};

const EMPTY_TEXT: Record<SetStatus, { title: string; text: string; button: string }> = {
  wanted: {
    title: 'No sets yet',
    text: 'Add the LEGO sets you want, and they will show up here.',
    button: 'Add your first set',
  },
  owned: {
    title: 'No owned sets yet',
    text: 'Add sets you have, or mark a wishlist set as owned.',
    button: 'Add a set you own',
  },
};

/** The Wishlist or Owned list: cards, a count and total, or a friendly empty message. */
export default function SetList({ status }: SetListProps) {
  const { sets: allSets } = useSets();
  const sets = allSets.filter((set) => set.status === status);
  const empty = EMPTY_TEXT[status];

  const totalPrice = sets.reduce((sum, set) => sum + set.price, 0);
  const addSet = () => router.push({ pathname: '/set/new', params: { status } });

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
          <Text style={styles.emptyTitle}>{empty.title}</Text>
          <Text style={styles.emptyText}>{empty.text}</Text>
          <View style={styles.emptyButton}>
            <Button label={empty.button} onPress={addSet} />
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
