import { useEffect } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";
import { PenLine } from "lucide-react-native";

interface FloatingComposeButtonProps {
  onPress?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FloatingComposeButton({ onPress }: FloatingComposeButtonProps) {
    const insets = useSafeAreaInsets();
  const entranceScale = useSharedValue(0);
  const entranceOpacity = useSharedValue(0);
  const pressScale = useSharedValue(1);
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.5);

  useEffect(() => {
    // Entrance animation (spring, 0.3s delay)
    entranceScale.value = withDelay(
      300,
      withSpring(1, { stiffness: 400, damping: 20 })
    );
    entranceOpacity.value = withDelay(300, withTiming(1, { duration: 200 }));

    // Continuous pulse animation
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.5, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: entranceScale.value * pressScale.value },
    ],
    opacity: entranceOpacity.value,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        pressScale.value = withSpring(0.95);
      }}
      onPressOut={() => {
        pressScale.value = withSpring(1);
      }}
  style={[
  buttonStyle,
  {
    position: "absolute",
    bottom: 64 + insets.bottom + 16, // BottomNav height + thoda gap
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    zIndex: 20,
  },
]}
      className="bg-amber-warm items-center justify-center"
    >
      {/* Pulse ring behind icon */}
      <Animated.View
        style={[
          pulseStyle,
          {
            position: "absolute",
            width: 56,
            height: 56,
            borderRadius: 28,
          },
        ]}
        className="bg-amber-warm"
      />

      {/* Shadow wrapper (Android elevation + iOS shadow) */}
      <View
        style={{
          position: "absolute",
          width: 56,
          height: 56,
          borderRadius: 28,
          shadowColor: "#c17f3a",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 16,
          elevation: 8,
        }}
      />

      <PenLine size={24} color="white" />
    </AnimatedPressable>
  );
}