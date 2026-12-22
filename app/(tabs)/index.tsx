import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import BrickCard from '@/components/BrickCard';
import Button from '@/components/ui/Button';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import { useSets } from '@/context/SetsContext';
import { getRetirementStatus } from '@/lib/retirement';
import { LegoSet } from '@/types/LegoSet';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const euro = (value: number) => `€${value.toFixed(2)}`;
const setsText = (n: number) => `${n} ${n === 1 ? 'set' : 'sets'}`;
const piecesText = (n: number) => `${n.toLocaleString()} pieces`;
const sum = (sets: LegoSet[], pick: (set: LegoSet) => number) => sets.reduce((total, set) => total + pick(set), 0);

// The set with the biggest value of `pick`, or undefined for an empty list.
const largest = (sets: LegoSet[], pick: (set: LegoSet) => number) =>
  sets.reduce<LegoSet | undefined>((best, set) => (!best || pick(set) > pick(best) ? set : best), undefined);

type FactTileProps = {
  label: string;
  value: string;
  detail?: string;
  onPress?: () => void;
};

const FactTile = ({ label, value, detail, onPress }: FactTileProps) => {
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable style={styles.fact} onPress={onPress} disabled={!onPress}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue} numberOfLines={2}>
        {value}
      </Text>
      {detail && <Text style={styles.factDetail}>{detail}</Text>}
    </Pressable>
  );
};

const openSet = (set?: LegoSet) =>
  set ? () => router.push({ pathname: '/set/[id]', params: { id: set.id } }) : undefined;

export default function Home() {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { sets } = useSets();

  if (sets.length === 0) {
    return (
      <View style={styles.empty}>
        <Image source={require('@/assets/images/icon.png')} style={styles.emptyIcon} contentFit="contain" />
        <Text style={styles.emptyTitle}>Welcome to Brick List</Text>
        <Text style={styles.emptyText}>Scan a box or add a set to start your wishlist.</Text>
        <View style={styles.emptyButton}>
          <Button label="Add your first set" onPress={() => router.push('/set/new')} />
        </View>
      </View>
    );
  }

  const wanted = sets.filter((set) => set.status === 'wanted');
  const owned = sets.filter((set) => set.status === 'owned');
  const retiringSoon = wanted.filter((set) => getRetirementStatus(set.retirementDate) === 'soon');
  const biggest = largest(sets, (set) => set.pieceCount);
  const priciest = largest(sets, (set) => set.price);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.hello}>Your bricks</Text>
      <Text style={styles.helloDetail}>
        {setsText(sets.length)} · {piecesText(sum(sets, (set) => set.pieceCount))}
      </Text>

      <BrickCard
        title="Wishlist"
        icon="heart"
        color={Colors.brickYellow}
        studColor={Colors.brickYellowDark}
        summary={`${setsText(wanted.length)} · ${euro(sum(wanted, (set) => set.price))}`}
        detail={piecesText(sum(wanted, (set) => set.pieceCount))}
        sets={wanted}
        onPress={() => router.navigate('/wishlist')}
      />

      <BrickCard
        title="Owned"
        icon="checkmark-circle"
        color={Colors.brickBlue}
        studColor={Colors.brickBlueDark}
        summary={`${setsText(owned.length)} · ${euro(sum(owned, (set) => set.price))}`}
        detail={piecesText(sum(owned, (set) => set.pieceCount))}
        sets={owned}
        onPress={() => router.navigate('/owned')}
      />

      {retiringSoon.length > 0 && (
        <BrickCard
          title="Retiring soon"
          icon="hourglass"
          color={Colors.brickOrange}
          studColor={Colors.brickOrangeDark}
          summary={`${setsText(retiringSoon.length)} on your wishlist`}
          detail="Tap to see them, soonest first"
          sets={retiringSoon}
          onPress={() => router.navigate({ pathname: '/wishlist', params: { sort: 'retiring' } })}
        />
      )}

      <Text style={styles.sectionTitle}>Fun facts</Text>
      <View style={styles.facts}>
        <FactTile
          label="Biggest set"
          value={biggest?.name ?? '-'}
          detail={biggest ? piecesText(biggest.pieceCount) : undefined}
          onPress={openSet(biggest)}
        />
        <FactTile
          label="Priciest set"
          value={priciest?.name ?? '-'}
          detail={priciest ? euro(priciest.price) : undefined}
          onPress={openSet(priciest)}
        />
        <FactTile label="Pieces owned" value={sum(owned, (set) => set.pieceCount).toLocaleString()} detail={setsText(owned.length)} />
      </View>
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
    gap: Spacing.md,
  },
  hello: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl + 4,
    fontWeight: 'bold',
  },
  helloDetail: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    marginTop: -Spacing.sm,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    marginTop: Spacing.sm,
  },
  facts: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  fact: {
    flex: 1,
    backgroundColor: Colors.backgroundCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm + 2,
  },
  factLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  factValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: 'bold',
    marginTop: Spacing.xs,
  },
  factDetail: {
    color: Colors.textPrice,
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.backgroundDark,
  },
  emptyIcon: {
    width: 140,
    height: 140,
    borderRadius: Radius.lg,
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
