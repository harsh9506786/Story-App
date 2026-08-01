import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { View, Text, Pressable, ScrollView } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { Menu, Search, Bell } from "lucide-react-native";
import { router } from "expo-router";
import ScreenWrapper from "@/components/screen-wrapper";
import { FeaturedCarousel } from "@/components/home/FeaturedCarousel";
import { TrendingSection } from "@/components/home/TrendingSection";
import { StoryData } from "@/components/home/StoryCard";
import { useAuth } from "@/context/AuthContext";
import { useDrawer } from "@/context/DrawerContext";
import { fetchUnreadCount } from "@/data/notifications";
import { fetchTrendingStories, fetchAllStories } from "@/data/stories";
import { SearchModal } from "@/components/home/SearchModal";
import { Skeleton } from "@/components/skeletons/Skeleton";
import { StoryListSkeleton } from "@/components/skeletons/StoryCardSkeleton";
import { FeaturedCarouselSkeleton } from "@/components/skeletons/FeaturedCarouselSkeleton";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const { openDrawer } = useDrawer();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { user } = useAuth();
  const firstName = user?.displayName?.split(" ")[0] || "Reader";

  const { data: trendingResult, isLoading: loadingTrending } = useQuery({
    queryKey: ["trendingStories"],
    queryFn: () => fetchTrendingStories(1, 10),
  });
  const trendingStories = trendingResult?.stories ?? [];

  const { data: newArrivalsResult, isLoading: loadingNew } = useQuery({
    queryKey: ["newArrivals"],
    queryFn: () => fetchAllStories(undefined, 1, 5),
  });
  const newArrivals = newArrivalsResult?.stories ?? [];

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["unreadCount", user?.uid],
    queryFn: () => fetchUnreadCount(user!.uid),
    enabled: !!user,
    refetchInterval: 30000,
  });

  const handleStoryClick = (story: StoryData) => {
    router.push(`/story/${story.id}` as any);
  };

  return (
    <>
      <ScreenWrapper>
        <Animated.View entering={FadeIn} className="flex-1">
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 96 }}
          >
            {/* Simple flat header */}
            <View className="px-5 pt-2 pb-4">
              <View className="flex-row items-center justify-between mb-4">
                <Pressable
                  onPress={openDrawer}
                  className="p-2 -ml-2 rounded-full active:bg-sepia-200"
                >
                  <Menu size={24} color="#3d2b1f" />
                </Pressable>

                <Text className="font-serif-display text-2xl font-bold text-brown-900">
                  Shrutika
                </Text>

                <View className="flex-row items-center gap-1">
                  <Pressable
                    onPress={() => setIsSearchOpen(true)}
                    className="p-2 rounded-full active:bg-sepia-200"
                  >
                    <Search size={20} color="#7a5c44" />
                  </Pressable>
                  <Pressable
                    onPress={() => router.push("/notifications")}
                    className="p-2 rounded-full active:bg-sepia-200 relative"
                  >
                    <Bell size={20} color="#7a5c44" />
                    {unreadCount > 0 && (
                      <View
                        className="absolute -top-1 -right-1 bg-red-500 rounded-full items-center justify-center px-1"
                        style={{
                          minWidth: 17,
                          height: 17,
                          borderWidth: 2,
                          borderColor: "#fef9f0",
                        }}
                      >
                        <Text
                          className="text-white font-bold"
                          style={{ fontSize: 9, lineHeight: 11 }}
                        >
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </Text>
                      </View>
                    )}
                  </Pressable>
                </View>
              </View>

              {/* Greeting */}
              <Text className="text-lg text-brown-700">
                {getGreeting()}, {firstName} 📖
              </Text>
            </View>

            {/* Featured Carousel */}
            <View className="mb-7">
              {loadingTrending ? (
                <View className="px-5">
                  <FeaturedCarouselSkeleton />
                </View>
              ) : (
                <FeaturedCarousel
                  stories={trendingStories.slice(0, 5)}
                  onStoryClick={handleStoryClick}
                />
              )}
            </View>

            {/* Trending Section */}
            <View className="mb-7 px-5">
              {loadingTrending ? (
                <>
                  <Skeleton
                    width={140}
                    height={20}
                    borderRadius={4}
                    style={{ marginBottom: 12 }}
                  />
                  <StoryListSkeleton count={2} />
                </>
              ) : (
                <TrendingSection
                  title="Trending Now"
                  emoji="🔥"
                  stories={trendingStories}
                  onStoryClick={handleStoryClick}
                  onSeeAll={() => router.push("/category/trending" as any)}
                />
              )}
            </View>

            {/* New Arrivals Section */}
            <View className="mb-6 px-5">
              {loadingNew ? (
                <>
                  <Skeleton
                    width={140}
                    height={20}
                    borderRadius={4}
                    style={{ marginBottom: 12 }}
                  />
                  <StoryListSkeleton count={2} />
                </>
              ) : (
                <TrendingSection
                  title="New Arrivals"
                  emoji="✨"
                  stories={newArrivals}
                  onStoryClick={handleStoryClick}
                  onSeeAll={() => router.push("/category/new" as any)}
                />
              )}
            </View>
          </ScrollView>
        </Animated.View>
      </ScreenWrapper>
      <SearchModal
        visible={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
