import "../global.css";
import { useEffect } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import {
  useFonts,
  PlayfairDisplay_700Bold,
} from "@expo-google-fonts/playfair-display";
import { PTSerif_400Regular } from "@expo-google-fonts/pt-serif";
import Toast from "react-native-toast-message";
import { toastConfig } from "@/components/ToastConfig";
import { AuthProvider } from "@/context/AuthContext";
import { RefreshProvider } from "@/context/RefreshContext";
import { FontSizeProvider } from "@/context/FontSizeContext";
import {
  NotoSansDevanagari_400Regular,
  NotoSansDevanagari_700Bold,
} from "@expo-google-fonts/noto-sans-devanagari";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync();
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: 1,
    },
  },
});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay: PlayfairDisplay_700Bold,
    PTSerif: PTSerif_400Regular,
    NotoHindi: NotoSansDevanagari_400Regular,
    NotoHindiBold: NotoSansDevanagari_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RefreshProvider>
            <FontSizeProvider>
              <SafeAreaProvider initialMetrics={initialWindowMetrics}>
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="index" />
                  <Stack.Screen name="(auth)" />
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="settings" />
                  <Stack.Screen name="edit-profile" />
                  <Stack.Screen name="notifications" />
                  <Stack.Screen name="author/[id]" />
                  <Stack.Screen name="connections/[id]" />
                  <Stack.Screen name="change-password" />
                </Stack>
                <Toast config={toastConfig} />
              </SafeAreaProvider>
            </FontSizeProvider>
          </RefreshProvider>
        </AuthProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
