import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { Mail, ArrowLeft } from "lucide-react-native";
import { router } from "expo-router";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/config/firebase";
import { AuthHeader } from "@/components/auth/AuthHeader";
import Toast from "react-native-toast-message";
import { LoadingOverlay } from "@/components/LoadingOverlay";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const scale = useSharedValue(1);
  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleReset = async () => {
    if (!email) {
      Toast.show({ type: "error", text1: "Please enter your email" });
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setEmailSent(true);
      Toast.show({
        type: "success",
        text1: "Reset link sent! 📧",
        text2: "Check your inbox to reset your password.",
      });
    } catch (error: any) {
      let message = "Something went wrong. Please try again.";
      if (error.code === "auth/user-not-found") {
        message = "No account found with this email.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      }
      Toast.show({ type: "error", text1: "Reset Failed", text2: message });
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
          <Pressable
            onPress={() => router.back()}
            className="absolute top-4 left-4 p-2 rounded-full active:bg-sepia-100 z-10"
          >
            <ArrowLeft size={22} color="#3d2b1f" />
          </Pressable>

          <AuthHeader />

          {emailSent ? (
            <View className="items-center px-4">
              <Text className="text-5xl mb-4">📧</Text>
              <Text className="font-serif text-lg font-semibold text-brown-900 text-center mb-2">
                Check your email
              </Text>
              <Text className="text-sm text-brown-700 text-center mb-6">
                We've sent a password reset link to{" "}
                <Text className="font-medium">{email}</Text>
              </Text>
              <Pressable
                onPress={() => router.replace("/(auth)/login")}
                className="w-full py-3.5 bg-amber-warm rounded-xl items-center"
              >
                <Text className="text-white font-medium">Back to Sign In</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Text className="text-sm text-brown-700 text-center mb-6 px-4">
                Enter your email address and we'll send you a link to reset your
                password.
              </Text>

              <View className="relative justify-center mb-4">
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
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-sepia-100 border border-sepia-300 text-brown-900"
                />
              </View>

              <AnimatedPressable
                onPress={handleReset}
                onPressIn={() => (scale.value = withSpring(0.98))}
                onPressOut={() => (scale.value = withSpring(1))}
                style={buttonStyle}
                disabled={loading}
                className="w-full py-3.5 bg-amber-warm rounded-xl shadow-amber items-center"
              >
                <Text className="text-white font-medium">Send Reset Link</Text>
              </AnimatedPressable>
            </>
          )}
        </Animated.View>
      </KeyboardAvoidingView>

      <LoadingOverlay visible={loading} />
    </View>
  );
}