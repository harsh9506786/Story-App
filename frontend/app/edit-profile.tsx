import { useState } from "react";
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";
import Toast from "react-native-toast-message";
import { BlurView } from "expo-blur";
import ScreenWrapper from "@/components/screen-wrapper";

export default function EditProfile() {
  const { user, profile } = useAuth();
  const [bio, setBio] = useState(profile?.bio || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await setDoc(doc(db, "users", user.uid), { bio }, { merge: true });
      Toast.show({ type: "success", text1: "Profile updated" });
      router.back();
    } catch (error) {
      console.log("Update error:", error);
      Toast.show({ type: "error", text1: "Failed to update profile" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1">
        <BlurView intensity={40} tint="light" className="flex-row items-center px-4 py-4 z-10">
          <Pressable onPress={() => router.back()} className="p-2 -ml-2 rounded-full active:bg-sepia-200">
            <ArrowLeft size={24} color="#3d2b1f" />
          </Pressable>
          <Text className="font-serif-display text-xl font-bold ml-2 text-brown-900">
            Edit Profile
          </Text>
        </BlurView>

        <View className="px-4 py-4">
          <Text className="text-sm font-medium mb-2 text-brown-700">Bio</Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Tell others about yourself..."
            placeholderTextColor="#a07855"
            multiline
            textAlignVertical="top"
            maxLength={150}
            className="w-full px-4 py-3 rounded-xl bg-sepia-100 border border-sepia-300 text-brown-900"
            style={{ minHeight: 100 }}
          />
          <Text className="text-xs text-brown-500 mt-1 text-right">
            {bio.length}/150
          </Text>

          <Pressable
            onPress={handleSave}
            disabled={saving}
            className="w-full py-3.5 mt-6 bg-amber-warm rounded-xl items-center"
          >
            <Text className="text-white font-medium">
              {saving ? "Saving..." : "Save Changes"}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}