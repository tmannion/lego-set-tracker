import { useColors } from '@/context/AppearanceContext';
import { Spacing } from '@/constants/theme';
import { useSets } from '@/context/SetsContext';
import { shareWishlist } from '@/lib/shareWishlist';
import { SetStatus } from '@/types/LegoSet';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

// Share wishlist as text (Wishlist tab only).
const ShareButton = () => {
  const Colors = useColors();
  const { sets } = useSets();
  return (
    <Pressable hitSlop={Spacing.sm} onPress={() => shareWishlist(sets)} accessibilityLabel="Share your wishlist">
      <Ionicons name="share-outline" color={Colors.accent} size={26} />
    </Pressable>
  );
};

// Scan and + in the header of each tab. + on the Owned tab adds an owned set.
const HeaderButtons = ({ status, canShare = false }: { status: SetStatus; canShare?: boolean }) => {
  const Colors = useColors();
  return (
    <View style={styles.headerButtons}>
      {canShare && <ShareButton />}
      <Link href="/scan" asChild>
        <Pressable hitSlop={Spacing.sm} accessibilityLabel="Scan a barcode or QR code">
          <Ionicons name="barcode-outline" color={Colors.accent} size={28} />
        </Pressable>
      </Link>
      <Link href={{ pathname: '/set/new', params: { status } }} asChild>
        <Pressable hitSlop={Spacing.sm} accessibilityLabel="Add a set">
          <Ionicons name="add-circle" color={Colors.accent} size={30} />
        </Pressable>
      </Link>
    </View>
  );
};

// RN 0.88 types tab colours as ColorValue; ours are always theme hex strings.
export default function TabLayout() {
  const Colors = useColors();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.accent,
        // Unpicked tabs: readable grey in both light and dark mode.
        tabBarInactiveTintColor: Colors.textSecondary,
        // Hamburger menu (top left) opens Settings.
        headerLeft: () => (
          <Link href="/settings" asChild>
            <Pressable hitSlop={Spacing.sm} style={styles.menuButton} accessibilityLabel="Open settings">
              <Ionicons name="menu" color={Colors.accent} size={28} />
            </Pressable>
          </Link>
        ),
        headerStyle: {
          backgroundColor: Colors.backgroundCard,
        },
        headerShadowVisible: false,
        headerTintColor: Colors.textPrimary,
        tabBarStyle: {
          backgroundColor: Colors.backgroundCard,
          borderTopColor: Colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} color={color as string} size={24} />
          ),
          headerRight: () => <HeaderButtons status="wanted" />,
        }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{
          title: 'Wishlist',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'heart' : 'heart-outline'} color={color as string} size={24} />
          ),
          headerRight: () => <HeaderButtons status="wanted" canShare />,
        }}
      />
      <Tabs.Screen
        name="owned"
        options={{
          title: 'Owned',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'checkmark-circle' : 'checkmark-circle-outline'} color={color as string} size={24} />
          ),
          headerRight: () => <HeaderButtons status="owned" />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  menuButton: {
    marginLeft: Spacing.md,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginRight: Spacing.md,
  },
});
