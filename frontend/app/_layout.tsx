import "../global.css";
import { withLayoutContext } from "expo-router";
import { createStackNavigator, CardStyleInterpolators } from "@react-navigation/stack";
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

// Auth flow me jaisa kiya tha — JS-based stack navigator use karte hai
// taaki push/pop dono directions me symmetric, glitch-free transition ho,
// aur native swipe-to-go-back bhi built-in mil jaye (custom gesture code
// ki zaroorat nahi rehti).
const { Navigator } = createStackNavigator();
const JsStack = withLayoutContext(Navigator);

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay: PlayfairDisplay_700Bold,
    PTSerif: PTSerif_400Regular,
    NotoHindi: NotoSansDevanagari_400Regular,
    NotoHindiBold: NotoSansDevanagari_700Bold,
  });

  // Splash hiding is now controlled by the index screen (after it
  // finishes prefetching home data), not here — this avoids a blank
  // white flash between "fonts ready" and "data ready".

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RefreshProvider>
            <FontSizeProvider>
              <SafeAreaProvider initialMetrics={initialWindowMetrics}>
                <JsStack
                  screenOptions={{
                    headerShown: false,
                    gestureEnabled: true,
                    gestureDirection: "horizontal",
                    cardStyleInterpolator: ({ current, layouts }) => ({
                      cardStyle: {
                        transform: [
                          {
                            translateX: current.progress.interpolate({
                              inputRange: [0, 1],
                              outputRange: [layouts.screen.width, 0],
                            }),
                          },
                        ],
                      },
                    }),
                    transitionSpec: {
                      open: { animation: "timing", config: { duration: 250 } },
                      close: { animation: "timing", config: { duration: 250 } },
                    },
                    // Apna exact sepia-50 hex confirm kar lena tailwind.config.js se
                    cardStyle: { backgroundColor: "#fef9f0" },
                  }}
                >
                  <JsStack.Screen name="index" />
                  <JsStack.Screen name="(auth)" />
                  <JsStack.Screen
                    name="(tabs)"
                    options={{
                      // (tabs) hamesha router.replace() se enter hota hai
                      // (Splash ya Login se), kabhi "push" nahi hota — isliye
                      // isko default slide-from-right nahi chahiye, sirf
                      // seedha appear ho jaye. Baaki screens (category,
                      // notifications, settings...) apna normal slide
                      // interpolator rakhenge, kyunki wo alag se declare
                      // nahi kar rahe (parent ka default use karenge).
                      cardStyleInterpolator: CardStyleInterpolators.forNoAnimation,
                    }}
                  />
                  <JsStack.Screen name="settings" />
                  <JsStack.Screen name="edit-profile" />
                  <JsStack.Screen name="notifications" />
                  <JsStack.Screen name="author/[id]" />
                  <JsStack.Screen name="connections/[id]" />
                  <JsStack.Screen name="change-password" />
                  <JsStack.Screen name="category/[type]" />
                </JsStack>
                <Toast config={toastConfig} />
              </SafeAreaProvider>
            </FontSizeProvider>
          </RefreshProvider>
        </AuthProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}