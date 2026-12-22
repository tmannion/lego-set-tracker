import { LegoSet } from '@/types/LegoSet';
import { Alert, Share } from 'react-native';

/** Plain-text wishlist, e.g. for a message to family: one line per set, highest priority first. */
export function wishlistText(sets: LegoSet[]): string {
  const rank = { high: 0, medium: 1, low: 2 } as const;
  const wanted = sets
    .filter((set) => set.status === 'wanted')
    .sort((a, b) => (a.priority ? rank[a.priority] : 3) - (b.priority ? rank[b.priority] : 3));

  const lines = wanted.map((set) => `• ${set.number} ${set.name} (€${set.price.toFixed(2)})`);
  const total = wanted.reduce((sum, set) => sum + set.price, 0);
  return ['My LEGO wishlist', '', ...lines, '', `${wanted.length} sets · €${total.toFixed(2)}`].join('\n');
}

/** Open the phone's Share sheet with the wishlist as text (Messages, WhatsApp, Mail, Notes...). */
export async function shareWishlist(sets: LegoSet[]) {
  if (!sets.some((set) => set.status === 'wanted')) {
    Alert.alert('Nothing to share', 'Your wishlist is empty.');
    return;
  }
  try {
    await Share.share({ message: wishlistText(sets) });
  } catch (error) {
    Alert.alert('Could not share', String(error));
  }
}
