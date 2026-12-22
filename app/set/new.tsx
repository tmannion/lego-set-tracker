import SetForm from '@/components/SetForm';
import { useSets } from '@/context/SetsContext';
import { SetLookup, foundMessage } from '@/lib/brickset';
import { EMPTY_SET_FORM, withLookup } from '@/lib/validateSet';
import { NewLegoSet } from '@/types/LegoSet';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';

// The scanner opens this screen with ?prefill=<SetLookup as JSON>.
const parsePrefill = (prefill?: string): SetLookup | null => {
  if (!prefill) return null;
  try {
    return JSON.parse(prefill) as SetLookup;
  } catch {
    return null;
  }
};

export default function NewSet() {
  const { addSet } = useSets();
  const { prefill } = useLocalSearchParams<{ prefill?: string }>();
  const found = parsePrefill(prefill);

  const handleSubmit = async (set: NewLegoSet) => {
    try {
      await addSet(set);
      router.back();
    } catch (error) {
      Alert.alert('Could not save the set', String(error));
    }
  };

  return (
    <SetForm
      submitLabel="Add to Wishlist"
      onSubmit={handleSubmit}
      initialValues={found ? withLookup(EMPTY_SET_FORM, found) : EMPTY_SET_FORM}
      initialMessage={found ? foundMessage(found) : undefined}
      initialLookup={found ?? undefined}
    />
  );
}
