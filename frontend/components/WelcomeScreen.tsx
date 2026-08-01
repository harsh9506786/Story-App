import React from "react";
import { View, Text } from "react-native";
import { BookOpen } from "lucide-react-native";

export default function WelcomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-sepia-50 px-6">
      <View
        className="w-20 h-20 bg-amber-warm rounded-2xl items-center justify-center shadow-amber"
        style={{ elevation: 6 }}
      >
        <BookOpen color="#fdf6e3" size={36} strokeWidth={2} />
      </View>

      <Text className="text-brown-900 font-medium text-4xl mt-4">Shrutika</Text>

      <Text className="text-brown-700 font-medium text-md mt-2 opacity-80">
        Every great story begins here.
      </Text>
    </View>
  );
}
