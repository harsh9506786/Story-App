import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView } from "react-native";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import { Search } from "lucide-react-native";
import ScreenWrapper from "@/components/screen-wrapper";

const genres = [
  { name: "Romance", emoji: "💕", gradient: ["#fb7185", "#db2777"] },
  { name: "Fantasy", emoji: "🔮", gradient: ["#8b5cf6", "#7e22ce"] },
  { name: "Mystery", emoji: "🔍", gradient: ["#64748b", "#334155"] },
  { name: "Thriller", emoji: "⚡", gradient: ["#f59e0b", "#dc2626"] },
  { name: "Sci-Fi", emoji: "🚀", gradient: ["#06b6d4", "#1d4ed8"] },
  { name: "Historical", emoji: "📜", gradient: ["#d97706", "#92400e"] },
  { name: "Contemporary", emoji: "🌆", gradient: ["#2dd4bf", "#059669"] },
  { name: "Horror", emoji: "👻", gradient: ["#374151", "#111827"] },
];

const tags = [
  "enemies-to-lovers",
  "slow-burn",
  "found-family",
  "magic",
  "royalty",
  "second-chance",
  "dark-academia",
  "cozy",
];

export default function Explore() {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <ScreenWrapper>
      <Animated.View entering={FadeIn} className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16, paddingBottom: 96 }}
        >
          <Text className="font-serif-display text-2xl font-bold mb-4 text-brown-900">
            Explore
          </Text>

          {/* Search Input */}
          <View className="relative mb-6">
            <View className="absolute left-4 top-0 bottom-0 justify-center z-10">
              <Search size={20} color="#a07855" />
            </View>
            <TextInput
              placeholder="Search stories, authors, genres..."
              placeholderTextColor="#a07855"
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-sepia-100 text-brown-900"
              style={{
                borderWidth: 1,
                borderColor: isFocused ? "#c17f3a" : "#e8d5b7",
              }}
            />
          </View>

          {/* Browse by Genre */}
          <Text className="font-serif text-lg font-semibold mb-3 text-brown-900">
            Browse by Genre
          </Text>

          <View className="flex-row flex-wrap justify-between">
            {genres.map((genre, index) => (
              <Animated.View
                key={genre.name}
                entering={FadeInDown.delay(index * 50).duration(300)}
                style={{ width: "48%", marginBottom: 12 }}
              >
                <Pressable
                  className="rounded-xl p-4 relative overflow-hidden shadow-warm"
                  style={{
                    backgroundColor: genre.gradient[0],
                  }}
                >
                  {/* Simple gradient fake via overlay - use LinearGradient for real gradient */}
                  <View
                    className="absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/10"
                  />
                  <Text className="text-2xl mb-1">{genre.emoji}</Text>
                  <Text className="text-white font-medium text-sm">
                    {genre.name}
                  </Text>
                </Pressable>
              </Animated.View>
            ))}
          </View>

          {/* Popular Tags */}
          <Text className="font-serif text-lg font-semibold mt-6 mb-3 text-brown-900">
            Popular Tags
          </Text>

          <View className="flex-row flex-wrap gap-2">
            {tags.map((tag, index) => (
              <Animated.View
                key={tag}
                entering={FadeInDown.delay(300 + index * 30).duration(250)}
              >
                <Pressable className="px-3 py-1.5 rounded-full bg-sepia-100 border border-sepia-300">
                  <Text className="text-sm text-brown-700">#{tag}</Text>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </ScrollView>
      </Animated.View>
    </ScreenWrapper>
  );
}