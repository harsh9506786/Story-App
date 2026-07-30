import { useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import ScreenWrapper from "@/components/screen-wrapper";
import { StoryListItem } from "@/components/home/StoryListItem";
import { StoryListSkeleton } from "@/components/skeletons/StoryCardSkeleton";
import { fetchTrendingStories, fetchAllStories } from "@/data/stories";

const LIMIT = 10;
const SWIPE_THRESHOLD = 80; // itna drag karne pe back navigate ho jayega

const categoryMeta: Record<string, { title: string; emoji: string }> = {
  trending: { title: "Trending Now", emoji: "🔥" },
  new: { title: "New Arrivals", emoji: "✨" },
};

export default function CategoryScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const meta = categoryMeta[type as string] ?? {
    title: "Stories",
    emoji: "📖",
  };

  const translateX = useSharedValue(0);

  const goBack = () => {
    router.back();
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX(15) // sirf horizontal swipe pakde, vertical scroll ko disturb na kare
    .failOffsetY([-15, 15])
    .onUpdate((event) => {
      // Sirf right ki taraf swipe allow karo (left-edge se back jaisa)
      if (event.translationX > 0) {
        translateX.value = event.translationX;
      }
    })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        translateX.value = withTiming(400, { duration: 200 }, () => {
          runOnJS(goBack)();
        });
      } else {
        translateX.value = withTiming(0, { duration: 200 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["category", type],
      queryFn: ({ pageParam }) =>
        type === "trending"
          ? fetchTrendingStories(pageParam, LIMIT)
          : fetchAllStories(undefined, pageParam, LIMIT),
      initialPageParam: 1,
      getNextPageParam: (lastPage, allPages) =>
        lastPage.hasMore ? allPages.length + 1 : undefined,
    });

  const stories = useMemo(
    () => data?.pages.flatMap((p) => p.stories) ?? [],
    [data],
  );

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[{ flex: 1 }, animatedStyle]}>
        <ScreenWrapper>
          <View className="flex-row items-center gap-3 px-4 py-3">
            <Pressable
              onPress={() => router.back()}
              className="p-2 -ml-2 rounded-full active:bg-sepia-200"
            >
              <ArrowLeft size={22} color="#3d2b1f" />
            </Pressable>
            <Text className="font-serif-display text-xl font-bold text-brown-900">
              {meta.title} {meta.emoji}
            </Text>
          </View>

          {isLoading ? (
            <View className="px-4">
              <StoryListSkeleton count={6} />
            </View>
          ) : (
            <FlatList
              data={stories}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              renderItem={({ item, index }) => (
                <StoryListItem story={item} index={index} />
              )}
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingBottom: 40,
                gap: 12,
              }}
              onEndReached={() => {
                if (hasNextPage) fetchNextPage();
              }}
              onEndReachedThreshold={0.4}
              ListFooterComponent={
                isFetchingNextPage ? (
                  <View className="py-4">
                    <ActivityIndicator color="#c17f3a" />
                  </View>
                ) : null
              }
              ListEmptyComponent={
                <View className="items-center py-16">
                  <Text className="text-brown-500">No stories found</Text>
                </View>
              }
            />
          )}
        </ScreenWrapper>
      </Animated.View>
    </GestureDetector>
  );
}
