import { View, Text } from "react-native";
import { BookOpen } from "lucide-react-native";

export function AuthHeader() {
  return (
    <View className="items-center justify-center mt-8 mb-12">
      <View
        className="w-16 h-16 bg-amber-warm rounded-2xl items-center justify-center mb-4"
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
      <Text className="font-serif-display text-3xl font-bold text-brown-900">
        StoryMirror
      </Text>
      <Text className="text-sm mt-2 text-brown-600">
        Every great story begins here.
      </Text>
    </View>
  );
}