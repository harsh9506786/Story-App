import { View, ActivityIndicator } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

export function LoadingOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(150)}
      className="absolute inset-0 items-center justify-center bg-sepia-50"
      style={{ zIndex: 100 }}
    >
      <ActivityIndicator size="large" color="#c17f3a" />
    </Animated.View>
  );
}