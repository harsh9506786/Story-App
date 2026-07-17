import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import ScreenWrapper from "@/components/screen-wrapper";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { createStory } from "@/data/stories";
import { useAuth } from "@/context/AuthContext";
import Toast from "react-native-toast-message";
import { router } from "expo-router";
import { LoadingOverlay } from "@/components/LoadingOverlay";

const genreOptions = [
  "Romance",
  "Fantasy",
  "Mystery",
  "Thriller",
  "Sci-Fi",
  "Historical",
  "Contemporary",
  "Horror",
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function PressButton({
  children,
  onPress,
  className,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  className: string;
}) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => (scale.value = withSpring(0.97))}
      onPressOut={() => (scale.value = withSpring(1))}
      style={style}
      className={className}
    >
      {children}
    </AnimatedPressable>
  );
}

export default function Write() {
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [titleFocused, setTitleFocused] = useState(false);
  const [contentFocused, setContentFocused] = useState(false);
  const { user } = useAuth();
  const [publishing, setPublishing] = useState(false);

  const handlePublish = async () => {
    if (!title || !content || !selectedGenre) {
      Toast.show({ type: "error", text1: "Please fill all fields" });
      return;
    }
    if (!user) return;

    setPublishing(true);
    try {
      const initials = (user.displayName || "U")
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

      await createStory({
        title,
        content,
        genre: selectedGenre,
        authorId: user.uid,
        authorName: user.displayName || "Anonymous",
        authorInitials: initials,
        isPublished: true,
      });

      Toast.show({ type: "success", text1: "Story published! 🎉" });
      setTitle("");
      setContent("");
      setSelectedGenre(null);
      router.push("/(tabs)");
    } catch (error) {
      console.log("Publish error:", error);
      Toast.show({ type: "error", text1: "Failed to publish" });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <RequireAuth>
      <ScreenWrapper>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <Animated.View entering={FadeIn} className="flex-1">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                flexGrow: 1,
                paddingHorizontal: 16,
                paddingVertical: 16,
                paddingBottom: 24,
              }}
              keyboardShouldPersistTaps="handled"
            >
              <Text className="font-serif-display text-2xl font-bold mb-2 text-brown-900">
                Start Your Story
              </Text>
              <Text className="text-sm mb-6 text-brown-700">
                Every great story begins with a single word...
              </Text>

              {/* Story Title */}
              <View className="mb-4">
                <Text className="text-sm font-medium mb-1.5 text-brown-700">
                  Story Title
                </Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Enter your story title..."
                  placeholderTextColor="#a07855"
                  onFocus={() => setTitleFocused(true)}
                  onBlur={() => setTitleFocused(false)}
                  className="w-full px-4 py-3 rounded-xl bg-sepia-100 font-serif text-lg text-brown-900"
                  style={{
                    borderWidth: 1,
                    borderColor: titleFocused ? "#c17f3a" : "#e8d5b7",
                  }}
                />
              </View>

              {/* Select Genre */}
              <View className="mb-4">
                <Text className="text-sm font-medium mb-2 text-brown-700">
                  Select Genre
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {genreOptions.map((genre) => {
                    const isSelected = selectedGenre === genre;
                    return (
                      <Pressable
                        key={genre}
                        onPress={() =>
                          setSelectedGenre(isSelected ? null : genre)
                        }
                        className="px-3 py-1.5 rounded-full"
                        style={{
                          backgroundColor: isSelected ? "#c17f3a" : "#fef9f0",
                          borderWidth: 1,
                          borderColor: isSelected ? "#c17f3a" : "#e8d5b7",
                        }}
                      >
                        <Text
                          className="text-sm font-medium"
                          style={{ color: isSelected ? "#fff" : "#7a5c44" }}
                        >
                          {genre}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Your Story */}
              <View className="mb-4" style={{ minHeight: 220 }}>
                <Text className="text-sm font-medium mb-1.5 text-brown-700">
                  Your Story
                </Text>
                <TextInput
                  value={content}
                  onChangeText={setContent}
                  placeholder="Once upon a time..."
                  placeholderTextColor="#a07855"
                  onFocus={() => setContentFocused(true)}
                  onBlur={() => setContentFocused(false)}
                  multiline
                  textAlignVertical="top"
                  className="w-full px-4 py-3 rounded-xl bg-sepia-100 text-brown-900 leading-relaxed"
                  style={{
                    minHeight: 200,
                    borderWidth: 1,
                    borderColor: contentFocused ? "#c17f3a" : "#e8d5b7",
                  }}
                />
              </View>

              {/* Action Buttons */}
              <View className="flex-row gap-3 mt-2">
                <PressButton
                  onPress={() => console.log("save draft")}
                  className="flex-1 py-3 px-4 rounded-xl bg-sepia-200"
                >
                  <Text className="text-center font-medium text-brown-700">
                    Save Draft
                  </Text>
                </PressButton>

                <PressButton
                  onPress={handlePublish}
                  className="flex-1 py-3 px-4 rounded-xl bg-amber-warm shadow-amber"
                >
                  <Text className="text-center font-medium text-white">
                    Publish
                  </Text>
                </PressButton>
              </View>
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </ScreenWrapper>
      <LoadingOverlay visible={publishing} />
    </RequireAuth>
  );
}
