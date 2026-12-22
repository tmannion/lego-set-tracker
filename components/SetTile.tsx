import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import SetImage from '@/components/SetImage';
import BrickStripe from '@/components/ui/BrickStripe';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import { LegoSet } from '@/types/LegoSet';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type SetTileProps = {
  set: LegoSet;
  onPress?: () => void;
};

/** Small card for the 2-per-row grid view: brick top, square picture, name and price. */
export default function SetTile({ set, onPress }: SetTileProps) {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const isOwned = set.status === 'owned';

  return (
    <Pressable style={styles.tile} onPress={onPress} disabled={!onPress}>
      <BrickStripe
        color={isOwned ? Colors.brickBlue : Colors.brickYellow}
        studColor={isOwned ? Colors.brickBlueDark : Colors.brickYellowDark}
      />
      <View style={styles.picture}>
        <SetImage uri={set.imageUrl} contentFit="contain" compact />
      </View>
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={2}>
          {set.name}
        </Text>
        <Text style={styles.price}>€{set.price.toFixed(2)}</Text>
      </View>
    </Pressable>
  );
}

const makeStyles = (Colors: Palette) => StyleSheet.create({
  tile: {
    flex: 1,
    // A lone last tile in the grid stays half width instead of stretching across the row.
    maxWidth: '50%',
    backgroundColor: Colors.backgroundCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  picture: {
    aspectRatio: 1,
    backgroundColor: Colors.pictureBackground,
    margin: Spacing.sm,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  text: {
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: 'bold',
    minHeight: FontSize.sm * 2.6,
  },
  price: {
    color: Colors.textPrice,
    fontSize: FontSize.md,
    fontWeight: 'bold',
    marginTop: Spacing.xs,
  },
});
