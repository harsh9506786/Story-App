import { useEffect } from "react";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import { fetchTrendingStories, fetchAllStories } from "@/data/stories";

export default function Index() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let isMounted = true;

    async function prepare() {
      try {
        // Prefetch home screen data in the background while the native
        // splash (icon on cream background) is still visible — no
        // custom branded screen shown in between.
        await Promise.all([
          queryClient.prefetchQuery({
            queryKey: ["trendingStories"],
            queryFn: () => fetchTrendingStories(1, 10),
          }),
          queryClient.prefetchQuery({
            queryKey: ["newArrivals"],
            queryFn: () => fetchAllStories(undefined, 1, 5),
          }),
        ]);
      } catch {
        // Even if prefetch fails, don't block navigation — the home
        // screen will just fetch its own data on mount instead.
      } finally {
        if (isMounted) {
          router.replace("/(tabs)");
          // Hide the native splash only once we're navigating away,
          // so there's no gap where a blank screen could flash.
          await SplashScreen.hideAsync();
        }
      }
    }

    prepare();

    return () => {
      isMounted = false;
    };
  }, [queryClient]);

  // No UI here on purpose — the native splash screen (icon + cream
  // background, configured in app.json) stays visible the entire time
  // this screen is active.
  return null;
}