import SetForm from '@/components/SetForm';
import { useSets } from '@/context/SetsContext';
import { NewLegoSet } from '@/types/LegoSet';
import { router } from 'expo-router';

export default function NewSet() {
  const { addSet } = useSets();

  const handleSubmit = (set: NewLegoSet) => {
    addSet(set);
    router.back();
  };

  return <SetForm submitLabel="Add to Wishlist" onSubmit={handleSubmit} />;
}
