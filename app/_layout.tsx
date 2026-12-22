import { Stack } from "expo-router";
import { StatusBar } from 'expo-status-bar';
import { Colors, themed } from '@/constants/theme';
import { AppearanceProvider, useAppearance } from '@/context/AppearanceContext';
import { SetsProvider } from "@/context/SetsContext";
import { DATABASE_NAME, migrate } from '@/lib/storage';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { SQLiteProvider } from 'expo-sqlite';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Everything that draws with the palette. Lives under AppearanceProvider so it redraws on a switch.
function ThemedApp() {
  const { scheme } = useAppearance();
  // The navigation theme makes native parts (header buttons, tab bar, glass) match light/dark too.
  const navigationTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider value={navigationTheme}>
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
          <Stack.Screen name="settings" options={{ title: 'Settings', presentation: 'modal' }} />
          <Stack.Screen name="set/[id]" options={{ title: '', headerBackTitle: 'Wishlist' }} />
          <Stack.Screen name="set/[id]/edit" options={{ title: 'Edit Set', presentation: 'modal' }} />
        </Stack>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      </SetsProvider>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    // Needed for swipe actions on set cards (react-native-gesture-handler).
    <GestureHandlerRootView style={styles.root}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate}>
        <AppearanceProvider>
          <ThemedApp />
        </AppearanceProvider>
      </SQLiteProvider>
    </GestureHandlerRootView>
  );
}

const styles = themed(() => StyleSheet.create({
  root: {
    flex: 1,
  },
}));
