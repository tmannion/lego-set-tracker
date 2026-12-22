import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import { LegoSet } from '@/types/LegoSet';
import SetImage from '@/components/SetImage';
import BrickStripe from '@/components/ui/BrickStripe';
import PriorityBadge from '@/components/ui/PriorityBadge';
import RetiringBadge from '@/components/ui/RetiringBadge';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type SetCardProps = {
  set: LegoSet;
  onPress?: () => void;
};

export default function SetCard({ set, onPress }: SetCardProps) {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { name, number, theme, price, pieceCount, imageUrl, retirementDate, priority, status } = set;

  return (
    <Pressable style={styles.cardContainer} onPress={onPress} disabled={!onPress}>
      {/* LEGO-brick top: yellow for Wishlist, blue for Owned (same as the Home cards) */}
      {status === 'owned' ? (
        <BrickStripe color={Colors.brickBlue} studColor={Colors.brickBlueDark} />
      ) : (
        <BrickStripe color={Colors.brickYellow} studColor={Colors.brickYellowDark} />
      )}
      {/* Picture — whole set shown (contain), not cropped */}
      <View style={styles.imageSection}>
        <View style={styles.imageInner}>
          <SetImage uri={imageUrl} contentFit="contain" />
        </View>
        <View style={styles.badgeCorner}>
          <RetiringBadge retirementDate={retirementDate} />
        </View>
        {status === 'wanted' && (
          <View style={styles.priorityCorner}>
            <PriorityBadge priority={priority} />
          </View>
        )}
      </View>

      {/* Name + number / theme, below the picture so it never covers the set */}
      <View style={styles.textSection}>
        <Text style={styles.setName} numberOfLines={2}>{name}</Text>
        <Text style={styles.numberAndTheme}>#{number} · {theme}</Text>
      </View>

      {/* Bottom section — price + piece count */}
      <View style={styles.bottomSection}>
        <Text style={styles.price}>€{price.toFixed(2)}</Text>
        <Text style={styles.pieceCount}>{pieceCount.toLocaleString()} pcs</Text>
      </View>
    </Pressable>
  );
}

const makeStyles = (Colors: Palette) => StyleSheet.create({
  cardContainer: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: Radius.lg,
    marginVertical: Spacing.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 4,
  },
  imageSection: {
    height: 180,
    padding: Spacing.sm,
    backgroundColor: Colors.pictureBackground,
  },
  badgeCorner: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.md,
  },
  priorityCorner: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
  },
  imageInner: {
    flex: 1,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  textSection: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.sm,
  },
  setName: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  numberAndTheme: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.backgroundDark,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  price: {
    color: Colors.textPrice,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },
  pieceCount: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
});
