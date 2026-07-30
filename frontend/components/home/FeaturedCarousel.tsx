import { useEffect, useRef, useState, useCallback } from "react";
import { View, Text, Pressable, FlatList } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, { FadeIn } from "react-native-reanimated";
import { StoryData } from "./StoryCard";
import { getContentFont } from "@/utils/textHelpers";

const CARD_WIDTH = 328;
const CARD_GAP = 16;
const ITEM_WIDTH = CARD_WIDTH + CARD_GAP;

interface FeaturedCarouselProps {
  stories: StoryData[];
  onStoryClick?: (story: StoryData) => void;
}

export function FeaturedCarousel({
  stories,
  onStoryClick,
}: FeaturedCarouselProps) {
  const featuredStories = stories;
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAutoPlay = () => {
    if (featuredStories.length === 0) return;
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    autoPlayRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % featuredStories.length;
        flatListRef.current?.scrollToOffset({
          offset: next * ITEM_WIDTH,
          animated: true,
        });
        return next;
      });
    }, 4000);
  };

  useEffect(() => {
    startAutoPlay();
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [featuredStories]);

  const handleMomentumScrollEnd = (e: any) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const newIndex = Math.round(offsetX / ITEM_WIDTH);
    if (
      newIndex !== currentIndex &&
      newIndex >= 0 &&
      newIndex < featuredStories.length
    ) {
      setCurrentIndex(newIndex);
      startAutoPlay();
    }
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    flatListRef.current?.scrollToOffset({
      offset: index * ITEM_WIDTH,
      animated: true,
    });
    startAutoPlay();
  };

  const renderStoryItem = useCallback(
    ({ item: story, index }: { item: StoryData; index: number }) => (
      <Animated.View entering={FadeIn.delay(index * 100)}>
        <Pressable onPress={() => onStoryClick?.(story)}>
          <View
            style={{
              width: CARD_WIDTH,
              height: 200,
              borderRadius: 16,
              overflow: "hidden",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.2,
              shadowRadius: 24,
              elevation: 8,
            }}
          >
            {story.coverImage ? (
              <View style={{ flex: 1 }}>
                <Image
                  source={{ uri: story.coverImage }}
                  style={{
                    width: "100%",
                    height: "100%",
                    position: "absolute",
                  }}
                  contentFit="cover"
                  transition={200}
                  cachePolicy="memory-disk"
                />
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.2)", "rgba(0,0,0,0.6)"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    top: 0,
                  }}
                />
                <View className="absolute bottom-0 left-0 right-0 p-5">
                  <View className="self-start px-2.5 py-1 bg-white/20 rounded-full mb-2">
                    <Text className="text-[11px] font-medium text-white">
                      {story.genre}
                    </Text>
                  </View>
                  <Text
                    className={`${getContentFont(story.title, true)} text-2xl font-semibold text-white leading-tight mb-1`}
                  >
                    {story.title}
                  </Text>
                  <Text className="text-sm text-white/80">
                    by {story.author}
                  </Text>
                </View>
              </View>
            ) : (
              <LinearGradient
                colors={story.coverGradient as [string, string, ...string[]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ flex: 1 }}
              >
                <Svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 328 200"
                  style={{ position: "absolute", opacity: 0.2 }}
                >
                  <Circle cx="280" cy="40" r="60" fill="white" opacity={0.3} />
                  <Circle cx="40" cy="180" r="80" fill="white" opacity={0.2} />
                  <Path
                    d="M0 120 Q164 80 328 140"
                    stroke="white"
                    strokeWidth={2}
                    fill="none"
                    opacity={0.4}
                  />
                  <Path
                    d="M0 150 Q164 110 328 170"
                    stroke="white"
                    strokeWidth={1}
                    fill="none"
                    opacity={0.3}
                  />
                </Svg>

                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.2)", "rgba(0,0,0,0.6)"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    top: 0,
                  }}
                />

                <View className="absolute bottom-0 left-0 right-0 p-5">
                  <View className="self-start px-2.5 py-1 bg-white/20 rounded-full mb-2">
                    <Text className="text-[11px] font-medium text-white">
                      {story.genre}
                    </Text>
                  </View>
                  <Text className="font-serif-display text-2xl font-semibold text-white leading-tight mb-1">
                    {story.title}
                  </Text>
                  <Text className="text-sm text-white/80">
                    by {story.author}
                  </Text>
                </View>
              </LinearGradient>
            )}
          </View>
        </Pressable>
      </Animated.View>
    ),
    [onStoryClick],
  );

  if (featuredStories.length === 0) return null;

  return (
    <View>
      <FlatList
        ref={flatListRef}
        data={featuredStories}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_WIDTH}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: 16, gap: CARD_GAP }}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        renderItem={renderStoryItem}
      />

      <View className="flex-row justify-center gap-2 mt-2">
        {featuredStories.map((_, index) => (
          <Pressable
            key={index}
            onPress={() => goToSlide(index)}
            className={`h-2 rounded-full ${index === currentIndex ? "bg-amber-warm w-6" : "bg-sepia-300 w-2"}`}
          />
        ))}
      </View>
    </View>
  );
}
