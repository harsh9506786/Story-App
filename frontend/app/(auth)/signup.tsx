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
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react-native";
import { router } from "expo-router";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/config/firebase";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { SocialButtons } from "@/components/auth/SocialButtons";
import Toast from "react-native-toast-message";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/config/firebase";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { AlertModal } from "@/components/ui/AlertModal";
import { useQueryClient } from "@tanstack/react-query";
import { fetchTrendingStories, fetchAllStories } from "@/data/stories";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [alertInfo, setAlertInfo] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const scale = useSharedValue(1);
  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const queryClient = useQueryClient();

  const handleSubmit = async () => {
    if (!name || !email || !password) {
      setAlertInfo({
        title: "Missing Info",
        message: "Please fill all fields.",
      });
      return;
    }
    if (password.length < 6) {
      setAlertInfo({
        title: "Weak Password",
        message: "Password must be at least 6 characters.",
      });
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      await updateProfile(userCredential.user, { displayName: name });
      await setDoc(doc(db, "users", userCredential.user.uid), {
        bio: "📚 New here | Excited to explore great stories!",
        createdAt: serverTimestamp(),
      });

      // Home ka data pehle se prefetch kar lo (Splash screen jaisa hi
      // pattern) — taaki jab tak "Account created" toast dikhe aur
      // navigation ho, Home turant ready mile, koi cold-start lag na ho
      queryClient.prefetchQuery({
        queryKey: ["trendingStories"],
        queryFn: () => fetchTrendingStories(1, 10),
      });
      queryClient.prefetchQuery({
        queryKey: ["newArrivals"],
        queryFn: () => fetchAllStories(undefined, 1, 5),
      });

      Toast.show({
        type: "success",
        text1: "Account created 🎉",
        text2: `Welcome to Shrutika, ${name}!`,
      });

      router.replace("/(tabs)");
      // setLoading(false) yahan jaan-bujh kar NAHI hai — success case me
      // overlay tab tak dikhta rahega jab tak navigation se ye screen
      // khud unmount na ho jaye. Isse neeche chhupa hua form ek flash ke
      // liye kabhi visible nahi hota beech transition me.
    } catch (error: any) {
      let message = "Something went wrong. Please try again.";
      if (error.code === "auth/email-already-in-use") {
        message = "This email is already registered.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      }
      setAlertInfo({ title: "Signup Failed", message });
      setLoading(false); // sirf error case me hi loader hataana hai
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
            {/* Full Name */}
            <View className="relative justify-center">
              <View className="absolute left-4 z-10">
                <User size={20} color="#a07855" />
              </View>
              <TextInput
                placeholder="Full Name"
                placeholderTextColor="#a07855"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                autoCorrect={false}
                textContentType="name"
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-sepia-100 border border-sepia-300 text-brown-900"
              />
            </View>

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
                autoComplete="password-new"
                textContentType="newPassword"
                className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-sepia-100 border border-sepia-300 text-brown-900"
              />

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

            <AnimatedPressable
              onPress={handleSubmit}
              onPressIn={() => (scale.value = withSpring(0.98))}
              onPressOut={() => (scale.value = withSpring(1))}
              style={buttonStyle}
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-amber-warm rounded-xl shadow-amber items-center"
            >
              <Text className="text-white font-medium">
                {loading ? "Creating Account..." : "Create Account"}
              </Text>
            </AnimatedPressable>
          </View>

          <SocialButtons />

          <View className="pt-6 items-center">
            <Text className="text-base text-brown-600">
              Already have an account?{" "}
              <Text
                className="font-medium text-amber-warm"
                onPress={() => router.back()}
              >
                Sign In
              </Text>
            </Text>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>

      <LoadingOverlay visible={loading} />

      <AlertModal
        visible={!!alertInfo}
        title={alertInfo?.title ?? ""}
        message={alertInfo?.message ?? ""}
        onDismiss={() => setAlertInfo(null)}
      />
    </View>
  );
}