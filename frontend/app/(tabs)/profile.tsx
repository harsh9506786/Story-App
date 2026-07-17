import { View, Text, Pressable, ScrollView } from "react-native";
import Animated, { FadeInDown, FadeInLeft } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import {
  Settings,
  ChevronRight,
  BookOpen,
  Users,
  Heart,
} from "lucide-react-native";
import { router } from "expo-router";
import ScreenWrapper from "@/components/screen-wrapper";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { useAuth } from "@/context/AuthContext";

const recentActivity = [
  {
    action: "Started reading",
    title: "The Amber Chronicles",
    time: "2 hours ago",
  },
  {
    action: "Finished",
    title: "Midnight Sonata",
    time: "Yesterday",
  },
  {
    action: "Bookmarked",
    title: "The Last Cartographer",
    time: "2 days ago",
  },
];

const stats = [
  { icon: BookOpen, count: "127", label: "Stories Read" },
  { icon: Users, count: "48", label: "Following" },
  { icon: Heart, count: "23", label: "Followers" },
];

export default function Profile() {
  const { user, profile } = useAuth();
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
  return (
    <RequireAuth>
      <ScreenWrapper>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingVertical: 16,
            paddingBottom: 96,
          }}
        >
          {/* Header */}
          <View className="flex-row items-center justify-between mb-6">
            <Text className="font-serif-display text-2xl font-bold text-brown-900">
              Profile
            </Text>
            <Pressable
              onPress={() => router.push("/settings")}
              className="p-2 rounded-full active:bg-sepia-200"
            >
              <Settings size={20} color="#7a5c44" />
            </Pressable>
          </View>

          {/* Profile Card */}
          <View className="rounded-2xl p-5 shadow-warm mb-6 bg-sepia-100">
            <View className="flex-row items-center gap-4 mb-4">
              <LinearGradient
                colors={["#fbbf24", "#d97706"]}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  alignItems: "center",
                  justifyContent: "center",
                  shadowColor: "#3d2b1f",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.08,
                  shadowRadius: 12,
                  elevation: 4,
                }}
              >
                <Text className="text-2xl font-serif font-bold text-white">
                  {initials}
                </Text>
              </LinearGradient>
              <View>
                <Text className="font-serif text-xl font-semibold text-brown-900">
                  {displayName}
                </Text>
                <Text className="text-sm text-brown-700">
                  Member since {memberSince}
                </Text>
              </View>
            </View>
            <Text className="text-sm leading-relaxed text-brown-700">
              {profile?.bio || "No bio yet — tap Edit Profile to add one!"}
            </Text>
          </View>

          {/* Stats Grid */}
          <View className="flex-row justify-between mb-6">
            {stats.map((stat, i) => (
              <Animated.View
                key={i}
                entering={FadeInDown.delay(100 + i * 50).duration(300)}
                style={{ width: "31%" }}
                className="rounded-xl p-4 items-center shadow-warm bg-sepia-100"
              >
                <stat.icon
                  size={20}
                  color="#c17f3a"
                  style={{ marginBottom: 4 }}
                />
                <Text className="text-2xl font-serif font-bold text-brown-900">
                  {stat.count}
                </Text>
                <Text className="text-xs text-brown-700">{stat.label}</Text>
              </Animated.View>
            ))}
          </View>

          {/* Recent Activity */}
          <Text className="font-serif text-lg font-semibold mb-3 text-brown-900">
            Recent Activity
          </Text>

          <View className="gap-2">
            {recentActivity.map((activity, index) => (
              <Animated.View
                key={index}
                entering={FadeInLeft.delay(250 + index * 50).duration(300)}
              >
                <Pressable className="flex-row items-center justify-between p-3 rounded-xl bg-sepia-100 active:bg-sepia-200">
                  <View className="flex-1">
                    <Text className="text-sm text-brown-900">
                      <Text className="text-brown-700">{activity.action}</Text>{" "}
                      <Text className="font-medium">{activity.title}</Text>
                    </Text>
                    <Text className="text-xs mt-0.5 text-brown-500">
                      {activity.time}
                    </Text>
                  </View>
                  <ChevronRight size={16} color="#a07855" />
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </ScrollView>
      </ScreenWrapper>
    </RequireAuth>
  );
}
