import { Radius, Spacing, themed } from '@/constants/theme';
import { StyleSheet, View } from 'react-native';

type BrickStripeProps = {
  /** Main stripe colour, e.g. Colors.brickYellow. */
  color: string;
  /** Darker colour for the studs, e.g. Colors.brickYellowDark. */
  studColor: string;
};

const STUD_COUNT = 4;
const STUD_WIDTH = 28;

/** LEGO-brick top for a card: a row of studs above a coloured stripe. Used by BrickCard and SetCard. */
export default function BrickStripe({ color, studColor }: BrickStripeProps) {
  return (
    <View>
      <View style={styles.studs}>
        {Array.from({ length: STUD_COUNT }, (_, i) => (
          <View key={i} style={[styles.stud, { backgroundColor: studColor }]} />
        ))}
      </View>
      <View style={[styles.stripe, { backgroundColor: color }]} />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  studs: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  stud: {
    width: STUD_WIDTH,
    height: STUD_WIDTH / 3,
    borderTopLeftRadius: Radius.sm / 2,
    borderTopRightRadius: Radius.sm / 2,
  },
  stripe: {
    height: Spacing.sm,
  },
}));
