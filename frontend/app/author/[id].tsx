import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft, BookOpen, Heart, Eye } from "lucide-react-native";
import { BlurView } from "expo-blur";
import ScreenWrapper from "@/components/screen-wrapper";
import { fetchStoriesByAuthor } from "@/data/stories";
import {
  fetchUserBio,
  fetchAuthorStats,
  AuthorStats,
} from "@/data/userProfile";
import { StoryData } from "@/components/home/StoryCard";
import { StoryListItem } from "@/components/home/StoryListItem";
import {
  toggleFollow,
  checkFollowStatus,
  fetchFollowCounts,
} from "@/data/follow";
import { useAuth } from "@/context/AuthContext";
import Toast from "react-native-toast-message";
import { useQueryClient } from "@tanstack/react-query";

export default function AuthorProfile() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const queryClient = useQueryClient();
  const [stories, setStories] = useState<StoryData[]>([]);
  const [bio, setBio] = useState("");
  const [stats, setStats] = useState<AuthorStats>({
    totalStories: 0,
    totalReads: 0,
    totalLikes: 0,
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followCounts, setFollowCounts] = useState({
    followersCount: 0,
    followingCount: 0,
  });

  useEffect(() => {
    async function load() {
      if (!id) return;
      try {
        const [allStories, authorBio, authorStats, counts] = await Promise.all([
          fetchStoriesByAuthor(id),
          fetchUserBio(id),
          fetchAuthorStats(id),
          fetchFollowCounts(id),
        ]);
        // Sirf published stories dikhao (drafts nahi, ye public profile hai)
        setStories(allStories.filter((s) => s.isPublished !== false));
        setBio(authorBio);
        setStats(authorStats);
        setFollowCounts(counts);

        if (user) {
          const following = await checkFollowStatus(user.uid, id);
          setIsFollowing(following);
        }
      } catch (error) {
        console.log("Author profile load error:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, user]);

  const displayName = name || stories[0]?.author || "Author";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  function formatCount(count: number): string {
    if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
    return count.toString();
  }

  const handleFollowToggle = async () => {
    if (!user || !id || followLoading) return;
    setFollowLoading(true);
    try {
      const newStatus = await toggleFollow(
        user.uid,
        user.displayName || "Someone",
        id,
        displayName,
      );
      setIsFollowing(newStatus);
      setFollowCounts((prev) => ({
        ...prev,
        followersCount: newStatus
          ? prev.followersCount + 1
          : Math.max(0, prev.followersCount - 1),
      }));

      // 👇 ye add karo — Profile tab ki following/followers count turant refresh ho jayegi
      queryClient.invalidateQueries({ queryKey: ["followCounts", user.uid] });
    } catch (error: any) {
      console.log(
        "Follow toggle error:",
        error.response?.data || error.message,
      );
      if (error.response?.status === 400) {
        Toast.show({ type: "error", text1: "You can't follow yourself" });
      } else {
        Toast.show({
          type: "error",
          text1: "Something went wrong",
          text2: error.response?.data?.message || error.message,
        });
      }
    } finally {
      setFollowLoading(false);
    }
  };

  const goToConnections = (type: "followers" | "following") => {
    if (!id) return;
    router.push(
      `/connections/${id}?type=${type}&name=${encodeURIComponent(displayName)}` as any,
    );
  };

  return (
    <ScreenWrapper>
      <BlurView
        intensity={40}
        tint="light"
        className="flex-row items-center px-4 py-4 z-10"
      >
        <Pressable
          onPress={() => router.back()}
          className="p-2 -ml-2 rounded-full active:bg-sepia-200"
        >
          <ArrowLeft size={24} color="#3d2b1f" />
        </Pressable>
        <Text className="font-serif-display text-xl font-bold ml-2 text-brown-900">
          Author Profile
        </Text>
      </BlurView>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#c17f3a" />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingVertical: 16,
            paddingBottom: 40,
          }}
        >
          {/* Profile Card */}
          <View className="rounded-2xl p-5 shadow-warm mb-6 bg-sepia-100">
            <View className="flex-row items-center gap-4 mb-4">
              <LinearGradient
                colors={["#fbbf24", "#d97706"]}
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text className="text-xl font-serif font-bold text-white">
                  {initials}
                </Text>
              </LinearGradient>
              <View className="flex-1">
                <Text className="font-serif text-xl font-semibold text-brown-900">
                  {displayName}
                </Text>
                {bio ? (
                  <Text
                    className="text-sm text-brown-700 mt-1"
                    numberOfLines={2}
                  >
                    {bio}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Follow counts — ab clickable */}
            <View className="flex-row gap-4 mb-4">
              <Pressable onPress={() => goToConnections("followers")}>
                <Text className="text-xs text-brown-600">
                  <Text className="font-bold text-brown-900">
                    {followCounts.followersCount}
                  </Text>{" "}
                  Followers
                </Text>
              </Pressable>
              <Pressable onPress={() => goToConnections("following")}>
                <Text className="text-xs text-brown-600">
                  <Text className="font-bold text-brown-900">
                    {followCounts.followingCount}
                  </Text>{" "}
                  Following
                </Text>
              </Pressable>
            </View>

            {/* Follow button — sirf apni khud ki profile pe na dikhe */}
            {user && user.uid !== id && (
              <Pressable
                onPress={handleFollowToggle}
                disabled={followLoading}
                className="py-2.5 rounded-xl items-center"
                style={{
                  backgroundColor: isFollowing ? "#f5e6c8" : "#c17f3a",
                  opacity: followLoading ? 0.6 : 1,
                }}
              >
                {followLoading ? (
                  <ActivityIndicator
                    size="small"
                    color={isFollowing ? "#7a5c44" : "white"}
                  />
                ) : (
                  <Text
                    className="font-medium"
                    style={{ color: isFollowing ? "#7a5c44" : "white" }}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </Text>
                )}
              </Pressable>
            )}
          </View>

          {/* Stats */}
          <View className="flex-row justify-between mb-6">
            <View
              className="rounded-xl p-4 items-center bg-sepia-100 shadow-warm"
              style={{ width: "31%" }}
            >
              <BookOpen size={20} color="#c17f3a" style={{ marginBottom: 4 }} />
              <Text className="text-xl font-serif font-bold text-brown-900">
                {stats.totalStories}
              </Text>
              <Text className="text-xs text-brown-700">Stories</Text>
            </View>
            <View
              className="rounded-xl p-4 items-center bg-sepia-100 shadow-warm"
              style={{ width: "31%" }}
            >
              <Eye size={20} color="#c17f3a" style={{ marginBottom: 4 }} />
              <Text className="text-xl font-serif font-bold text-brown-900">
                {formatCount(stats.totalReads)}
              </Text>
              <Text className="text-xs text-brown-700">Reads</Text>
            </View>
            <View
              className="rounded-xl p-4 items-center bg-sepia-100 shadow-warm"
              style={{ width: "31%" }}
            >
              <Heart size={20} color="#c17f3a" style={{ marginBottom: 4 }} />
              <Text className="text-xl font-serif font-bold text-brown-900">
                {formatCount(stats.totalLikes)}
              </Text>
              <Text className="text-xs text-brown-700">Likes</Text>
            </View>
          </View>

          {/* Stories List */}
          <Text className="font-serif text-lg font-semibold mb-3 text-brown-900">
            Stories by {displayName}
          </Text>

          {stories.length === 0 ? (
            <View className="items-center py-12">
              <Text className="text-2xl mb-2">📖</Text>
              <Text className="text-sm text-brown-700">
                No published stories yet
              </Text>
            </View>
          ) : (
            <View className="gap-3">
              {stories.map((story, index) => (
                <StoryListItem key={story.id} story={story} index={index} />
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </ScreenWrapper>
  );
}
