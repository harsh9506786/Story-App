import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { BlurView } from "expo-blur";
import { ArrowLeft, Lock, Eye, EyeOff } from "lucide-react-native";
import { router } from "expo-router";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";
import { auth } from "@/config/firebase";
import ScreenWrapper from "@/components/screen-wrapper";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import Toast from "react-native-toast-message";

function PasswordField({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <View className="mb-4">
      <Text className="text-xs font-semibold uppercase tracking-wide mb-2 text-brown-500">
        {label}
      </Text>
      <View className="relative justify-center">
        <View className="absolute left-4 z-10">
          <Lock size={18} color="#a07855" />
        </View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#c4a988"
          secureTextEntry={!visible}
          autoCapitalize="none"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-sepia-100 text-brown-900"
          style={{
            borderWidth: 1.5,
            borderColor: focused ? "#c17f3a" : "#e8d5b7",
          }}
        />
        <Pressable
          onPress={() => setVisible((v) => !v)}
          className="absolute right-3 p-1"
        >
          {visible ? (
            <EyeOff size={18} color="#a07855" />
          ) : (
            <Eye size={18} color="#a07855" />
          )}
        </Pressable>
      </View>
    </View>
  );
}

function ChangePasswordContent() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Toast.show({ type: "error", text1: "Please fill all fields" });
      return;
    }
    if (newPassword.length < 6) {
      Toast.show({
        type: "error",
        text1: "Password too short",
        text2: "New password must be at least 6 characters",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      Toast.show({ type: "error", text1: "Passwords don't match" });
      return;
    }

    const user = auth.currentUser;
    if (!user || !user.email) {
      Toast.show({ type: "error", text1: "Something went wrong" });
      return;
    }

    setLoading(true);
    try {
      // Firebase security ke liye current password se re-authenticate
      // karna zaroori hai, tabhi password change hone dega.
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword,
      );
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);

      Toast.show({
        type: "success",
        text1: "Password updated 🔒",
        text2: "Your password has been changed successfully.",
      });
      router.back();
    } catch (error: any) {
      let message = "Something went wrong. Please try again.";
      if (error.code === "auth/wrong-password" || error.code === "auth/invalid-credential") {
        message = "Current password is incorrect.";
      } else if (error.code === "auth/weak-password") {
        message = "New password is too weak.";
      } else if (error.code === "auth/too-many-requests") {
        message = "Too many attempts. Please try again later.";
      }
      Toast.show({ type: "error", text1: "Update Failed", text2: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <BlurView
        intensity={40}
        tint="light"
        className="flex-row items-center px-4 py-4 z-10"
      >
        <Pressable
          onPress={() => router.back()}
          className="p-2 -ml-2 rounded-full active:bg-sepia-200"
        >
          <ArrowLeft size={24} color="#3d2b1f" />
        </Pressable>
        <Text className="font-serif-display text-xl font-bold ml-2 text-brown-900">
          Change Password
        </Text>
      </BlurView>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 40,
          }}
        >
          <Text className="text-sm text-brown-700 mb-6 leading-relaxed">
            Enter your current password, then choose a new one. You'll need to
            sign in again after this on your other devices.
          </Text>

          <PasswordField
            label="Current Password"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Enter current password"
          />
          <PasswordField
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="At least 6 characters"
          />
          <PasswordField
            label="Confirm New Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Re-enter new password"
          />

          <Pressable
            onPress={handleSubmit}
            disabled={loading}
            className="w-full py-4 rounded-2xl items-center mt-2"
            style={{
              backgroundColor: "#c17f3a",
              opacity: loading ? 0.6 : 1,
            }}
          >
            <Text className="font-semibold text-white">Update Password</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <LoadingOverlay visible={loading} />
    </ScreenWrapper>
  );
}

export default function ChangePassword() {
  return (
    <RequireAuth>
      <ChangePasswordContent />
    </RequireAuth>
  );
}