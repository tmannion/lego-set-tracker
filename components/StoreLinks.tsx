import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import { STORES, STORE_SEARCH_URLS } from '@/constants/stores';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

type StoreLinksProps = {
  setNumber: number;
  /** Stores picked on the form; these are marked with a tick. */
  picked?: string[];
};

/** One button per store that opens its search page for this set (Safari or the store's app). */
export default function StoreLinks({ setNumber, picked = [] }: StoreLinksProps) {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const open = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Could not open the link', url);
    }
  };

  return (
    <View style={styles.list}>
      {STORES.map((store) => {
        const isPicked = picked.includes(store);
        return (
          <Pressable
            key={store}
            style={styles.row}
            onPress={() => open(STORE_SEARCH_URLS[store](setNumber))}
            accessibilityRole="link"
            accessibilityLabel={`Search ${store} for set ${setNumber}`}
          >
            <Text style={styles.store}>{store}</Text>
            {isPicked && (
              <View style={styles.pickedTag}>
                <Ionicons name="checkmark" size={12} color={Colors.accent} />
                <Text style={styles.pickedText}>Picked</Text>
              </View>
            )}
            <Ionicons name="open-outline" size={18} color={Colors.accent} />
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = (Colors: Palette) => StyleSheet.create({
  list: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm + 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  store: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  pickedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    backgroundColor: Colors.placeholderBackground,
  },
  pickedText: {
    color: Colors.accent,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
});
