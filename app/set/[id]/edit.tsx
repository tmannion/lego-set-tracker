import { useThemedStyles } from '@/context/AppearanceContext';
import SetForm from '@/components/SetForm';
import { type Palette } from '@/constants/theme';
import { useSets } from '@/context/SetsContext';
import { toFormValues } from '@/lib/validateSet';
import { NewLegoSet } from '@/types/LegoSet';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

export default function EditSet() {
  const styles = useThemedStyles(makeStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sets, updateSet } = useSets();
  const set = sets.find((s) => s.id === id);

  if (!set) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>This set could not be found.</Text>
      </View>
    );
  }

  const handleSubmit = async (changed: NewLegoSet) => {
    try {
      await updateSet(set.id, changed);
      router.back();
    } catch (error) {
      Alert.alert('Could not save the set', String(error));
    }
  };

  return <SetForm submitLabel="Save Changes" initialValues={toFormValues(set)} onSubmit={handleSubmit} />;
}

const makeStyles = (Colors: Palette) => StyleSheet.create({
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundDark,
  },
  notFoundText: {
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
});
