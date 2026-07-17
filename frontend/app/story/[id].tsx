import { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import {
  ArrowLeft,
  Heart,
  Bookmark,
  Share2,
  MoreVertical,
} from "lucide-react-native";
import { fetchStoryById, incrementReadCount } from "@/data/stories";
import ScreenWrapper from "@/components/screen-wrapper";
import { useAuth } from "@/context/AuthContext";
import { toggleBookmark, checkBookmarkStatus } from "@/data/bookmarks";
import Toast from "react-native-toast-message";

interface StoryDetail {
  id: string;
  title: string;
  content: string;
  author: string;
  authorInitials: string;
  genre: string;
  readCount: string;
  coverGradient: string[];
}

export default function StoryReader() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [story, setStory] = useState<StoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    async function loadStory() {
      if (!id) return;
      try {
        const data = await fetchStoryById(id);
        setStory(data);
        incrementReadCount(id);

        if (user) {
          const bookmarked = await checkBookmarkStatus(user.uid, id);
          setIsBookmarked(bookmarked);
        }
      } catch (error) {
        console.log("Failed to load story:", error);
      } finally {
        setLoading(false);
      }
    }
    loadStory();
  }, [id, user]);

  if (loading) {
    return (
      <ScreenWrapper>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#c17f3a" />
        </View>
      </ScreenWrapper>
    );
  }

  if (!story) {
    return (
      <ScreenWrapper>
        <View className="flex-1 items-center justify-center">
          <Text className="text-brown-900">Story not found</Text>
        </View>
      </ScreenWrapper>
    );
  }

  // Content ko paragraphs me todo (line breaks se)
  const paragraphs = story.content
    .split("\n")
    .filter((p) => p.trim().length > 0);

  return (
    <ScreenWrapper edges={["top"]}>
      {/* Header */}
      <BlurView
        intensity={40}
        tint="light"
        className="flex-row items-center justify-between px-4 py-3 z-40"
      >
        <Pressable
          onPress={() => router.back()}
          className="p-2 rounded-full active:bg-sepia-200"
        >
          <ArrowLeft size={20} color="#3d2b1f" />
        </Pressable>
        <Text
          numberOfLines={1}
          className="font-serif text-sm font-medium text-brown-900 max-w-[200px]"
        >
          {story.title}
        </Text>
        <Pressable className="p-2 rounded-full active:bg-sepia-200">
          <MoreVertical size={20} color="#3d2b1f" />
        </Pressable>
      </BlurView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Hero Section */}
        <View style={{ width: "100%", height: 256 }}>
          <LinearGradient
            colors={story.coverGradient as [string, string, ...string[]]}
            style={{ flex: 1, justifyContent: "flex-end", padding: 24 }}
          >
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.4)", "rgba(0,0,0,0.8)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            />
            <View className="relative z-10">
              <View className="self-start px-2.5 py-1 bg-white/20 rounded-full mb-3">
                <Text className="text-xs font-medium text-white">
                  {story.genre}
                </Text>
              </View>
              <Text className="font-serif-display text-3xl font-bold text-white leading-tight mb-2">
                {story.title}
              </Text>
              <Text className="text-white/80 text-sm">
                By {story.author} • {story.readCount} reads
              </Text>
            </View>
          </LinearGradient>
        </View>

        {/* Story Content */}
        <View className="px-6 py-8">
          <View className="gap-6">
            {paragraphs.map((paragraph, idx) => (
              <Text
                key={idx}
                className="font-serif text-lg leading-relaxed text-brown-900"
              >
                {paragraph}
              </Text>
            ))}
          </View>

          <View className="mt-12 flex-row items-center justify-center">
            <View className="h-px w-16 bg-sepia-300" />
            <Text className="mx-4 font-serif italic text-brown-500">
              The End
            </Text>
            <View className="h-px w-16 bg-sepia-300" />
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View className="absolute bottom-0 left-0 right-0 p-4 border-t border-sepia-200 flex-row items-center justify-around bg-sepia-50/95">
        <Pressable
          onPress={() => setIsLiked(!isLiked)}
          className="items-center gap-1"
        >
          <Heart
            size={24}
            color={isLiked ? "#f43f5e" : "#7a5c44"}
            fill={isLiked ? "#f43f5e" : "none"}
          />
          <Text className="text-[10px] font-medium text-brown-600">Like</Text>
        </Pressable>

        <Pressable
          onPress={async () => {
            if (!user || !id) return;
            const newStatus = await toggleBookmark(user.uid, id);
            setIsBookmarked(newStatus);
            Toast.show({
              type: "success",
              text1: newStatus ? "Bookmarked" : "Removed from bookmarks",
            });
          }}
          className="items-center gap-1"
        >
          <Bookmark
            size={24}
            color={isBookmarked ? "#c17f3a" : "#7a5c44"}
            fill={isBookmarked ? "#c17f3a" : "none"}
          />
          <Text className="text-[10px] font-medium text-brown-600">Save</Text>
        </Pressable>

        <Pressable className="items-center gap-1">
          <Share2 size={24} color="#7a5c44" />
          <Text className="text-[10px] font-medium text-brown-600">Share</Text>
        </Pressable>
      </View>
    </ScreenWrapper>
  );
}
