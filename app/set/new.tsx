import SetForm from '@/components/SetForm';
import { useSets } from '@/context/SetsContext';
import { NewLegoSet } from '@/types/LegoSet';
import { router } from 'expo-router';
import { Alert } from 'react-native';

export default function NewSet() {
  const { addSet } = useSets();

  const handleSubmit = async (set: NewLegoSet) => {
    try {
      await addSet(set);
      router.back();
    } catch (error) {
      Alert.alert('Could not save the set', String(error));
    }
  };

  return <SetForm submitLabel="Add to Wishlist" onSubmit={handleSubmit} />;
}
