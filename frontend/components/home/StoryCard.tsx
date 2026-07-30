import { View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { BookOpen } from "lucide-react-native";
import { getContentFont } from "@/utils/textHelpers";
import { memo } from "react";

export interface StoryData {
  id: string;
  title: string;
  author: string;
  authorInitials: string;
  genre: string;
  readCount: string;
  coverGradient: readonly [string, string, ...string[]]; // min 2 colors
  coverImage?: string | null;
  isPublished?: boolean;
  excerpt?: string;
  isNew?: boolean;
  isTrending?: boolean;
}

interface StoryCardProps extends StoryData {
  index?: number;
  onClick?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function StoryCardComponent({
  title,
  author,
  authorInitials,
  genre,
  readCount,
  coverGradient,
  coverImage,
  isNew,
  isTrending,
  index = 0,
  onClick,
}: StoryCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      entering={FadeInDown.delay(index * 50).duration(300)}
      style={animatedStyle}
      onPressIn={() => {
        scale.value = withSpring(0.98, { damping: 15 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 15 });
      }}
      onPress={onClick}
      className="flex-row gap-3 p-3 rounded-xl bg-sepia-100 shadow-warm"
    >
      {/* Cover Thumbnail */}
      <View className="relative">
        {coverImage ? (
          <View
            style={{
              width: 80,
              height: 112,
              borderRadius: 8,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              elevation: 4,
              overflow: "hidden",
            }}
          >
            <Image
              source={{ uri: coverImage }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
              transition={200}
              cachePolicy="memory-disk"
            />
          </View>
        ) : (
          <LinearGradient
            colors={coverGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 80,
              height: 112,
              borderRadius: 8,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              elevation: 4,
              overflow: "hidden",
            }}
          >
            {/* Abstract pattern overlay */}
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 80 110"
              style={{ position: "absolute", opacity: 0.2 }}
            >
              <Circle cx="60" cy="20" r="25" fill="white" opacity={0.3} />
              <Circle cx="15" cy="90" r="20" fill="white" opacity={0.2} />
              <Path
                d="M0 60 Q40 40 80 70"
                stroke="white"
                strokeWidth={2}
                fill="none"
                opacity={0.3}
              />
            </Svg>
          </LinearGradient>
        )}

        {/* Badges */}
        {isNew && (
          <View className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-amber-warm rounded">
            <Text className="text-[10px] font-semibold text-white">NEW</Text>
          </View>
        )}
        {isTrending && !isNew && (
          <View className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-rose-500 rounded">
            <Text className="text-[10px] font-semibold text-white">🔥</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View className="flex-1 justify-between py-0.5">
        <View>
          <Text
            numberOfLines={2}
            className={`${getContentFont(title)} text-[15px] font-medium leading-tight text-brown-900`}
          >
            {title}
          </Text>

          {/* Author */}
          <View className="flex-row items-center gap-2 mt-1.5">
            <View className="w-5 h-5 rounded-full items-center justify-center bg-sepia-300">
              <Text className="text-[9px] font-medium text-brown-700">
                {authorInitials}
              </Text>
            </View>
            <Text numberOfLines={1} className="text-xs text-brown-700">
              {author}
            </Text>
          </View>
        </View>

        {/* Bottom row */}
        <View className="flex-row items-center justify-between mt-2">
          <View className="px-2 py-0.5 bg-amber-light/20 rounded-full">
            <Text className="text-[10px] font-medium text-amber-warm">
              {genre}
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <BookOpen size={12} color="#a07855" />
            <Text className="text-[11px] text-brown-500">{readCount}</Text>
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
}

export const StoryCard = memo(StoryCardComponent);
