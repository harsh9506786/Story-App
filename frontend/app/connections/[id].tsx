import { useState, useEffect } from "react";
import { View, Text, Pressable, FlatList, ActivityIndicator } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { BlurView } from "expo-blur";
import { ArrowLeft, Users } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import ScreenWrapper from "@/components/screen-wrapper";
import { fetchFollowers, fetchFollowing, FollowUser } from "@/data/follow";
import { useAuth } from "@/context/AuthContext";

export default function Connections() {
  const { id, type, name } = useLocalSearchParams<{
    id: string;
    type: "followers" | "following";
    name?: string;
  }>();
  const { user } = useAuth();
  const [list, setList] = useState<FollowUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!id) return;
      try {
        const data =
          type === "following"
            ? await fetchFollowing(id)
            : await fetchFollowers(id);
        setList(data);
      } catch (error) {
        console.log("Connections load error:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, type]);

  const title = type === "following" ? "Following" : "Followers";

  const handlePress = (item: FollowUser) => {
    if (user && item.id === user.uid) {
      router.push("/(tabs)/profile" as any);
    } else {
      router.push(
        `/author/${item.id}?name=${encodeURIComponent(item.name)}` as any,
      );
    }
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
        <View className="ml-2">
          <Text className="font-serif-display text-xl font-bold text-brown-900">
            {title}
          </Text>
          {name ? (
            <Text className="text-xs text-brown-500">{name}</Text>
          ) : null}
        </View>
      </BlurView>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#c17f3a" />
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingVertical: 8,
            paddingBottom: 40,
            gap: 8,
          }}
          renderItem={({ item }) => {
            const initials = item.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);
            return (
              <Pressable
                onPress={() => handlePress(item)}
                className="flex-row items-center gap-3 p-3 rounded-xl bg-sepia-100 active:bg-sepia-200"
              >
                <LinearGradient
                  colors={["#fbbf24", "#d97706"]}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text className="text-sm font-serif font-bold text-white">
                    {initials}
                  </Text>
                </LinearGradient>
                <Text className="text-sm font-medium text-brown-900">
                  {item.name}
                </Text>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <View className="items-center py-16">
              <Users size={32} color="#d4b896" />
              <Text className="font-serif text-lg font-medium text-brown-900 mt-3">
                No {title.toLowerCase()} yet
              </Text>
            </View>
          }
        />
      )}
    </ScreenWrapper>
  );
}