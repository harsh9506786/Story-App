import { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { BlurView } from "expo-blur";
import { ArrowLeft, ChevronRight } from "lucide-react-native";
import { router } from "expo-router";
import ScreenWrapper from "@/components/screen-wrapper";
import { Toggle } from "@/components/settings/Toggle";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="mb-6">
      <Text className="text-sm font-medium mb-2 px-4 text-brown-600">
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
  isToggle,
  toggleValue,
  onToggle,
  isLast,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  isToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: () => void;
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

      {isToggle ? (
        <Toggle value={!!toggleValue} onToggle={onToggle} />
      ) : (
        <View className="flex-row items-center gap-2">
          {value && <Text className="text-sm text-brown-500">{value}</Text>}
          <ChevronRight size={16} color="#d4b896" />
        </View>
      )}
    </Pressable>
  );
}

export default function Settings() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [autoBookmark, setAutoBookmark] = useState(true);
  const [readingReminders, setReadingReminders] = useState(false);

  return (
    <ScreenWrapper>
      {/* Header */}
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
          Settings
        </Text>
      </BlurView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 8,
          paddingBottom: 40,
        }}
      >
        <Section title="Account">
          <Item
            label="Edit Profile"
            onPress={() => router.push("/edit-profile")}
          />
          <Item label="Change Password" onPress={() => {}} />
          <Item
            label="Email Notifications"
            value="On"
            onPress={() => {}}
            isLast
          />
        </Section>

        <Section title="Appearance">
          <Item
            label="Dark Mode"
            isToggle
            toggleValue={isDarkMode}
            onToggle={() => setIsDarkMode((v) => !v)}
          />
          <Item label="Font Size" value="Medium" onPress={() => {}} isLast />
        </Section>

        <Section title="Reading">
          <Item
            label="Auto-bookmark"
            isToggle
            toggleValue={autoBookmark}
            onToggle={() => setAutoBookmark((v) => !v)}
          />
          <Item
            label="Reading Reminders"
            isToggle
            toggleValue={readingReminders}
            onToggle={() => setReadingReminders((v) => !v)}
            isLast
          />
        </Section>

        <Section title="About">
          <Item label="Version" value="2.4.0" onPress={() => {}} />
          <Item label="Terms of Service" onPress={() => {}} />
          <Item label="Privacy Policy" onPress={() => {}} isLast />
        </Section>

        <Pressable
          onPress={() => console.log("logout")}
          className="w-full py-4 rounded-2xl mb-4 items-center bg-sepia-100 active:bg-red-50"
        >
          <Text className="font-medium text-red-600">Log Out</Text>
        </Pressable>

        <Pressable className="w-full py-4 items-center">
          <Text className="font-medium text-sm text-red-500/70">
            Delete Account
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenWrapper>
  );
}
