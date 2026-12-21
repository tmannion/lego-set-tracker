import { Colors, Spacing } from '@/constants/theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, Tabs } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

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
            <Link href="/set/new" asChild>
              <Pressable hitSlop={Spacing.sm} style={styles.addButton} accessibilityLabel="Add a set">
                <Ionicons name="add-circle" color={Colors.accent} size={30} />
              </Pressable>
            </Link>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  addButton: {
    marginRight: Spacing.md,
  },
});
