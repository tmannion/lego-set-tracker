import { Stack } from "expo-router";
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/constants/theme';
import { SetsProvider } from "@/context/SetsContext";
import { DATABASE_NAME, migrate } from '@/lib/storage';
import { SQLiteProvider } from 'expo-sqlite';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate}>
      <SetsProvider>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Colors.backgroundCard },
            headerTintColor: Colors.accent,
            headerTitleStyle: { color: Colors.textPrimary },
            headerShadowVisible: false,
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="set/new" options={{ title: 'Add a Set', presentation: 'modal' }} />
          <Stack.Screen name="scan" options={{ title: 'Scan a Set', presentation: 'modal' }} />
          <Stack.Screen name="set/[id]" options={{ title: '', headerBackTitle: 'Wishlist' }} />
          <Stack.Screen name="set/[id]/edit" options={{ title: 'Edit Set', presentation: 'modal' }} />
        </Stack>
        <StatusBar style="dark" />
      </SetsProvider>
    </SQLiteProvider>
  );
}
