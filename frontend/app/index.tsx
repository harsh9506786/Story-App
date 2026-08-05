import { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import LottieView from "lottie-react-native";
import { fetchTrendingStories, fetchAllStories } from "@/data/stories";

// Rotate through a couple of quotes while the animation plays —
// purely decorative, doesn't block anything.
const QUOTES = [
  "Every great story begins here.",
  "Discover worlds within pages.",
];

const MIN_ANIMATION_TIME = 2200; // ms — lets the Lottie animation feel complete

export default function Index() {
  const queryClient = useQueryClient();
  const [quoteIndex, setQuoteIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let isMounted = true;

    // Hide the native splash immediately — our custom animated splash
    // (below) takes over visually from here, so there's no blank gap.
    SplashScreen.hideAsync();

    // Fade in the quote text
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    // Swap the quote once, partway through
    const quoteTimer = setTimeout(() => setQuoteIndex(1), 1300);

    async function prepare() {
      const dataReady = Promise.all([
        queryClient.prefetchQuery({
          queryKey: ["trendingStories"],
          queryFn: () => fetchTrendingStories(1, 10),
        }),
        queryClient.prefetchQuery({
          queryKey: ["newArrivals"],
          queryFn: () => fetchAllStories(undefined, 1, 5),
        }),
      ]).catch(() => {
        // If prefetch fails, don't block — home screen fetches its own data
      });

      const minTime = new Promise((resolve) =>
        setTimeout(resolve, MIN_ANIMATION_TIME),
      );

      // Wait for whichever takes longer: the animation's minimum
      // runtime, or the data actually being ready. This way the
      // animation never feels cut short, but also never waits
      // needlessly once data is ready and the animation has played.
      await Promise.all([dataReady, minTime]);

      if (isMounted) {
        router.replace("/(tabs)");
      }
    }

    prepare();

    return () => {
      isMounted = false;
      clearTimeout(quoteTimer);
    };
  }, [queryClient, fadeAnim]);

  return (
    <View style={styles.container}>
      <LottieView
        source={require("@/assets/animations/splash-animation.json")}
        autoPlay
        loop
        style={styles.animation}
      />
      <Animated.Text style={[styles.appName, { opacity: fadeAnim }]}>
        Shrutika
      </Animated.Text>
      <Animated.Text style={[styles.quote, { opacity: fadeAnim }]}>
        {QUOTES[quoteIndex]}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fef9f0",
    alignItems: "center",
    justifyContent: "center",
  },
  animation: {
    width: 220,
    height: 220,
  },
  appName: {
    marginTop: -40,
    fontSize: 26,
    color: "#5a3d1f",
    fontFamily: "PlayfairDisplay",
    textAlign: "center",
  },
  quote: {
    marginTop: 8,
    fontSize: 15,
    color: "#8a6d4a",
    fontFamily: "PTSerif",
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
