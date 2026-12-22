import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { LegoSet } from '@/types/LegoSet';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type BrickCardProps = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  studColor: string;
  /** Big line under the title, e.g. "3 sets · €1,579.97". */
  summary: string;
  /** Small line, e.g. "18,905 pieces". */
  detail?: string;
  /** Sets whose pictures show along the bottom (first 4 with a picture). */
  sets: LegoSet[];
  onPress: () => void;
};

const MAX_PICTURES = 4;

/** Home screen card with a LEGO-brick stripe (studs on top) and a row of set pictures. */
export default function BrickCard({ title, icon, color, studColor, summary, detail, sets, onPress }: BrickCardProps) {
  const pictures = sets.filter((set) => set.imageUrl).slice(0, MAX_PICTURES);

  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}: ${summary}`}>
      <View style={styles.studs}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.stud, { backgroundColor: studColor }]} />
        ))}
      </View>
      <View style={[styles.stripe, { backgroundColor: color }]} />

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Ionicons name={icon} size={20} color={color} />
          <Text style={styles.title}>{title}</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
        </View>
        <Text style={styles.summary}>{summary}</Text>
        {detail && <Text style={styles.detail}>{detail}</Text>}

        {pictures.length > 0 && (
          <View style={styles.pictures}>
            {pictures.map((set) => (
              <View key={set.id} style={styles.picture}>
                <Image source={{ uri: set.imageUrl }} style={styles.pictureImage} contentFit="contain" transition={200} />
              </View>
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const STUD_WIDTH = 28;

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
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
  body: {
    padding: Spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },
  summary: {
    color: Colors.textPrice,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    marginTop: Spacing.sm,
  },
  detail: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
  pictures: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  picture: {
    flex: 1,
    maxWidth: 72,
    aspectRatio: 1,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundCard,
    overflow: 'hidden',
  },
  pictureImage: {
    ...StyleSheet.absoluteFill,
    margin: Spacing.xs,
  },
});
