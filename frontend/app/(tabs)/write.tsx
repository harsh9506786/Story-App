import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { useQueryClient } from "@tanstack/react-query";
import Animated, {
  FadeIn,
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { PenLine, Sparkles } from "lucide-react-native";
import ScreenWrapper from "@/components/screen-wrapper";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { createStory, updateStory, fetchStoryById } from "@/data/stories";
import { useAuth } from "@/context/AuthContext";
import Toast from "react-native-toast-message";
import { router, useLocalSearchParams } from "expo-router";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import * as ImagePicker from "expo-image-picker";
import { uploadImage } from "@/data/upload";
import { Image as ImageIcon, X } from "lucide-react-native";
import { getContentFont } from "@/utils/textHelpers";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import { useSafeAreaInsets } from "react-native-safe-area-context";

const genreOptions = [
  { name: "Romance", emoji: "💕" },
  { name: "Fantasy", emoji: "🔮" },
  { name: "Mystery", emoji: "🔍" },
  { name: "Thriller", emoji: "⚡" },
  { name: "Sci-Fi", emoji: "🚀" },
  { name: "Historical", emoji: "📜" },
  { name: "Contemporary", emoji: "🌆" },
  { name: "Horror", emoji: "👻" },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function PressButton({
  children,
  onPress,
  className,
  disabled,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  className: string;
  disabled?: boolean;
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
      disabled={disabled}
    >
      {children}
    </AnimatedPressable>
  );
}

function WriteContent() {
  const { storyId } = useLocalSearchParams<{ storyId?: string }>();
  const isEditMode = !!storyId;

  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [titleFocused, setTitleFocused] = useState(false);
  const [contentFocused, setContentFocused] = useState(false);
  const [coverImageUri, setCoverImageUri] = useState<string | null>(null);
  const [existingCoverImage, setExistingCoverImage] = useState<string | null>(
    null,
  );
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const tabBarHeight = 64 + insets.bottom;
  const [publishing, setPublishing] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(isEditMode);

  useEffect(() => {
    async function loadExisting() {
      if (!storyId) return;
      try {
        const data = await fetchStoryById(storyId);
        setTitle(data.title);
        setContent(data.content);
        setSelectedGenre(data.genre);
        setExistingCoverImage(data.coverImage || null);
      } catch (error) {
        console.log("Load story error:", error);
        Toast.show({ type: "error", text1: "Failed to load story" });
      } finally {
        setLoadingExisting(false);
      }
    }
    loadExisting();
  }, [storyId]);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setSelectedGenre(null);
    setCoverImageUri(null);
    setExistingCoverImage(null);
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Toast.show({
        type: "error",
        text1: "Permission needed to access photos",
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [2, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setCoverImageUri(result.assets[0].uri);
    }
  };

  const handleSave = async (publish: boolean) => {
    if (!title || !content || !selectedGenre) {
      Toast.show({ type: "error", text1: "Please fill all fields" });
      return;
    }
    if (!user) return;

    setPublishing(true);
    try {
      let coverImageUrl = existingCoverImage || undefined;

      if (coverImageUri) {
        coverImageUrl = await uploadImage(coverImageUri);
      }

      if (isEditMode && storyId) {
        await updateStory(storyId, user.uid, {
          title,
          content,
          genre: selectedGenre,
          coverImage: coverImageUrl,
          isPublished: publish,
        });
        Toast.show({
          type: "success",
          text1: publish ? "Story updated & published! 🎉" : "Draft updated",
        });
      } else {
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
          isPublished: publish,
          coverImage: coverImageUrl,
        });
        Toast.show({
          type: "success",
          text1: publish ? "Story published! 🎉" : "Draft saved",
        });
      }

      queryClient.invalidateQueries({ queryKey: ["trendingStories"] });
      queryClient.invalidateQueries({ queryKey: ["newArrivals"] });
      queryClient.invalidateQueries({ queryKey: ["myStories", user.uid] });
      resetForm();
      router.push("/(tabs)/library");
    } catch (error) {
      console.log("Save error:", error);
      Toast.show({ type: "error", text1: "Failed to save" });
    } finally {
      setPublishing(false);
    }
  };

  if (loadingExisting) {
    return (
      <ScreenWrapper>
        <View className="flex-1 items-center justify-center">
          <LoadingOverlay visible={true} />
        </View>
      </ScreenWrapper>
    );
  }

  const displayCoverImage = coverImageUri || existingCoverImage;
  const wordCount =
    content.trim().length > 0 ? content.trim().split(/\s+/).length : 0;

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <Animated.View entering={FadeIn} className="flex-1">
          <KeyboardAwareScrollView
            style={{ flex: 1 }}
            enableOnAndroid
            extraScrollHeight={100}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              flexGrow: 1,
              // Tab bar height + breathing room — not a fixed guess, so
              // this stays correct across devices/notches instead of
              // hoping "120" happens to clear the tab bar everywhere.
              paddingBottom: tabBarHeight + 40,
            }}
          >
            {/* Hero Header */}
            <LinearGradient
              colors={["#c17f3a", "#7a5c44"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                paddingHorizontal: 20,
                paddingTop: 24,
                paddingBottom: 32,
                borderBottomLeftRadius: 28,
                borderBottomRightRadius: 28,
              }}
            >
              <View className="flex-row items-center gap-2 mb-2">
                <Sparkles size={18} color="#f0c882" />
                <Text className="text-[13px] font-medium text-amber-light">
                  {isEditMode ? "Editing" : "New Story"}
                </Text>
              </View>
              <Text className="font-serif-display text-3xl font-bold text-white leading-tight">
                {isEditMode ? "Refine your story" : "Craft something magical"}
              </Text>
              <Text className="text-sm text-white/80 mt-1.5">
                {isEditMode
                  ? "Every edit brings it closer to perfect"
                  : "Every great story begins with a single word"}
              </Text>
            </LinearGradient>

            <View className="px-5 -mt-5">
              {/* Cover Image Card */}
              <Animated.View
                entering={FadeInDown.delay(50).duration(300)}
                className="mb-5"
              >
                <View
                  className="rounded-2xl bg-sepia-50 p-1.5"
                  style={{
                    shadowColor: "#3d2b1f",
                    shadowOffset: { width: 0, height: 6 },
                    shadowOpacity: 0.12,
                    shadowRadius: 16,
                    elevation: 5,
                  }}
                >
                  {displayCoverImage ? (
                    <View className="relative">
                      <Image
                        source={{ uri: displayCoverImage }}
                        style={{ width: "100%", height: 190, borderRadius: 16 }}
                        contentFit="cover"
                        transition={200}
                      />
                      <View
                        style={{
                          position: "absolute",
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: 60,
                          borderBottomLeftRadius: 16,
                          borderBottomRightRadius: 16,
                          backgroundColor: "rgba(0,0,0,0.35)",
                        }}
                      />
                      <Pressable
                        onPress={() => {
                          setCoverImageUri(null);
                          setExistingCoverImage(null);
                        }}
                        className="absolute top-3 right-3 bg-black/60 rounded-full p-1.5"
                      >
                        <X size={16} color="white" />
                      </Pressable>
                      <Pressable
                        onPress={pickImage}
                        className="absolute bottom-3 left-3 flex-row items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-full"
                      >
                        <ImageIcon size={13} color="#7a5c44" />
                        <Text className="text-xs font-medium text-brown-800">
                          Change cover
                        </Text>
                      </Pressable>
                    </View>
                  ) : (
                    <Pressable
                      onPress={pickImage}
                      className="w-full h-36 rounded-2xl bg-sepia-100 border-2 border-dashed border-sepia-300 items-center justify-center"
                    >
                      <View className="w-12 h-12 rounded-full bg-amber-warm/15 items-center justify-center mb-2">
                        <ImageIcon size={22} color="#c17f3a" />
                      </View>
                      <Text className="text-sm font-medium text-brown-700">
                        Add a cover image
                      </Text>
                      <Text className="text-xs text-brown-500 mt-0.5">
                        Optional, but stories with covers get more reads
                      </Text>
                    </Pressable>
                  )}
                </View>
              </Animated.View>

              {/* Story Title */}
              <Animated.View
                entering={FadeInDown.delay(100).duration(300)}
                className="mb-5"
              >
                <Text className="text-xs font-semibold uppercase tracking-wide mb-2 text-brown-500">
                  Title
                </Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Give your story a name..."
                  placeholderTextColor="#c4a988"
                  onFocus={() => setTitleFocused(true)}
                  onBlur={() => setTitleFocused(false)}
                  className={`w-full px-4 py-4 rounded-2xl bg-sepia-50 ${getContentFont(title, true)} text-xl text-brown-900`}
                  style={{
                    borderWidth: 1.5,
                    borderColor: titleFocused ? "#c17f3a" : "#e8d5b7",
                    shadowColor: titleFocused ? "#c17f3a" : "transparent",
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: titleFocused ? 0.15 : 0,
                    shadowRadius: 8,
                    elevation: titleFocused ? 2 : 0,
                  }}
                />
              </Animated.View>

              {/* Select Genre */}
              <Animated.View
                entering={FadeInDown.delay(150).duration(300)}
                className="mb-5"
              >
                <Text className="text-xs font-semibold uppercase tracking-wide mb-2 text-brown-500">
                  Genre
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {genreOptions.map((genre) => {
                    const isSelected = selectedGenre === genre.name;
                    return (
                      <Pressable
                        key={genre.name}
                        onPress={() =>
                          setSelectedGenre(isSelected ? null : genre.name)
                        }
                        className="flex-row items-center gap-1.5 px-3.5 py-2 rounded-full"
                        style={{
                          backgroundColor: isSelected ? "#c17f3a" : "#fef9f0",
                          borderWidth: 1.5,
                          borderColor: isSelected ? "#c17f3a" : "#e8d5b7",
                        }}
                      >
                        <Text className="text-sm">{genre.emoji}</Text>
                        <Text
                          className="text-sm font-medium"
                          style={{ color: isSelected ? "#fff" : "#7a5c44" }}
                        >
                          {genre.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </Animated.View>

              {/* Your Story */}
              <Animated.View
                entering={FadeInDown.delay(200).duration(300)}
                className="mb-5"
                style={{ minHeight: 260 }}
              >
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-xs font-semibold uppercase tracking-wide text-brown-500">
                    Your Story
                  </Text>
                  <View className="flex-row items-center gap-1">
                    <PenLine size={12} color="#a07855" />
                    <Text className="text-xs text-brown-500">
                      {wordCount} {wordCount === 1 ? "word" : "words"}
                    </Text>
                  </View>
                </View>
                <TextInput
                  value={content}
                  onChangeText={setContent}
                  placeholder="Once upon a time..."
                  placeholderTextColor="#c4a988"
                  onFocus={() => setContentFocused(true)}
                  onBlur={() => setContentFocused(false)}
                  multiline
                  textAlignVertical="top"
                  className={`w-full px-4 py-4 rounded-2xl bg-sepia-50 ${getContentFont(content)} text-brown-900 leading-relaxed`}
                  style={{
                    minHeight: 240,
                    fontSize: 16,
                    borderWidth: 1.5,
                    borderColor: contentFocused ? "#c17f3a" : "#e8d5b7",
                    shadowColor: contentFocused ? "#c17f3a" : "transparent",
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: contentFocused ? 0.15 : 0,
                    shadowRadius: 8,
                    elevation: contentFocused ? 2 : 0,
                  }}
                />
              </Animated.View>

              {/* Action Buttons */}
              <Animated.View
                entering={FadeInDown.delay(250).duration(300)}
                className="flex-row gap-3 mt-1"
              >
                <PressButton
                  onPress={() => handleSave(false)}
                  disabled={publishing}
                  className="flex-1 py-4 px-4 rounded-2xl bg-sepia-200 items-center"
                >
                  <Text className="text-center font-semibold text-brown-700">
                    Save Draft
                  </Text>
                </PressButton>

                <PressButton
                  onPress={() => handleSave(true)}
                  disabled={publishing}
                  className="flex-[1.4] rounded-2xl overflow-hidden"
                >
                  <LinearGradient
                    colors={["#d4923f", "#c17f3a"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      paddingVertical: 16,
                      alignItems: "center",
                      shadowColor: "#c17f3a",
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.3,
                      shadowRadius: 10,
                    }}
                  >
                    <Text className="text-center font-semibold text-white">
                      {isEditMode ? "Update & Publish" : "Publish Story"}
                    </Text>
                  </LinearGradient>
                </PressButton>
              </Animated.View>
            </View>
          </KeyboardAwareScrollView>
        </Animated.View>
      </KeyboardAvoidingView>

      <LoadingOverlay visible={publishing} />
    </ScreenWrapper>
  );
}

export default function Write() {
  return (
    <RequireAuth>
      <WriteContent />
    </RequireAuth>
  );
}
