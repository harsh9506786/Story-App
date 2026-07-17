import { Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { useEffect } from "react";

interface ToggleProps {
  value: boolean;
  onToggle?: () => void;
}

export function Toggle({ value, onToggle }: ToggleProps) {
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    progress.value = withSpring(value ? 1 : 0, { stiffness: 500, damping: 30 });
  }, [value]);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: progress.value ? "#c17f3a" : "#e8d5b7",
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value ? 24 : 4 }],
  }));

  return (
    <Pressable onPress={onToggle}>
      <Animated.View
        style={trackStyle}
        className="w-12 h-6 rounded-full justify-center"
      >
        <Animated.View
          style={[
            thumbStyle,
            {
              position: "absolute",
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: "white",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.15,
              shadowRadius: 2,
              elevation: 2,
            },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}
