import { View, Text, Pressable, ScrollView } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInLeft,
  SlideOutLeft,
} from "react-native-reanimated";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  X,
  User,
  Settings,
  Moon,
  HelpCircle,
  LogOut,
  BookOpen,
  BarChart2,
  ChevronRight,
  UserPlus,
} from "lucide-react-native";
import { useAuth } from "@/context/AuthContext";

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
  onToggleDarkMode?: () => void;
  onLogout?: () => void;
  isDarkMode?: boolean;
}

const menuItems = [
  { icon: User, label: "Profile", id: "profile" },
  { icon: BookOpen, label: "My Library", id: "library" },
  { icon: BarChart2, label: "Stats", id: "stats" },
  { icon: Settings, label: "Settings", id: "settings" },
  { icon: HelpCircle, label: "Help & Support", id: "help" },
];

export function SideDrawer({
  isOpen,
  onClose,
  onNavigate,
  onToggleDarkMode,
  onLogout,
  isDarkMode = false,
}: SideDrawerProps) {
  const { user } = useAuth();

  const displayName = user?.displayName || "Guest";
  const email = user?.email || "";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  if (!isOpen) return null;

  const insets = useSafeAreaInsets();
  const bottomNavHeight = 64 + insets.bottom;

  const handleNav = (tab: string) => {
    onNavigate(tab);
    onClose();
  };

  return (
    <View className="absolute inset-0 z-50">
      {/* Backdrop */}
      <Animated.View
        entering={FadeIn}
        exiting={FadeOut}
        className="absolute top-0 left-0 right-0"
        style={{ bottom: bottomNavHeight, zIndex: 40 }}
      >
        <Pressable onPress={onClose} className="flex-1">
          <BlurView intensity={20} tint="dark" className="flex-1 bg-black/30" />
        </Pressable>
      </Animated.View>

      {/* Drawer */}
      <Animated.View
        entering={SlideInLeft.springify().damping(25).stiffness(200)}
        exiting={SlideOutLeft.duration(200)}
        className="absolute top-0 left-0 w-[280px] bg-sepia-50 border-r border-sepia-200"
        style={{
          bottom: bottomNavHeight,
          zIndex: 40,
          elevation: 40,
          shadowColor: "#000",
          shadowOffset: { width: 4, height: 0 },
          shadowOpacity: 0.25,
          shadowRadius: 16,
        }}
      >
        <SafeAreaView edges={["top"]} className="flex-1">
          {/* Header / User Profile */}
          <View className="p-6 border-b border-sepia-200 bg-sepia-100 relative overflow-hidden">
            <View className="absolute -top-10 -right-10 w-32 h-32 bg-amber-warm/10 rounded-full" />

            <Pressable
              onPress={onClose}
              className="absolute top-4 right-4 p-1 rounded-full active:bg-sepia-200"
            >
              <X size={20} color="#5c4a3a" />
            </Pressable>

            <View className="items-start mt-4">
              <LinearGradient
                colors={["#fbbf24", "#ea580c"]}
                className="w-16 h-16 rounded-full mb-3 p-0.5"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.15,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <View className="w-full h-full rounded-full items-center justify-center border-2 border-white bg-sepia-50">
                  <Text className="text-xl font-serif font-bold text-brown-700">
                    {initials}
                  </Text>
                </View>
              </LinearGradient>

              <Text className="text-lg font-serif font-bold text-brown-900">
                {displayName}
              </Text>
              <Text className="text-sm text-brown-500">{email}</Text>
             

              <View className="flex-row gap-4 mt-4">
                <Text className="text-xs text-brown-500">
                  <Text className="font-bold text-brown-900">124</Text>{" "}
                  Following
                </Text>
                <Text className="text-xs text-brown-500">
                  <Text className="font-bold text-brown-900">8.5k</Text>{" "}
                  Followers
                </Text>
              </View>
            </View>
          </View>

          {/* Menu Items */}
          <ScrollView
            className="flex-1 py-4"
            showsVerticalScrollIndicator={false}
          >
            <View className="gap-1 px-3">
              {menuItems.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => item.id !== "help" && handleNav(item.id)}
                  className="flex-row items-center justify-between p-3 rounded-xl active:bg-sepia-100"
                >
                  <View className="flex-row items-center gap-3">
                    <item.icon size={20} color="#7a5c44" />
                    <Text className="font-medium text-brown-800">
                      {item.label}
                    </Text>
                  </View>
                  <ChevronRight size={16} color="#d4b896" />
                </Pressable>
              ))}
            </View>

            <View className="px-6 py-4 mt-2">
              <View className="h-px w-full mb-4 bg-sepia-200" />
              <Pressable
                onPress={onToggleDarkMode}
                className="flex-row items-center justify-between p-3 rounded-xl active:bg-sepia-100"
              >
                <View className="flex-row items-center gap-3">
                  <Moon size={20} color="#7a5c44" />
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
            </View>
          </ScrollView>

          {/* Footer */}
          <View className="p-4 border-t border-sepia-200 bg-sepia-50/50">
            <Pressable
              onPress={onLogout}
              className="flex-row items-center gap-3 p-3 rounded-xl active:bg-red-50"
            >
              <LogOut size={20} color="#dc2626" />
              <Text className="font-medium text-red-600">Log Out</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                onClose();
                router.push("/login");
              }}
              className="flex-row items-center gap-3 p-3 rounded-xl active:bg-sepia-100"
            >
              <UserPlus size={20} color="#7a5c44" />
              <Text className="font-medium text-brown-800">Register</Text>
            </Pressable>

            <Text className="text-xs text-center mt-4 text-sepia-400">
              Version 2.4.0
            </Text>
          </View>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}
