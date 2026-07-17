import { useState, useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { Menu, Search, Bell } from "lucide-react-native";
import { BlurView } from "expo-blur";
import { router } from "expo-router";
import ScreenWrapper from "@/components/screen-wrapper";
import { FeaturedCarousel } from "@/components/home/FeaturedCarousel";
import { TrendingSection } from "@/components/home/TrendingSection";
import { SideDrawer } from "@/components/home/SideDrawer";
import { StoryData } from "@/components/home/StoryCard";

import { signOut } from "firebase/auth";
import { auth } from "@/config/firebase";
import Toast from "react-native-toast-message";
import { useAuth } from "@/context/AuthContext";

import { fetchTrendingStories, fetchAllStories } from "@/data/stories";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [trendingStories, setTrendingStories] = useState<StoryData[]>([]);
  const [newArrivals, setNewArrivals] = useState<StoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const firstName = user?.displayName?.split(" ")[0] || "Reader";

  useEffect(() => {
    async function loadData() {
      try {
        const [trending, all] = await Promise.all([
          fetchTrendingStories(),
          fetchAllStories(),
        ]);
        setTrendingStories(trending);
        setNewArrivals(all.slice(0, 5)); // latest 5 as "New Arrivals"
      } catch (error) {
        console.log("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleStoryClick = (story: StoryData) => {
    router.push(`/story/${story.id}` as any);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Toast.show({
        type: "success",
        text1: "Logged out",
        text2: "See you again soon!",
      });
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  return (
    <>
      <SideDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onNavigate={(tab: string) => console.log("navigate:", tab)}
        onLogout={handleLogout}
      />

      <ScreenWrapper>
        <Animated.View entering={FadeIn} className="flex-1">
          {/* Header */}
          <BlurView
            intensity={40}
            tint="light"
            className="flex-row items-center justify-between px-4 py-4 z-10"
          >
            <View className="flex-row items-center gap-3">
              <Pressable
                onPress={() => setIsDrawerOpen(true)}
                className="p-2 -ml-2 rounded-full active:bg-sepia-200"
              >
                <Menu size={24} color="#3d2b1f" />
              </Pressable>
              <Text className="font-serif-display text-2xl font-bold text-brown-900">
                StoryMirror
              </Text>
            </View>

            <View className="flex-row items-center gap-3">
              <Pressable className="p-2 rounded-full active:bg-sepia-200">
                <Search size={20} color="#7a5c44" />
              </Pressable>
              <Pressable className="p-2 rounded-full active:bg-sepia-200 relative">
                <Bell size={20} color="#7a5c44" />
                <View className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-warm rounded-full" />
              </Pressable>
            </View>
          </BlurView>

          {/* Scrollable content */}
          <Animated.ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 96 }}
          >
            {/* Greeting */}
            <View className="px-4 mb-4 mt-2">
              <Text className="text-lg text-brown-700">
                {getGreeting()}, {firstName} 📖
              </Text>
            </View>

            {/* Featured Carousel */}
            <View className="mb-6">
              <FeaturedCarousel onStoryClick={handleStoryClick} />
            </View>

            {/* Trending Section */}
            <View className="mb-6">
              <TrendingSection
                title="Trending Now"
                emoji="🔥"
                stories={trendingStories}
                onStoryClick={handleStoryClick}
              />
            </View>

            {/* New Arrivals Section */}
            <View className="mb-6">
              <TrendingSection
                title="New Arrivals"
                emoji="✨"
                stories={newArrivals}
                onStoryClick={handleStoryClick}
              />
            </View>
          </Animated.ScrollView>
        </Animated.View>
      </ScreenWrapper>
    </>
  );
}
