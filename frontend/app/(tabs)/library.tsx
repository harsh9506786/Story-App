import { useCallback, useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { useFocusEffect, router } from "expo-router";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";
import { BookOpen } from "lucide-react-native";
import ScreenWrapper from "@/components/screen-wrapper";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { useAuth } from "@/context/AuthContext";
import { fetchStoriesByAuthor } from "@/data/stories";
import { fetchUserBookmarks } from "@/data/bookmarks";
import { StoryData } from "@/components/home/StoryCard";

type LibraryTab = "myStories" | "bookmarked";

const tabs: { id: LibraryTab; label: string }[] = [
  { id: "myStories", label: "My Stories" },
  { id: "bookmarked", label: "Bookmarked" },
];

function EmptyState({ emoji, title, subtitle }: { emoji: string; title: string; subtitle: string }) {
  return (
    <Animated.View entering={FadeIn.duration(250)} className="items-center justify-center py-12">
      <View className="w-16 h-16 rounded-full items-center justify-center mb-4 bg-sepia-200">
        <Text className="text-2xl">{emoji}</Text>
      </View>
      <Text className="font-serif text-lg font-medium mb-1 text-brown-900 text-center">
        {title}
      </Text>
      <Text className="text-sm text-brown-700 text-center px-8">{subtitle}</Text>
    </Animated.View>
  );
}

function StoryListItem({ story, index }: { story: StoryData; index: number }) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(300)}>
      <Pressable
        onPress={() => router.push(`/story/${story.id}`)}
        className="flex-row gap-3 p-3 rounded-xl bg-sepia-100 shadow-warm"
      >
        <View style={{ width: 64, height: 96, borderRadius: 8, overflow: "hidden" }}>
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
        </View>

        <View className="flex-1 justify-between py-0.5">
          <View>
            <Text numberOfLines={2} className="font-serif text-sm font-medium text-brown-900">
              {story.title}
            </Text>
            <Text className="text-xs mt-0.5 text-brown-700">{story.author}</Text>
          </View>

          <View className="flex-row items-center justify-between mt-2">
            <View className="px-2 py-0.5 bg-amber-light/20 rounded-full">
              <Text className="text-[10px] font-medium text-amber-warm">{story.genre}</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <BookOpen size={12} color="#a07855" />
              <Text className="text-[11px] text-brown-500">{story.readCount}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function LibraryContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<LibraryTab>("myStories");
  const [myStories, setMyStories] = useState<StoryData[]>([]);
  const [bookmarked, setBookmarked] = useState<StoryData[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [stories, bookmarks] = await Promise.all([
        fetchStoriesByAuthor(user.uid),
        fetchUserBookmarks(user.uid),
      ]);
      setMyStories(stories);
      setBookmarked(bookmarks);
    } catch (error) {
      console.log("Library fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const currentList = activeTab === "myStories" ? myStories : bookmarked;

  return (
    <ScreenWrapper>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16, paddingBottom: 96 }}
      >
        <Text className="font-serif-display text-2xl font-bold mb-4 text-brown-900">
          My Library
        </Text>

        {/* Segmented Tabs */}
        <View className="flex-row gap-1 p-1 rounded-xl mb-6 bg-sepia-200">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                className="flex-1 py-2 px-3 rounded-lg"
                style={
                  isActive
                    ? {
                        backgroundColor: "#fef9f0",
                        shadowColor: "#3d2b1f",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.08,
                        shadowRadius: 6,
                        elevation: 2,
                      }
                    : undefined
                }
              >
                <Text
                  className="text-sm font-medium text-center"
                  style={{ color: isActive ? "#3d2b1f" : "#7a5c44" }}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Content */}
        {loading ? (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#c17f3a" />
          </View>
        ) : currentList.length === 0 ? (
          activeTab === "myStories" ? (
            <EmptyState
              emoji="✍️"
              title="No stories yet"
              subtitle="Start writing your first story from the Write tab"
            />
          ) : (
            <EmptyState
              emoji="🔖"
              title="No bookmarks yet"
              subtitle="Save stories to read later"
            />
          )
        ) : (
          <Animated.View entering={FadeIn.duration(250)} className="gap-3">
            {currentList.map((story, index) => (
              <StoryListItem key={story.id} story={story} index={index} />
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}

export default function Library() {
  return (
    <RequireAuth>
      <LibraryContent />
    </RequireAuth>
  );
}