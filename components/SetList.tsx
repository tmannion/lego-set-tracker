import SetCard from '@/components/SetCard';
import Button from '@/components/ui/Button';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useSets } from '@/context/SetsContext';
import { SORT_LABELS, SortKey, searchSets, sortSets } from '@/lib/sortSets';
import { SetStatus } from '@/types/LegoSet';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

type SetListProps = {
  status: SetStatus;
  /** Sort to switch to when it changes (e.g. from the Home screen). */
  sort?: SortKey;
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
export default function SetList({ status, sort }: SetListProps) {
  const { sets: allSets } = useSets();
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>(sort ?? 'added');

  // When Home opens this tab with a new ?sort=, switch to it (React's "adjust state on prop change").
  const [lastSort, setLastSort] = useState(sort);
  if (sort !== lastSort) {
    setLastSort(sort);
    if (sort && sort in SORT_LABELS) setSortKey(sort);
  }

  const tabSets = allSets.filter((set) => set.status === status);
  const sets = sortSets(searchSets(tabSets, query), sortKey);
  const empty = EMPTY_TEXT[status];
  // Priority is hidden on owned sets, so don't offer it as a sort there.
  const sortKeys = (Object.keys(SORT_LABELS) as SortKey[]).filter((key) => status === 'wanted' || key !== 'priority');

  const totalPrice = sets.reduce((sum, set) => sum + set.price, 0);
  const countText = query.trim() ? `${sets.length} of ${tabSets.length}` : `${sets.length}`;
  const addSet = () => router.push({ pathname: '/set/new', params: { status } });

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={[styles.list, tabSets.length === 0 && styles.listEmpty]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      data={sets}
      keyExtractor={(set) => set.id}
      renderItem={({ item }) => (
        <SetCard set={item} onPress={() => router.push({ pathname: '/set/[id]', params: { id: item.id } })} />
      )}
      ListHeaderComponent={
        tabSets.length > 0 ? (
          <View>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={18} color={Colors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search name or number"
                placeholderTextColor={Colors.textSecondary}
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
                returnKeyType="search"
                clearButtonMode="while-editing"
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortRow}>
              <Text style={styles.sortLabel}>Sort:</Text>
              {sortKeys.map((key) => {
                const isSelected = key === sortKey;
                return (
                  <Pressable
                    key={key}
                    style={[styles.sortChip, isSelected && styles.sortChipSelected]}
                    onPress={() => setSortKey(key)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                  >
                    {isSelected && <Ionicons name="checkmark" size={13} color={Colors.backgroundCard} />}
                    <Text style={[styles.sortText, isSelected && styles.sortTextSelected]}>{SORT_LABELS[key]}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <Text style={styles.subtitle}>
              {countText} {sets.length === 1 && !query.trim() ? 'set' : 'sets'} · €{totalPrice.toFixed(2)}
            </Text>
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        tabSets.length > 0 ? (
          <Text style={styles.noMatch}>No sets match “{query.trim()}”.</Text>
        ) : (
        <View style={styles.empty}>
          <Ionicons name="cube-outline" size={64} color={Colors.accent} />
          <Text style={styles.emptyTitle}>{empty.title}</Text>
          <Text style={styles.emptyText}>{empty.text}</Text>
          <View style={styles.emptyButton}>
            <Button label={empty.button} onPress={addSet} />
          </View>
        </View>
        )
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.backgroundInput,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: Spacing.sm + 2,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  sortRow: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  sortLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs + 1,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundCard,
  },
  sortChipSelected: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  sortText: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
  },
  sortTextSelected: {
    color: Colors.backgroundCard,
    fontWeight: '600',
  },
  noMatch: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    textAlign: 'center',
    marginTop: Spacing.xl,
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
