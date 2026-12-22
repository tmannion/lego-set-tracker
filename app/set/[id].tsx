import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import SetImage from '@/components/SetImage';
import StoreLinks from '@/components/StoreLinks';
import PriorityBadge from '@/components/ui/PriorityBadge';
import RetiringBadge from '@/components/ui/RetiringBadge';
import Button from '@/components/ui/Button';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import { useSets } from '@/context/SetsContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

// Stored as yyyy-mm-dd, shown as dd/mm/yyyy like the date picker.
const formatDate = (date: string) => {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
};

type DetailRowProps = {
  label: string;
  value?: string;
  isNotes?: boolean;
};

// Review-summary bullets look like "• Value: ...". Show the label ("Value:") in bold.
const BULLET_LABEL = /^(•\s*[^:\n]{1,30}:)(.*)$/;

const NotesText = ({ text }: { text: string }) => {
  const styles = useThemedStyles(makeStyles);
  return (
    <Text style={styles.rowValue}>
      {text.split('\n').map((line, i, lines) => {
        const match = line.match(BULLET_LABEL);
        const end = i < lines.length - 1 ? '\n' : '';
        return match ? (
          <Text key={i}>
            <Text style={styles.bulletLabel}>{match[1]}</Text>
            {match[2]}
            {end}
          </Text>
        ) : (
          <Text key={i}>{line + end}</Text>
        );
      })}
    </Text>
  );
};

const DetailRow = ({ label, value, isNotes = false }: DetailRowProps) => {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      {value && isNotes ? (
        <NotesText text={value} />
      ) : (
        <Text style={[styles.rowValue, !value && styles.rowEmpty]}>{value || 'Not set'}</Text>
      )}
    </View>
  );
};

export default function SetDetails() {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sets, deleteSet, updateSet } = useSets();
  const set = sets.find((s) => s.id === id);

  const confirmDelete = (setId: string, name: string) => {
    Alert.alert('Delete this set?', `${name} will be removed from your wishlist.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          // Leave the screen first so it never shows "Set not found".
          router.back();
          try {
            await deleteSet(setId);
          } catch (error) {
            Alert.alert('Could not delete the set', String(error));
          }
        },
      },
    ]);
  };

  if (!set) {
    return (
      <View style={styles.notFound}>
        <Stack.Screen options={{ title: 'Set not found' }} />
        <Text style={styles.rowEmpty}>This set could not be found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen
        options={{
          title: set.name,
          headerRight: () => (
            <Pressable
              hitSlop={Spacing.sm}
              accessibilityLabel="Edit set"
              onPress={() => router.push({ pathname: '/set/[id]/edit', params: { id: set.id } })}
            >
              <Text style={styles.headerButton}>Edit</Text>
            </Pressable>
          ),
        }}
      />

      <View style={styles.imageBox}>
        <SetImage uri={set.imageUrl} contentFit="contain" />
      </View>

      <Text style={styles.name}>{set.name}</Text>
      <Text style={styles.subtitle}>#{set.number} · {set.theme}</Text>
      <View style={styles.badgeRow}>
        {set.status === 'wanted' && <PriorityBadge priority={set.priority} />}
        <RetiringBadge retirementDate={set.retirementDate} />
        {set.status === 'owned' && (
          <View style={styles.ownedTag}>
            <Ionicons name="checkmark-circle" size={13} color={Colors.accent} />
            <Text style={styles.ownedText}>Owned</Text>
          </View>
        )}
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>€{set.price.toFixed(2)}</Text>
          <Text style={styles.statLabel}>Price</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{set.pieceCount.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Pieces</Text>
        </View>
        <View style={styles.stat}>
          {/* 3 decimals: most sets cost under €0.10 a piece, so 2 would hide the difference */}
          <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{set.pieceCount > 0 ? `€${(set.price / set.pieceCount).toFixed(3)}` : '-'}</Text>
          <Text style={styles.statLabel}>Per piece</Text>
        </View>
      </View>

      <View style={styles.card}>
        <DetailRow label="Retire date" value={set.retirementDate ? formatDate(set.retirementDate) : undefined} />
        <DetailRow label="Stores" value={set.stores?.join(', ')} />
        <DetailRow label="Notes" value={set.note} isNotes />
      </View>

      <Text style={styles.sectionTitle}>Shop</Text>
      <StoreLinks setNumber={set.number} picked={set.stores} />

      <Button
        label={set.status === 'wanted' ? 'Mark as Owned' : 'Move to Wishlist'}
        onPress={async () => {
          const { id: setId, ...rest } = set;
          try {
            await updateSet(setId, { ...rest, status: set.status === 'wanted' ? 'owned' : 'wanted' });
          } catch (error) {
            Alert.alert('Could not update the set', String(error));
          }
        }}
      />
      <Button label="Delete Set" variant="danger" onPress={() => confirmDelete(set.id, set.name)} />
    </ScrollView>
  );
}

const makeStyles = (Colors: Palette) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  headerButton: {
    // Main text colour (dark in light mode, light in dark mode): the accent blue vanished on the
    // iOS glass button behind it.
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundDark,
  },
  imageBox: {
    height: 240,
    backgroundColor: Colors.pictureBackground,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: 'bold',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
  stats: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  stat: {
    flex: 1,
    backgroundColor: Colors.backgroundCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  statValue: {
    color: Colors.textPrice,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  row: {
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  rowValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  ownedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.accent,
    backgroundColor: Colors.placeholderBackground,
  },
  ownedText: {
    color: Colors.accent,
    fontSize: FontSize.xs,
    fontWeight: 'bold',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: 'bold',
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  bulletLabel: {
    fontWeight: 'bold',
  },
  rowEmpty: {
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
});
