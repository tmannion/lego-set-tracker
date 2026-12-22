import { Colors, Spacing } from '@/constants/theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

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
          // Only one tab for now. Show the bar again when Owned / Stats tabs arrive.
          display: 'none',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Wishlist',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'heart' : 'heart-outline'} color={color as string} size={24} />
          ),
          headerRight: () => (
            <View style={styles.headerButtons}>
              <Link href="/scan" asChild>
                <Pressable hitSlop={Spacing.sm} accessibilityLabel="Scan a barcode or QR code">
                  <Ionicons name="barcode-outline" color={Colors.accent} size={28} />
                </Pressable>
              </Link>
              <Link href="/set/new" asChild>
                <Pressable hitSlop={Spacing.sm} accessibilityLabel="Add a set">
                  <Ionicons name="add-circle" color={Colors.accent} size={30} />
                </Pressable>
              </Link>
            </View>
          ),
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
