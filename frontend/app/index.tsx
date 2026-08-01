import { useEffect } from "react";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import WelcomeScreen from "@/components/WelcomeScreen";
import { fetchTrendingStories, fetchAllStories } from "@/data/stories";

export default function SplashScreen() {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Home screen data prefetch
    queryClient.prefetchQuery({
      queryKey: ["trendingStories"],
      queryFn: () => fetchTrendingStories(1, 10),
    });

    queryClient.prefetchQuery({
      queryKey: ["newArrivals"],
      queryFn: () => fetchAllStories(undefined, 1, 5),
    });

    const timer = setTimeout(() => {
      router.replace("/(tabs)");
    }, 2500);

    return () => clearTimeout(timer);
  }, [queryClient]);

  return <WelcomeScreen />;
}