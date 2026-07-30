import { View, Text, Pressable } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import {
  BookOpen,
  Compass,
  PenLine,
  BookMarked,
  User,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, memo } from "react";

export type TabId = "home" | "explore" | "write" | "library" | "profile";

interface BottomNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs: { id: TabId; label: string; icon: typeof BookOpen }[] = [
  { id: "home", label: "Home", icon: BookOpen },
  { id: "explore", label: "Explore", icon: Compass },
  { id: "write", label: "Write", icon: PenLine },
  { id: "library", label: "Library", icon: BookMarked },
  { id: "profile", label: "Profile", icon: User },
];

const ACTIVE_COLOR = "#c17f3a"; // amber-warm
const INACTIVE_COLOR = "#7a5c44"; // brown-700

function TabButtonComponent({
  tab,
  isActive,
  onPress,
}: {
  tab: (typeof tabs)[number];
  isActive: boolean;
  onPress: () => void;
}) {
  const pressScale = useSharedValue(1);
  const iconProgress = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    iconProgress.value = withTiming(isActive ? 1 : 0, { duration: 200 });
  }, [isActive]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }, { translateY: isActive ? -2 : 0 }],
  }));

  const Icon = tab.icon;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        pressScale.value = withSpring(0.9);
      }}
      onPressOut={() => {
        pressScale.value = withSpring(1);
      }}
      className="items-center justify-center w-16 h-full relative"
    >
      <Animated.View style={iconStyle}>
        <Icon size={24} color={isActive ? ACTIVE_COLOR : INACTIVE_COLOR} />
      </Animated.View>

      <Text
        className={`text-[10px] mt-0.5 font-medium ${
          isActive ? "text-amber-warm" : "text-brown-700"
        }`}
      >
        {tab.label}
      </Text>

      {/* Active indicator dot */}
      {isActive && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          className="absolute -top-0.5 w-1 h-1 rounded-full bg-amber-warm"
        />
      )}
    </Pressable>
  );
}

const TabButton = memo(TabButtonComponent);

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="absolute bottom-0 left-0 right-0 flex-row items-center justify-around px-2 bg-sepia-50 border-t border-sepia-300"
      style={{
        height: 64 + insets.bottom,
        paddingBottom: insets.bottom,
        zIndex: 30,
      }}
    >
      {tabs.map((tab) => (
        <TabButton
          key={tab.id}
          tab={tab}
          isActive={activeTab === tab.id}
          onPress={() => onTabChange(tab.id)}
        />
      ))}
    </View>
  );
}
