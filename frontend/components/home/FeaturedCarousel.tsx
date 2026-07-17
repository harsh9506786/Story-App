import { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, FlatList } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, { FadeIn } from "react-native-reanimated";
import { StoryData } from "./StoryCard";
import { allStories } from "@/data/stories";

const CARD_WIDTH = 328;
const CARD_GAP = 16;
const ITEM_WIDTH = CARD_WIDTH + CARD_GAP; // 344, same as web scroll math

// ✅ Featured stories yahan se filter ho rahi hain, alag interface/array ki zaroorat nahi
const featuredStories = allStories.filter((s) => s.id.startsWith("featured-"));

interface FeaturedCarouselProps {
  onStoryClick?: (story: StoryData) => void;
}

export function FeaturedCarousel({ onStoryClick }: FeaturedCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAutoPlay = () => {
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
  }, []);

  const handleMomentumScrollEnd = (e: any) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const newIndex = Math.round(offsetX / ITEM_WIDTH);
    if (
      newIndex !== currentIndex &&
      newIndex >= 0 &&
      newIndex < featuredStories.length
    ) {
      setCurrentIndex(newIndex);
      startAutoPlay(); // reset autoplay timer, jaisa web me tha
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
        renderItem={({ item: story, index }) => (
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
                <LinearGradient
                  colors={story.coverGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ flex: 1 }}
                >
                  {/* Abstract decorative elements */}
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

                  {/* Gradient overlay for text readability */}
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

                  {/* Content */}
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
              </View>
            </Pressable>
          </Animated.View>
        )}
      />

      {/* Dot Indicators */}
      <View className="flex-row justify-center gap-2 mt-2">
        {featuredStories.map((_, index) => (
          <Pressable
            key={index}
            onPress={() => goToSlide(index)}
            className={`h-2 rounded-full ${
              index === currentIndex ? "bg-amber-warm w-6" : "bg-sepia-300 w-2"
            }`}
          />
        ))}
      </View>
    </View>
  );
}