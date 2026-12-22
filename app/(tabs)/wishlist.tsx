import SetList from '@/components/SetList';
import { SortKey } from '@/lib/sortSets';
import { useLocalSearchParams } from 'expo-router';

export default function Wishlist() {
  // Home's "Retiring soon" card opens this with ?sort=retiring.
  const { sort } = useLocalSearchParams<{ sort?: SortKey }>();
  return <SetList status="wanted" sort={sort} />;
}
