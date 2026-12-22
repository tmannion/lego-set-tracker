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
  const { prefill, status } = useLocalSearchParams<{ prefill?: string; status?: string }>();
  const found = parsePrefill(prefill);
  // + on the Owned tab opens this with ?status=owned; everything else starts on the wishlist.
  const start = { ...EMPTY_SET_FORM, status: status === 'owned' ? ('owned' as const) : ('wanted' as const) };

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
      submitLabel="Add Set"
      onSubmit={handleSubmit}
      initialValues={found ? withLookup(start, found) : start}
      initialMessage={found ? foundMessage(found) : undefined}
      initialLookup={found ?? undefined}
    />
  );
}
