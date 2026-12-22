import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import SetCard from '@/components/SetCard';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import { useSets } from '@/context/SetsContext';
import { LegoSet } from '@/types/LegoSet';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable, { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

type SwipeableSetCardProps = {
  set: LegoSet;
  onPress: () => void;
};

/** SetCard that swipes left to show "Mark Owned / Move to Wishlist" and "Delete". */
export default function SwipeableSetCard({ set, onPress }: SwipeableSetCardProps) {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { updateSet, deleteSet } = useSets();
  const isOwned = set.status === 'owned';

  const toggleOwned = async (swipe: SwipeableMethods) => {
    swipe.close();
    const { id, ...rest } = set;
    try {
      await updateSet(id, { ...rest, status: isOwned ? 'wanted' : 'owned' });
    } catch (error) {
      Alert.alert('Could not update the set', String(error));
    }
  };

  const confirmDelete = (swipe: SwipeableMethods) => {
    Alert.alert('Delete this set?', `${set.name} will be removed.`, [
      { text: 'Cancel', style: 'cancel', onPress: () => swipe.close() },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSet(set.id);
          } catch (error) {
            Alert.alert('Could not delete the set', String(error));
          }
        },
      },
    ]);
  };

  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={(_progress, _translation, swipe) => (
        <View style={styles.actions}>
          <Pressable style={[styles.action, styles.ownedAction]} onPress={() => toggleOwned(swipe)}>
            <Ionicons name={isOwned ? 'heart' : 'checkmark-circle'} size={24} color={Colors.onAccent} />
            <Text style={styles.actionText}>{isOwned ? 'Wishlist' : 'Owned'}</Text>
          </Pressable>
          <Pressable style={[styles.action, styles.deleteAction]} onPress={() => confirmDelete(swipe)}>
            <Ionicons name="trash" size={24} color={Colors.onAccent} />
            <Text style={styles.actionText}>Delete</Text>
          </Pressable>
        </View>
      )}
    >
      <SetCard set={set} onPress={onPress} />
    </ReanimatedSwipeable>
  );
}

const makeStyles = (Colors: Palette) => StyleSheet.create({
  actions: {
    flexDirection: 'row',
    marginVertical: Spacing.sm,
    marginLeft: Spacing.sm,
    gap: Spacing.sm,
  },
  action: {
    width: 84,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  ownedAction: {
    backgroundColor: Colors.accent,
  },
  deleteAction: {
    backgroundColor: Colors.error,
  },
  actionText: {
    color: Colors.onAccent,
    fontSize: FontSize.sm,
    fontWeight: 'bold',
  },
});
