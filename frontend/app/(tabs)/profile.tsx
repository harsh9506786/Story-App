import { View, Text, Pressable, ScrollView } from "react-native";
import { useQuery } from "@tanstack/react-query";
import Animated, { FadeInDown, FadeInLeft } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import {
  Settings,
  ChevronRight,
  BookOpen,
  Users,
  Heart,
  MessageCircle,
  Bookmark,
  PenLine,
  UserPlus,
} from "lucide-react-native";
import { router } from "expo-router";
import ScreenWrapper from "@/components/screen-wrapper";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { useAuth } from "@/context/AuthContext";
import { fetchFollowCounts } from "@/data/follow";
import { fetchReadCount } from "@/data/readHistory";
import { fetchUserActivity, ActivityItem, ActivityType } from "@/data/activity";
import { Skeleton } from "@/components/skeletons/Skeleton";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const activityConfig: Record<
  ActivityType,
  { icon: any; verb: string; color: string }
> = {
  posted: { icon: PenLine, verb: "You published", color: "#c17f3a" },
  bookmarked: { icon: Bookmark, verb: "You bookmarked", color: "#c17f3a" },
  liked: { icon: Heart, verb: "You liked", color: "#f43f5e" },
  commented: {
    icon: MessageCircle,
    verb: "You commented on",
    color: "#7a5c44",
  },
  read: { icon: BookOpen, verb: "You started reading", color: "#7a5c44" },
  followed: { icon: UserPlus, verb: "started following you", color: "#059669" },
};

function ActivityRow({
  activity,
  index,
}: {
  activity: ActivityItem;
  index: number;
}) {
  const config = activityConfig[activity.type];
  const Icon = config.icon;
  const isFollow = activity.type === "followed";

  return (
    <Animated.View entering={FadeInLeft.delay(250 + index * 50).duration(300)}>
      <Pressable
        onPress={() => {
          if (!isFollow && activity.storyId) {
            router.push(`/story/${activity.storyId}`);
          }
        }}
        className="flex-row items-center gap-3 p-3.5 rounded-xl bg-sepia-50 active:bg-sepia-100"
      >
        <View
          className="w-9 h-9 rounded-full items-center justify-center"
          style={{ backgroundColor: "#f5e6c8" }}
        >
          <Icon size={16} color={config.color} />
        </View>
        <View className="flex-1">
          <Text className="text-sm text-brown-900" numberOfLines={1}>
            {isFollow ? (
              <>
                <Text className="font-medium">{activity.storyTitle}</Text>{" "}
                <Text className="text-brown-600">{config.verb}</Text>
              </>
            ) : (
              <>
                <Text className="text-brown-600">{config.verb}</Text>{" "}
                <Text className="font-medium">{activity.storyTitle}</Text>
              </>
            )}
          </Text>
          <Text className="text-xs mt-0.5 text-brown-500">
            {timeAgo(activity.createdAt)}
          </Text>
        </View>
        {!isFollow && <ChevronRight size={16} color="#a07855" />}
      </Pressable>
    </Animated.View>
  );
}

export default function Profile() {
  const { user, profile } = useAuth();

  const { data: followCounts = { followersCount: 0, followingCount: 0 } } =
    useQuery({
      queryKey: ["followCounts", user?.uid],
      queryFn: () => fetchFollowCounts(user!.uid),
      enabled: !!user,
    });

  const { data: storiesReadCount = 0 } = useQuery({
    queryKey: ["readCount", user?.uid],
    queryFn: () => fetchReadCount(user!.uid),
    enabled: !!user,
  });

  const { data: recentActivity = [], isLoading: loadingActivity } = useQuery({
    queryKey: ["recentActivity", user?.uid],
    queryFn: () => fetchUserActivity(user!.uid),
    enabled: !!user,
  });

  const displayName = user?.displayName || "Guest";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "";

  const goToConnections = (type: "followers" | "following") => {
    if (!user) return;
    router.push(
      `/connections/${user.uid}?type=${type}&name=${encodeURIComponent(displayName)}` as any,
    );
  };

  const stats = [
    {
      icon: BookOpen,
      count: storiesReadCount.toString(),
      label: "Stories Read",
      onPress: undefined as (() => void) | undefined,
    },
    {
      icon: Users,
      count: followCounts.followingCount.toString(),
      label: "Following",
      onPress: () => goToConnections("following"),
    },
    {
      icon: Heart,
      count: followCounts.followersCount.toString(),
      label: "Followers",
      onPress: () => goToConnections("followers"),
    },
  ];

  return (
    <RequireAuth>
      <ScreenWrapper>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 96 }}
        >
          {/* Hero Header */}
          <LinearGradient
            colors={["#c17f3a", "#7a5c44"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              paddingHorizontal: 20,
              paddingTop: 20,
              paddingBottom: 56,
              borderBottomLeftRadius: 28,
              borderBottomRightRadius: 28,
            }}
          >
            <View className="flex-row items-center justify-between">
              <Text className="font-serif-display text-xl font-bold text-white">
                Profile
              </Text>
              <Pressable
                onPress={() => router.push("/settings")}
                className="p-2 rounded-full active:bg-white/10"
              >
                <Settings size={20} color="white" />
              </Pressable>
            </View>
          </LinearGradient>

          <View className="px-5 -mt-10">
            {/* Profile Card */}
            <Animated.View
              entering={FadeInDown.delay(50).duration(300)}
              className="rounded-2xl p-5 mb-5 bg-sepia-50"
              style={{
                shadowColor: "#3d2b1f",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.12,
                shadowRadius: 16,
                elevation: 5,
              }}
            >
              <View className="flex-row items-center gap-4 mb-4">
                <LinearGradient
                  colors={["#fbbf24", "#d97706"]}
                  style={{
                    width: 76,
                    height: 76,
                    borderRadius: 38,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 3,
                    borderColor: "#fef9f0",
                    shadowColor: "#3d2b1f",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.12,
                    shadowRadius: 10,
                    elevation: 4,
                  }}
                >
                  <Text className="text-2xl font-serif font-bold text-white">
                    {initials}
                  </Text>
                </LinearGradient>
                <View className="flex-1">
                  <Text className="font-serif text-xl font-semibold text-brown-900">
                    {displayName}
                  </Text>
                  <Text className="text-sm text-brown-500">
                    Member since {memberSince}
                  </Text>
                </View>
              </View>
              <Text className="text-sm leading-relaxed text-brown-700">
                {profile?.bio || "No bio yet — tap Edit Profile to add one!"}
              </Text>
            </Animated.View>

            {/* Stats Grid */}
            <View className="flex-row justify-between mb-6">
              {stats.map((stat, i) => {
                const CardWrapper = stat.onPress ? Pressable : View;
                return (
                  <Animated.View
                    key={i}
                    entering={FadeInDown.delay(100 + i * 50).duration(300)}
                    style={{ width: "31%" }}
                  >
                    <CardWrapper
                      onPress={stat.onPress}
                      className="rounded-2xl p-4 items-center bg-sepia-50 active:bg-sepia-100"
                    >
                      <View
                        className="w-10 h-10 rounded-full items-center justify-center mb-2"
                        style={{ backgroundColor: "#f5e6c8" }}
                      >
                        <stat.icon size={18} color="#c17f3a" />
                      </View>
                      <Text className="text-xl font-serif font-bold text-brown-900">
                        {stat.count}
                      </Text>
                      <Text className="text-xs text-brown-600 text-center mt-0.5">
                        {stat.label}
                      </Text>
                    </CardWrapper>
                  </Animated.View>
                );
              })}
            </View>

            {/* Recent Activity */}
            <Text className="text-xs font-semibold uppercase tracking-wide mb-3 text-brown-500">
              Recent Activity
            </Text>

            {loadingActivity ? (
              <View className="gap-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <View key={i} className="p-3 rounded-xl bg-sepia-50">
                    <Skeleton
                      height={14}
                      borderRadius={4}
                      style={{ marginBottom: 6 }}
                    />
                    <Skeleton width="40%" height={12} borderRadius={4} />
                  </View>
                ))}
              </View>
            ) : recentActivity.length === 0 ? (
              <View className="items-center py-8 bg-sepia-50 rounded-2xl">
                <Text className="text-sm text-brown-500">
                  No recent activity yet
                </Text>
              </View>
            ) : (
              <View className="gap-2">
                {recentActivity.map((activity, index) => (
                  <ActivityRow
                    key={`${activity.type}-${activity.storyId}-${index}`}
                    activity={activity}
                    index={index}
                  />
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </ScreenWrapper>
    </RequireAuth>
  );
}
