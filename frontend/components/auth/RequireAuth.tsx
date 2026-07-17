import { View, Text, Pressable } from "react-native";
import { BookOpen } from "lucide-react-native";
import { router } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ScreenWrapper from "@/components/screen-wrapper";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const insets = useSafeAreaInsets();

  if (loading) return null;

  if (!user) {
    return (
      <ScreenWrapper>
        <View
          className="flex-1 items-center justify-center px-8"
          style={{ paddingBottom: 64 + insets.bottom }}
        >
          <View
            className="w-16 h-16 bg-amber-warm rounded-2xl items-center justify-center mb-5"
            style={{
              transform: [{ rotate: "3deg" }],
              shadowColor: "#c17f3a",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 8,
            }}
          >
            <View style={{ transform: [{ rotate: "-3deg" }] }}>
              <BookOpen size={32} color="white" />
            </View>
          </View>
          <Text className="font-serif-display text-xl font-bold mb-2 text-brown-900 text-center">
            Sign in to continue
          </Text>
          <Text className="text-base font-medium text-brown-700 text-center mb-6">
            Create an account or log in to access this feature.
          </Text>
          <Pressable
            onPress={() => router.push("/(auth)/login")}
            className="px-6 py-3 rounded-xl bg-amber-warm"
          >
            <Text className="text-white font-medium">Sign In / Sign Up</Text>
          </Pressable>
        </View>
      </ScreenWrapper>
    );
  }

  return <>{children}</>;
}