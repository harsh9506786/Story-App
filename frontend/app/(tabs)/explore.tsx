import { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
} from "react-native";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Search, ArrowLeft, Sparkles, X } from "lucide-react-native";
import ScreenWrapper from "@/components/screen-wrapper";
import { fetchAllStories } from "@/data/stories";
import { StoryData } from "@/components/home/StoryCard";
import { StoryListItem } from "@/components/home/StoryListItem";
import { StoryListSkeleton } from "@/components/skeletons/StoryCardSkeleton";

const PAGE_SIZE = 10;

const genres = [
  { name: "Romance", emoji: "💕", gradient: ["#fb7185", "#db2777"] as const },
  { name: "Fantasy", emoji: "🔮", gradient: ["#8b5cf6", "#7e22ce"] as const },
  { name: "Mystery", emoji: "🔍", gradient: ["#64748b", "#334155"] as const },
  { name: "Thriller", emoji: "⚡", gradient: ["#f59e0b", "#dc2626"] as const },
  { name: "Sci-Fi", emoji: "🚀", gradient: ["#06b6d4", "#1d4ed8"] as const },
  {
    name: "Historical",
    emoji: "📜",
    gradient: ["#d97706", "#92400e"] as const,
  },
  {
    name: "Contemporary",
    emoji: "🌆",
    gradient: ["#2dd4bf", "#059669"] as const,
  },
  { name: "Horror", emoji: "👻", gradient: ["#374151", "#111827"] as const },
];

export default function Explore() {
  const [isFocused, setIsFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  const { data: allStoriesCache = [] } = useQuery({
    queryKey: ["searchCache"],
    queryFn: async () => (await fetchAllStories(undefined, 1, 100)).stories,
    staleTime: 1000 * 60 * 5,
  });

  const {
    data: genreData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: loading,
  } = useInfiniteQuery({
    queryKey: ["genreStories", selectedGenre],
    queryFn: ({ pageParam = 1 }) =>
      fetchAllStories(selectedGenre!, pageParam, PAGE_SIZE),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
    initialPageParam: 1,
    enabled: !!selectedGenre,
  });

  const stories = genreData?.pages.flatMap((page) => page.stories) ?? [];
  const loadingMore = isFetchingNextPage;

  const handleGenrePress = useCallback((genreName: string) => {
    setSelectedGenre(genreName);
    setSearchQuery("");
  }, []);

  const handleBackFromGenre = useCallback(() => {
    setSelectedGenre(null);
  }, []);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    const query = searchQuery.toLowerCase();
    return allStoriesCache.filter(
      (s) =>
        s.title.toLowerCase().includes(query) ||
        s.author.toLowerCase().includes(query) ||
        s.genre.toLowerCase().includes(query),
    );
  }, [searchQuery, allStoriesCache]);

  const renderStoryListItem = useCallback(
    ({ item, index }: { item: StoryData; index: number }) => (
      <StoryListItem story={item} index={index} />
    ),
    [],
  );

  const showingSearch = searchQuery.length > 0;
  const showingGenreResults = !showingSearch && selectedGenre !== null;
  const showingGrid = !showingSearch && !showingGenreResults;

  const activeGenreData = genres.find((g) => g.name === selectedGenre);

  // Header ab reusable — FlatList ke ListHeaderComponent me bhi jayega, grid ke ScrollView me bhi
  const HeroHeader = (
    <>
      {showingGenreResults ? (
        <LinearGradient
          colors={activeGenreData?.gradient ?? ["#c17f3a", "#7a5c44"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 28,
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
          }}
        >
          <Pressable
            onPress={handleBackFromGenre}
            className="flex-row items-center gap-2 mb-8"
          >
            <ArrowLeft size={28} color="white" />
            <Text className="text-base font-medium text-white/90">
              Back to genres
            </Text>
          </Pressable>
          <View className="flex-row items-center gap-2">
            <Text className="text-3xl">{activeGenreData?.emoji}</Text>
            <Text className="font-serif-display text-3xl font-bold text-white">
              {selectedGenre}
            </Text>
          </View>
          <Text className="text-sm text-white/80 mt-1.5">
            {stories.length > 0
              ? `${stories.length}+ stories waiting for you`
              : "Discover stories in this genre"}
          </Text>
        </LinearGradient>
      ) : (
        <LinearGradient
          colors={["#c17f3a", "#7a5c44"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingHorizontal: 20,
            paddingTop: 24,
            paddingBottom: 32,
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
          }}
        >
          <View className="flex-row items-center gap-2 mb-2">
            <Sparkles size={18} color="#f0c882" />
            <Text className="text-[13px] font-medium text-amber-light">
              Discover
            </Text>
          </View>
          <Text className="font-serif-display text-3xl font-bold text-white leading-tight">
            Find your next story
          </Text>
          <Text className="text-sm text-white/80 mt-1.5">
            Explore genres, search titles, or discover new authors
          </Text>
        </LinearGradient>
      )}

      {/* Search Bar — floating below header */}
      <View className="px-5" style={{ marginTop: -22, marginBottom: 8 }}>
        <View
          className="relative"
          style={{
            shadowColor: "#3d2b1f",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.12,
            shadowRadius: 16,
            elevation: 5,
          }}
        >
          <View className="absolute left-4 top-0 bottom-0 justify-center z-10">
            <Search size={19} color="#a07855" />
          </View>
          <TextInput
            placeholder="Search stories, authors, genres..."
            placeholderTextColor="#a07855"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="w-full pl-12 pr-11 py-4 rounded-2xl bg-sepia-50 text-brown-900"
            style={{
              borderWidth: 1.5,
              borderColor: isFocused ? "#c17f3a" : "transparent",
            }}
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery("")}
              className="absolute right-3 top-0 bottom-0 justify-center"
            >
              <View className="w-6 h-6 rounded-full bg-sepia-200 items-center justify-center">
                <X size={13} color="#7a5c44" />
              </View>
            </Pressable>
          )}
        </View>
      </View>
    </>
  );

  return (
    <ScreenWrapper>
      <Animated.View entering={FadeIn} className="flex-1">
        {showingSearch && (
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={HeroHeader}
            contentContainerStyle={{ paddingBottom: 96 }}
            columnWrapperStyle={undefined}
            renderItem={({ item, index }) => (
              <View className="px-5" style={{ marginBottom: 12 }}>
                <StoryListItem story={item} index={index} />
              </View>
            )}
            ListEmptyComponent={
              <View className="items-center py-16 px-5">
                <Text className="text-3xl mb-2">🔍</Text>
                <Text className="font-serif text-lg font-medium text-brown-900">
                  No results found
                </Text>
                <Text className="text-sm text-brown-500 mt-1">
                  Try a different search term
                </Text>
              </View>
            }
          />
        )}

        {showingGenreResults && (
          <FlatList
            data={stories}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={HeroHeader}
            contentContainerStyle={{ paddingBottom: 96 }}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.3}
            renderItem={({ item, index }) => (
              <View className="px-5" style={{ marginBottom: 12 }}>
                <StoryListItem story={item} index={index} />
              </View>
            )}
            ListEmptyComponent={
              loading ? (
                <View className="px-5">
                  <StoryListSkeleton count={4} />
                </View>
              ) : (
                <View className="items-center py-16 px-5">
                  <Text className="text-3xl mb-2">📖</Text>
                  <Text className="font-serif text-lg font-medium text-brown-900">
                    No stories in {selectedGenre} yet
                  </Text>
                  <Text className="text-sm text-brown-500 mt-1">
                    Be the first to write one!
                  </Text>
                </View>
              )
            }
            ListFooterComponent={
              loadingMore ? (
                <View className="py-4 px-5">
                  <StoryListSkeleton count={1} />
                </View>
              ) : null
            }
          />
        )}

        {showingGrid && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 96 }}
          >
            {HeroHeader}

            <View className="px-5 pt-4">
              <Text className="text-xs font-semibold uppercase tracking-wide mb-3 text-brown-500">
                Browse by Genre
              </Text>

              <View className="flex-row flex-wrap justify-between">
                {genres.map((genre, index) => (
                  <Animated.View
                    key={genre.name}
                    entering={FadeInDown.delay(index * 50).duration(300)}
                    style={{ width: "48%", marginBottom: 14 }}
                  >
                    <Pressable onPress={() => handleGenrePress(genre.name)}>
                      <LinearGradient
                        colors={genre.gradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={{
                          height: 140,
                          borderRadius: 20,
                          padding: 16,
                          justifyContent: "flex-end",
                          overflow: "hidden",
                          shadowColor: genre.gradient[1],
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.25,
                          shadowRadius: 12,
                          elevation: 6,
                        }}
                      >
                        <View
                          style={{
                            position: "absolute",
                            right: -20,
                            top: -20,
                            width: 90,
                            height: 90,
                            borderRadius: 45,
                            backgroundColor: "rgba(255,255,255,0.12)",
                          }}
                        />
                        <View
                          style={{
                            position: "absolute",
                            right: 10,
                            bottom: -30,
                            width: 60,
                            height: 60,
                            borderRadius: 30,
                            backgroundColor: "rgba(255,255,255,0.08)",
                          }}
                        />
                        <Text className="text-4xl mb-1.5">{genre.emoji}</Text>
                        <Text className="text-white font-serif text-lg font-semibold">
                          {genre.name}
                        </Text>
                      </LinearGradient>
                    </Pressable>
                  </Animated.View>
                ))}
              </View>
            </View>
          </ScrollView>
        )}
      </Animated.View>
    </ScreenWrapper>
  );
}
