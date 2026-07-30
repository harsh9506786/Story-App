import { View, Text, Pressable, Image } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";
import Animated, { FadeInDown } from "react-native-reanimated";
import { BookOpen } from "lucide-react-native";
import { StoryData } from "./StoryCard";
import { getContentFont } from "@/utils/textHelpers";

export function StoryListItem({
  story,
  index,
  onPress,
}: {
  story: StoryData;
  index: number;
  onPress?: () => void;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(300)}>
      <Pressable
        onPress={() => {
          onPress?.();
          router.push(`/story/${story.id}`);
        }}
        className="flex-row gap-3 p-3 rounded-xl bg-sepia-100 shadow-warm"
      >
        <View
          style={{ width: 64, height: 96, borderRadius: 8, overflow: "hidden" }}
        >
          {story.coverImage ? (
            <Image
              source={{ uri: story.coverImage }}
              style={{ width: "100%", height: "100%" }}
              resizeMode="cover"
            />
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
                viewBox="0 0 64 96"
                style={{ position: "absolute", opacity: 0.2 }}
              >
                <Circle cx="50" cy="15" r="20" fill="white" opacity={0.3} />
              </Svg>
            </LinearGradient>
          )}
        </View>

        <View className="flex-1 justify-between py-0.5">
          <View>
            <Text
              numberOfLines={2}
              className={`${getContentFont(story.title)} text-sm font-medium text-brown-900`}
            >
              {story.title}
            </Text>
            <Text className="text-xs mt-0.5 text-brown-700">
              {story.author}
            </Text>
          </View>

          <View className="flex-row items-center justify-between mt-2">
            <View className="px-2 py-0.5 bg-amber-light/20 rounded-full">
              <Text className="text-[10px] font-medium text-amber-warm">
                {story.genre}
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              <BookOpen size={12} color="#a07855" />
              <Text className="text-[11px] text-brown-500">
                {story.readCount}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}