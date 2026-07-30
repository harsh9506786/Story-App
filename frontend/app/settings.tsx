import { useState } from "react";
import { View, Text, Pressable, ScrollView, Modal } from "react-native";
import { Trash2 } from "lucide-react-native";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { BlurView } from "expo-blur";
import { ArrowLeft, ChevronRight, Check } from "lucide-react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ScreenWrapper from "@/components/screen-wrapper";
import { useAuth } from "@/context/AuthContext";
import { useFontSize, FontSizeOption } from "@/context/FontSizeContext";
import { signOut, deleteUser } from "firebase/auth";
import { auth } from "@/config/firebase";
import Toast from "react-native-toast-message";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="mb-6">
      <Text className="text-lg font-medium mb-2 px-4 text-brown-600">
        {title}
      </Text>
      <View className="rounded-2xl overflow-hidden bg-sepia-100">
        {children}
      </View>
    </View>
  );
}

function Item({
  label,
  value,
  onPress,
  isLast,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  isLast?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-between p-4 active:bg-sepia-200/50"
      style={
        !isLast
          ? { borderBottomWidth: 1, borderBottomColor: "#f5e6c8" }
          : undefined
      }
    >
      <Text className="text-sm font-medium text-brown-900">{label}</Text>
      <View className="flex-row items-center gap-2">
        {value && <Text className="text-sm text-brown-500">{value}</Text>}
        <ChevronRight size={16} color="#d4b896" />
      </View>
    </Pressable>
  );
}

const fontOptions: { value: FontSizeOption; label: string; preview: number }[] =
  [
    { value: "small", label: "Small", preview: 13 },
    { value: "medium", label: "Medium", preview: 16 },
    { value: "large", label: "Large", preview: 19 },
  ];

export default function Settings() {
  const { user } = useAuth();
  const isLoggedIn = !!user;
  const insets = useSafeAreaInsets();
  const { fontSize, label, setFontSize } = useFontSize();
  const [fontModalVisible, setFontModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Toast.show({
        type: "success",
        text1: "Logged out",
        text2: "See you again soon!",
      });
      router.replace("/(tabs)");
    } catch (error) {
      console.log("Logout error:", error);
      Toast.show({ type: "error", text1: "Failed to log out" });
    }
  };
  const handleDeleteAccount = async () => {
    setDeleteModalVisible(false);
    try {
      if (!auth.currentUser) return;
      await deleteUser(auth.currentUser);
      Toast.show({ type: "success", text1: "Account deleted" });
      router.replace("/(tabs)");
    } catch (error: any) {
      console.log("Delete account error:", error);
      if (error.code === "auth/requires-recent-login") {
        Toast.show({
          type: "error",
          text1: "Please log in again",
          text2:
            "For security, log out and log back in before deleting your account.",
        });
      } else {
        Toast.show({ type: "error", text1: "Failed to delete account" });
      }
    }
  };

  return (
    <ScreenWrapper>
      {/* Header */}
      <BlurView
        intensity={40}
        tint="light"
        className="flex-row items-center px-4 py-4 z-10"
      >
        <Pressable
          onPress={() => router.push("/(tabs)/profile")}
          className="p-2 -ml-2 rounded-full active:bg-sepia-200"
        >
          <ArrowLeft size={24} color="#3d2b1f" />
        </Pressable>
        <Text className="font-serif-display text-xl font-bold ml-2 text-brown-900">
          Settings
        </Text>
      </BlurView>

      {/* Scrollable content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: 24,
        }}
      >
        <Section title="Account">
          {isLoggedIn ? (
            <>
              <Item
                label="Edit Profile"
                onPress={() => router.push("/edit-profile")}
              />
              <Item
                label="Font Size"
                value={label}
                onPress={() => setFontModalVisible(true)}
              />
              <Item
                label="Change Password"
                onPress={() => router.push("/change-password")}
                isLast
              />
            </>
          ) : (
            <Item
              label="Log In"
              onPress={() => router.push("/(auth)/login" as any)}
              isLast
            />
          )}
        </Section>

        <Section title="About">
          <Item label="Version" value="2.4.0" onPress={() => {}} />
          <Item label="Terms of Service" onPress={() => {}} />
          <Item label="Privacy Policy" onPress={() => {}} isLast />
        </Section>
      </ScrollView>

      {/* Fixed footer — Logout / Delete Account, hamesha bottom pe */}
      {isLoggedIn && (
        <View
          className="px-4 py-6 gap-3"
          style={{
            paddingTop: 12,
            paddingBottom: insets.bottom + 16,
            borderTopWidth: 1,
            borderTopColor: "#f0dfc0",
          }}
        >
          <Pressable
            onPress={handleLogout}
            className="w-full rounded-2xl items-center bg-sepia-100 active:bg-red-50"
          >
            <Text className="font-medium py-2 text-red-600">Log Out</Text>
          </Pressable>

          <Pressable
            onPress={() => setDeleteModalVisible(true)}
            className="w-full items-center"
          >
            <Text className="font-medium text-md text-red-600">
              Delete Account
            </Text>
          </Pressable>
        </View>
      )}

      {/* Font Size Picker */}
      <Modal
        visible={fontModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFontModalVisible(false)}
      >
        <Pressable
          onPress={() => setFontModalVisible(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(61,43,31,0.45)",
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 32,
          }}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="w-full rounded-2xl p-5 bg-sepia-50"
            style={{
              shadowColor: "#3d2b1f",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.25,
              shadowRadius: 20,
              elevation: 10,
            }}
          >
            <Text className="font-serif text-lg font-semibold text-brown-900 mb-1">
              Font Size
            </Text>
            <Text className="text-sm text-brown-600 mb-4">
              Choose a comfortable reading size
            </Text>

            <View className="gap-2">
              {fontOptions.map((option) => {
                const isSelected = fontSize === option.value;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => {
                      setFontSize(option.value);
                      setFontModalVisible(false);
                    }}
                    className="flex-row items-center justify-between px-4 py-3.5 rounded-xl"
                    style={{
                      backgroundColor: isSelected ? "#f5e6c8" : "transparent",
                      borderWidth: 1.5,
                      borderColor: isSelected ? "#c17f3a" : "#e8d5b7",
                    }}
                  >
                    <Text
                      style={{ fontSize: option.preview, color: "#3d2b1f" }}
                      className="font-medium"
                    >
                      {option.label}
                    </Text>
                    {isSelected && <Check size={18} color="#c17f3a" />}
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <ConfirmModal
        visible={deleteModalVisible}
        title="Delete Account"
        message="This will permanently delete your account and all your data. This action cannot be undone."
        icon={Trash2}
        confirmText="Delete"
        cancelText="Cancel"
        destructive
        onConfirm={handleDeleteAccount}
        onCancel={() => setDeleteModalVisible(false)}
      />
    </ScreenWrapper>
  );
}
