import { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, Modal, ScrollView, ActivityIndicator } from "react-native";
import { X, Search } from "lucide-react-native";
import { router } from "expo-router";
import { fetchAllStories } from "@/data/stories";
import { StoryData } from "./StoryCard";
import { StoryListItem } from "./StoryListItem";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

interface SearchModalProps {
  visible: boolean;
  onClose: () => void;
}

export function SearchModal({ visible, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [allStories, setAllStories] = useState<StoryData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && allStories.length === 0) {
      setLoading(true);
      // Large limit so the in-modal search covers the whole catalog, not
      // just the first page. Fine for this app's scale — a dedicated
      // backend /search endpoint would be the right move if this grows
      // past a few hundred stories.
      fetchAllStories(undefined, 1, 500)
        .then((res) => setAllStories(res.stories))
        .catch((err) => console.log("Search data error:", err))
        .finally(() => setLoading(false));
    }
  }, [visible]);

  const results = query
    ? allStories.filter(
        (s) =>
          s.title.toLowerCase().includes(query.toLowerCase()) ||
          s.author.toLowerCase().includes(query.toLowerCase()) ||
          s.genre.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <SafeAreaView className="flex-1 bg-sepia-50" edges={["top"]}>
        <Animated.View entering={FadeIn.duration(200)} className="flex-1">
          {/* Header */}
          <View className="flex-row items-center gap-3 px-4 py-3">
            <View className="flex-1 relative justify-center">
              <View className="absolute left-4 z-10">
                <Search size={18} color="#a07855" />
              </View>
              <TextInput
                autoFocus
                placeholder="Search stories, authors, genres..."
                placeholderTextColor="#a07855"
                value={query}
                onChangeText={setQuery}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-sepia-100 border border-sepia-300 text-brown-900"
              />
            </View>
            <Pressable onPress={handleClose} className="p-2 rounded-full active:bg-sepia-200">
              <X size={22} color="#3d2b1f" />
            </Pressable>
          </View>

          {/* Results */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
            keyboardShouldPersistTaps="handled"
          >
            {loading ? (
              <View className="items-center py-12">
                <ActivityIndicator size="large" color="#c17f3a" />
              </View>
            ) : query.length === 0 ? (
              <View className="items-center py-12">
                <Text className="text-2xl mb-2">📚</Text>
                <Text className="text-sm text-brown-700 text-center">
                  Start typing to search stories
                </Text>
              </View>
            ) : results.length === 0 ? (
              <View className="items-center py-12">
                <Text className="text-2xl mb-2">🔍</Text>
                <Text className="font-serif text-lg font-medium text-brown-900">
                  No results found
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {results.map((story, index) => (
                  <StoryListItem
                    key={story.id}
                    story={story}
                    index={index}
                    onPress={handleClose}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
}