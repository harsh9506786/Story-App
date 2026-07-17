import { View, Text, Pressable } from "react-native";
import { StoryCard, StoryData } from "./StoryCard";

interface TrendingSectionProps {
  title: string;
  emoji: string;
  stories: StoryData[];
  showSeeAll?: boolean;
  onStoryClick?: (story: StoryData) => void;
}

export function TrendingSection({
  title,
  emoji,
  stories,
  showSeeAll = true,
  onStoryClick,
}: TrendingSectionProps) {
  return (
    <View className="px-4">
      {/* Section Header */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="font-serif text-lg font-semibold text-brown-900">
          {title} {emoji}
        </Text>
        {showSeeAll && (
          <Pressable>
            <Text className="text-sm font-medium text-amber-warm">
              See all
            </Text>
          </Pressable>
        )}
      </View>

      {/* Story List */}
      <View className="flex-col gap-3">
        {stories.map((story, index) => (
          <StoryCard
            key={`${story.title}-${index}`}
            {...story}
            index={index}
            onClick={() => onStoryClick?.(story)}
          />
        ))}
      </View>
    </View>
  );
}