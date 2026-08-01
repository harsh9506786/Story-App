import { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import {
  ArrowLeft,
  Heart,
  Bookmark,
  MessageCircle,
  UserPlus,
  UserCheck,
} from "lucide-react-native";
import { fetchStoryById, incrementReadCount } from "@/data/stories";
import ScreenWrapper from "@/components/screen-wrapper";
import { useAuth } from "@/context/AuthContext";
import { toggleBookmark, checkBookmarkStatus } from "@/data/bookmarks";
import { toggleLike, checkLikeStatus } from "@/data/likes";
import { toggleFollow, checkFollowStatus } from "@/data/follow";
import Toast from "react-native-toast-message";
import { CommentsModal } from "@/components/story/CommentsModal";
import { fetchCommentCount } from "@/data/comments";
import { getContentFont } from "@/utils/textHelpers";
import { recordRead } from "@/data/readHistory";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function formatCount(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return count.toString();
}

export default function StoryReader() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [readTracked, setReadTracked] = useState(false);

  const { data: story, isLoading: loading } = useQuery({
    queryKey: ["story", id],
    queryFn: () => fetchStoryById(id!),
    enabled: !!id,
  });

  const { data: commentCount = 0 } = useQuery({
    queryKey: ["commentCount", id],
    queryFn: () => fetchCommentCount(id!),
    enabled: !!id,
  });

  const { data: isBookmarked = false } = useQuery({
    queryKey: ["bookmarkStatus", user?.uid, id],
    queryFn: () => checkBookmarkStatus(user!.uid, id!),
    enabled: !!user && !!id,
  });

  const { data: isLiked = false } = useQuery({
    queryKey: ["likeStatus", user?.uid, id],
    queryFn: () => checkLikeStatus(user!.uid, id!),
    enabled: !!user && !!id,
  });

  const { data: isFollowingAuthor = false } = useQuery({
    queryKey: ["followStatus", user?.uid, story?.authorId],
    queryFn: () => checkFollowStatus(user!.uid, story!.authorId),
    enabled: !!user && !!story?.authorId && user.uid !== story?.authorId,
  });

  const likesCount = story?.likesCount ?? 0;

  useEffect(() => {
    if (story && id && !readTracked) {
      incrementReadCount(id);
      if (user) recordRead(user.uid, id);
      setReadTracked(true);
    }
  }, [story, id, user, readTracked]);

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

  const paragraphs = story.content
    .split("\n")
    .filter((p: string) => p.trim().length > 0);

  const isOwnStory = user?.uid === story.authorId;

  const handleLikeToggle = async () => {
    if (!user || !id) return;
    await toggleLike(user.uid, user.displayName || "Someone", id);
    queryClient.invalidateQueries({ queryKey: ["likeStatus", user.uid, id] });
    queryClient.invalidateQueries({ queryKey: ["story", id] });
  };

  const handleBookmarkToggle = async () => {
    if (!user || !id) return;
    const newStatus = await toggleBookmark(
      user.uid,
      user.displayName || "Someone",
      id,
    );
    queryClient.invalidateQueries({
      queryKey: ["bookmarkStatus", user.uid, id],
    });
    queryClient.invalidateQueries({ queryKey: ["bookmarks", user.uid] });
    Toast.show({
      type: "success",
      text1: newStatus ? "Bookmarked" : "Removed from bookmarks",
    });
  };

  const handleFollowToggle = async () => {
    if (!user || !story.authorId) return;
    const newStatus = await toggleFollow(
      user.uid,
      user.displayName || "Someone",
      story.authorId,
    );
    queryClient.invalidateQueries({
      queryKey: ["followStatus", user.uid, story.authorId],
    });
    queryClient.invalidateQueries({
      queryKey: ["followCounts", story.authorId],
    });
    Toast.show({
      type: "success",
      text1: newStatus
        ? `Following ${story.author}`
        : `Unfollowed ${story.author}`,
    });
  };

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
        <View style={{ width: 36 }} />
      </BlurView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 + insets.bottom }}
      >
        {/* Hero Section */}
        <View style={{ width: "100%", height: 256, overflow: "hidden" }}>
          {story.coverImage ? (
            <View style={{ flex: 1, justifyContent: "flex-end", padding: 24 }}>
              <Image
                source={{ uri: story.coverImage }}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}
                contentFit="cover"
                transition={200}
                cachePolicy="memory-disk"
              />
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
                <Text
                  className={`${getContentFont(story.title, true)} text-3xl font-bold text-white leading-tight mb-2`}
                >
                  {story.title}
                </Text>
                <Pressable
                  onPress={() =>
                    router.push(
                      `/author/${story.authorId}?name=${encodeURIComponent(story.author)}` as any,
                    )
                  }
                >
                  <Text className="text-white/80 text-sm">
                    By <Text className="underline">{story.author}</Text> •{" "}
                    {story.readCount} reads
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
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
                <Pressable
                  onPress={() =>
                    router.push(
                      `/author/${story.authorId}?name=${encodeURIComponent(story.author)}` as any,
                    )
                  }
                >
                  <Text className="text-white/80 text-sm">
                    By <Text className="underline">{story.author}</Text> •{" "}
                    {story.readCount} reads
                  </Text>
                </Pressable>
              </View>
            </LinearGradient>
          )}
        </View>

        {/* Story Content */}
        <View className="px-6 py-8">
          <View className="gap-6">
            {paragraphs.map((paragraph: string, idx: number) => (
              <Text
                key={idx}
                className={`${getContentFont(paragraph)} text-lg leading-relaxed text-brown-900`}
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
      {/* Bottom Action Bar */}
      <View
        className="absolute bottom-0 left-0 right-0 flex-row items-center justify-around bg-sepia-50/95"
        style={{
          paddingTop: 16,
          paddingBottom: insets.bottom + 12, // 👈 device ke safe area + thoda extra breathing room
          paddingHorizontal: 16,
          borderTopWidth: 1,
          borderTopColor: "#f0dfc0",
        }}
      >
        <Pressable onPress={handleLikeToggle} className="items-center gap-1">
          <Heart
            size={24}
            color={isLiked ? "#f43f5e" : "#7a5c44"}
            fill={isLiked ? "#f43f5e" : "none"}
          />
          <Text className="text-[10px] font-medium text-brown-600">
            {likesCount > 0 ? formatCount(likesCount) : "Like"}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleBookmarkToggle}
          className="items-center gap-1"
        >
          <Bookmark
            size={24}
            color={isBookmarked ? "#c17f3a" : "#7a5c44"}
            fill={isBookmarked ? "#c17f3a" : "none"}
          />
          <Text className="text-[10px] font-medium text-brown-600">Save</Text>
        </Pressable>

        <Pressable
          onPress={() => setIsCommentsOpen(true)}
          className="items-center gap-1"
        >
          <MessageCircle size={24} color="#7a5c44" />
          <Text className="text-[10px] font-medium text-brown-600">
            {commentCount > 0 ? formatCount(commentCount) : "Comment"}
          </Text>
        </Pressable>

        {!isOwnStory && (
          <Pressable
            onPress={handleFollowToggle}
            className="items-center gap-1"
          >
            {isFollowingAuthor ? (
              <UserCheck size={24} color="#c17f3a" />
            ) : (
              <UserPlus size={24} color="#7a5c44" />
            )}
            <Text className="text-[10px] font-medium text-brown-600">
              {isFollowingAuthor ? "Following" : "Follow"}
            </Text>
          </Pressable>
        )}
      </View>

      <CommentsModal
        visible={isCommentsOpen}
        onClose={() => setIsCommentsOpen(false)}
        storyId={id!}
        onCommentAdded={() =>
          queryClient.invalidateQueries({ queryKey: ["commentCount", id] })
        }
        onCommentDeleted={() =>
          queryClient.invalidateQueries({ queryKey: ["commentCount", id] })
        }
      />
    </ScreenWrapper>
  );
}
