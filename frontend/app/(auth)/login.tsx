import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { Mail, Lock, Eye, EyeOff } from "lucide-react-native";
import { router } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/config/firebase";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { SocialButtons } from "@/components/auth/SocialButtons";
import Toast from "react-native-toast-message";
import { LoadingOverlay } from "@/components/LoadingOverlay";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const scale = useSharedValue(1);
  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert("Missing Info", "Please enter email and password.");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);

      Toast.show({
        type: "success",
        text1: "Welcome back! 👋",
        text2: "You've successfully logged in.",
      });

      router.replace("/(tabs)");
    } catch (error: any) {
      let message = "Something went wrong. Please try again.";
      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password"
      ) {
        message = "Incorrect email or password.";
      } else if (error.code === "auth/user-not-found") {
        message = "No account found with this email.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      }
      Alert.alert("Login Failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-sepia-50"
      >
        <Animated.View
          entering={FadeIn.duration(300)}
          className="flex-1 px-6 justify-center"
        >
          <AuthHeader />

          <View className="gap-4">
            {/* Email */}
            <View className="relative justify-center">
              <View className="absolute left-4 z-10">
                <Mail size={20} color="#a07855" />
              </View>
              <TextInput
                placeholder="Email Address"
                placeholderTextColor="#a07855"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-sepia-100 border border-sepia-300 text-brown-900"
              />
            </View>

            {/* Password */}
            <View className="relative justify-center">
              {/* Lock Icon */}
              <View className="absolute left-4 z-10">
                <Lock size={20} color="#a07855" />
              </View>

              <TextInput
                placeholder="Password"
                placeholderTextColor="#a07855"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="password"
                autoComplete="password"
                className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-sepia-100 border border-sepia-300 text-brown-900"
              />

              {/* Eye Icon */}
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 z-10"
                hitSlop={10}
              >
                {showPassword ? (
                  <EyeOff size={20} color="#a07855" />
                ) : (
                  <Eye size={20} color="#a07855" />
                )}
              </Pressable>
            </View>

            <View className="items-end">
              <Pressable onPress={() => router.push("/(auth)/forgot-password")}>
                <Text className="text-sm font-medium text-amber-warm">
                  Forgot password?
                </Text>
              </Pressable>
            </View>

            <AnimatedPressable
              onPress={handleSubmit}
              onPressIn={() => (scale.value = withSpring(0.98))}
              onPressOut={() => (scale.value = withSpring(1))}
              style={buttonStyle}
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-amber-warm rounded-xl shadow-amber items-center"
            >
              <Text className="text-white font-medium">
                {loading ? "Signing In..." : "Sign In"}
              </Text>
            </AnimatedPressable>
          </View>

          <SocialButtons />

          <View className="pt-6 items-center">
            <Text className="text-base text-brown-600">
              Don't have an account?{" "}
              <Text
                className="font-medium text-amber-warm"
                onPress={() => router.push("/(auth)/signup")}
              >
                Sign Up
              </Text>
            </Text>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>

      <LoadingOverlay visible={loading} />
    </View>
  );
}
