import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  X,
  User,
  Settings,
  Moon,
  LogOut,
  BookOpen,
  BarChart2,
  ChevronRight,
  LogIn,
  Sparkles,
} from "lucide-react-native";
import { useAuth } from "@/context/AuthContext";
import { fetchFollowCounts } from "@/data/follow";

interface SideDrawerProps {
  onClose: () => void;
  onToggleDarkMode?: () => void;
  onLogout?: () => void;
  isDarkMode?: boolean;
}

const menuItems = [
  { icon: User, label: "Profile", id: "profile", route: "/(tabs)/profile" },
  { icon: BookOpen, label: "My Library", id: "library", route: "/(tabs)/library" },
  { icon: BarChart2, label: "Stats", id: "stats", route: "/(tabs)/profile" },
  { icon: Settings, label: "Settings", id: "settings", route: "/settings" },
] as const;

export function SideDrawer({
  onClose,
  onToggleDarkMode,
  onLogout,
  isDarkMode = false,
}: SideDrawerProps) {
  const { user } = useAuth();

  const { data: followCounts = { followersCount: 0, followingCount: 0 } } =
    useQuery({
      queryKey: ["followCounts", user?.uid],
      queryFn: () => fetchFollowCounts(user!.uid),
      enabled: !!user,
    });

  const displayName = user?.displayName || "Guest";
  const email = user?.email || "";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleNav = (route: string) => {
    onClose();
    router.push(route as any);
  };

  return (
    <View className="flex-1 bg-sepia-50">
      <SafeAreaView edges={["top", "bottom"]} className="flex-1">
        {/* Gradient Header / User Profile */}
        <LinearGradient
          colors={["#c17f3a", "#7a5c44"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: 22,
            borderBottomRightRadius: 24,
          }}
        >
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-1.5">
              <Sparkles size={14} color="#f0c882" />
              <Text className="text-[12px] font-medium text-amber-light">
                Shrutika
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="p-1 rounded-full active:bg-white/10"
            >
              <X size={20} color="white" />
            </Pressable>
          </View>

          <View className="items-start">
            <View
              className="w-16 h-16 rounded-full mb-3 items-center justify-center"
              style={{
                backgroundColor: "rgba(255,255,255,0.15)",
                borderWidth: 2,
                borderColor: "rgba(255,255,255,0.4)",
              }}
            >
              <Text className="text-xl font-serif font-bold text-white">
                {initials}
              </Text>
            </View>

            <Text className="text-lg font-serif font-bold text-white">
              {displayName}
            </Text>
            {email ? (
              <Text className="text-sm text-white/70">{email}</Text>
            ) : null}

            {user && (
              <View className="flex-row gap-4 mt-3">
                <Text className="text-xs text-white/80">
                  <Text className="font-bold text-white">
                    {followCounts.followingCount}
                  </Text>{" "}
                  Following
                </Text>
                <Text className="text-xs text-white/80">
                  <Text className="font-bold text-white">
                    {followCounts.followersCount}
                  </Text>{" "}
                  Followers
                </Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* Menu Items */}
        <ScrollView className="flex-1 pt-4" showsVerticalScrollIndicator={false}>
          <View className="gap-1 px-3">
            {menuItems.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => handleNav(item.route)}
                className="flex-row items-center justify-between p-3.5 rounded-2xl active:bg-sepia-100"
              >
                <View className="flex-row items-center gap-3">
                  <View className="w-9 h-9 rounded-full items-center justify-center bg-sepia-200">
                    <item.icon size={17} color="#7a5c44" />
                  </View>
                  <Text className="font-medium text-brown-800">
                    {item.label}
                  </Text>
                </View>
                <ChevronRight size={16} color="#d4b896" />
              </Pressable>
            ))}
          </View>

          {/* <View className="px-6 py-4 mt-2">
            <View className="h-px w-full mb-4 bg-sepia-200" />
            <Pressable
              onPress={onToggleDarkMode}
              className="flex-row items-center justify-between p-3.5 rounded-2xl active:bg-sepia-100"
            >
              <View className="flex-row items-center gap-3">
                <View className="w-9 h-9 rounded-full items-center justify-center bg-sepia-200">
                  <Moon size={17} color="#7a5c44" />
                </View>
                <Text className="font-medium text-brown-800">Dark Mode</Text>
              </View>
              <View className="w-10 h-6 rounded-full bg-sepia-300 relative justify-center">
                <View
                  className="absolute w-4 h-4 bg-white rounded-full"
                  style={{
                    left: isDarkMode ? undefined : 4,
                    right: isDarkMode ? 4 : undefined,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.15,
                    shadowRadius: 2,
                    elevation: 2,
                  }}
                />
              </View>
            </Pressable>
          </View> */}
        </ScrollView>

        {/* Footer */}
        <View className="p-4 border-t border-sepia-200 bg-sepia-50/50">
          {user ? (
            <Pressable
              onPress={() => {
                onClose();
                onLogout?.();
              }}
              className="flex-row items-center gap-3 p-3.5 rounded-2xl active:bg-red-50"
            >
              <View className="w-9 h-9 rounded-full items-center justify-center bg-red-50">
                <LogOut size={17} color="#dc2626" />
              </View>
              <Text className="font-semibold text-red-600">Log Out</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => {
                onClose();
                router.push("/(auth)/login");
              }}
              className="flex-row items-center gap-3 p-3.5 rounded-2xl active:bg-sepia-100"
            >
              <View className="w-9 h-9 rounded-full items-center justify-center bg-sepia-200">
                <LogIn size={17} color="#7a5c44" />
              </View>
              <Text className="font-semibold text-brown-800">Log In</Text>
            </Pressable>
          )}

          <Text className="text-xs text-center mt-4 text-sepia-400">
            Version 2.4.0
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}