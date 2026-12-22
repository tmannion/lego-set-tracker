import { Colors, Spacing } from '@/constants/theme';
import { SetStatus } from '@/types/LegoSet';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

// Scan and + in the header of each tab. + on the Owned tab adds an owned set.
const HeaderButtons = ({ status }: { status: SetStatus }) => (
  <View style={styles.headerButtons}>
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

// RN 0.88 types tab colours as ColorValue; ours are always theme hex strings.
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.accent,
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
          headerRight: () => <HeaderButtons status="wanted" />,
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
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginRight: Spacing.md,
  },
});
