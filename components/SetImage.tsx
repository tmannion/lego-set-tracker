import { useThemedStyles } from '@/context/AppearanceContext';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import { Image, ImageContentFit } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type SetImageProps = {
  uri?: string;
  contentFit?: ImageContentFit;
  /** Card use: brick sits near the top, no label, so the name box below stays clear. */
  compact?: boolean;
};

/** Set picture that fills its parent. Shows a LEGO brick placeholder when there is no picture or it fails to load. */
export default function SetImage({ uri, contentFit = 'cover', compact = false }: SetImageProps) {
  const styles = useThemedStyles(makeStyles);
  // Remember which URL failed, so a new URL (after an edit) gets a fresh try.
  const [failedUri, setFailedUri] = useState<string | null>(null);

  if (uri && uri !== failedUri) {
    return (
      <Image
        source={{ uri }}
        style={styles.fill}
        contentFit={contentFit}
        transition={200}
        onError={() => setFailedUri(uri)}
      />
    );
  }

  return (
    <View style={[styles.fill, styles.placeholder, compact && styles.placeholderCompact]}>
      <View style={styles.studs}>
        <View style={styles.stud} />
        <View style={styles.stud} />
      </View>
      <View style={styles.brick} />
      {!compact && <Text style={styles.label}>{uri ? 'Picture failed to load' : 'No picture'}</Text>}
    </View>
  );
}

const BRICK_WIDTH = 72;
const STUD_SIZE = 18;

const makeStyles = (Colors: Palette) => StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFill,
  },
  placeholder: {
    backgroundColor: Colors.placeholderBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderCompact: {
    justifyContent: 'flex-start',
    paddingTop: Spacing.lg,
  },
  studs: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: BRICK_WIDTH,
  },
  stud: {
    width: STUD_SIZE,
    height: STUD_SIZE / 2,
    backgroundColor: Colors.placeholderBrick,
    borderTopLeftRadius: Radius.sm / 2,
    borderTopRightRadius: Radius.sm / 2,
  },
  brick: {
    width: BRICK_WIDTH,
    height: BRICK_WIDTH / 2,
    backgroundColor: Colors.placeholderBrick,
    borderRadius: Radius.sm / 2,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    marginTop: Spacing.sm,
  },
});
