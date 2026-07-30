import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Modal,
  Dimensions,
} from "react-native";
import { router } from "expo-router";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import {
  MoreVertical,
  Pencil,
  Trash2,
  FileText,
  Library as LibraryIcon,
} from "lucide-react-native";
import ScreenWrapper from "@/components/screen-wrapper";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { useAuth } from "@/context/AuthContext";
import { fetchStoriesByAuthor, deleteStory } from "@/data/stories";
import { fetchUserBookmarks } from "@/data/bookmarks";
import { StoryData } from "@/components/home/StoryCard";
import { StoryListItem } from "@/components/home/StoryListItem";
import { StoryListSkeleton } from "@/components/skeletons/StoryCardSkeleton";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import Toast from "react-native-toast-message";

type LibraryTab = "myStories" | "bookmarked";

const tabs: { id: LibraryTab; label: string }[] = [
  { id: "myStories", label: "My Stories" },
  { id: "bookmarked", label: "Bookmarked" },
];

function EmptyState({
  emoji,
  title,
  subtitle,
}: {
  emoji: string;
  title: string;
  subtitle: string;
}) {
  return (
    <Animated.View
      entering={FadeIn.duration(250)}
      className="items-center justify-center py-16"
    >
      <View
        className="w-20 h-20 rounded-full items-center justify-center mb-4"
        style={{ backgroundColor: "#f5e6c8" }}
      >
        <Text className="text-3xl">{emoji}</Text>
      </View>
      <Text className="font-serif text-lg font-medium mb-1 text-brown-900 text-center">
        {title}
      </Text>
      <Text className="text-sm text-brown-600 text-center px-8">
        {subtitle}
      </Text>
    </Animated.View>
  );
}

function MyStoryItem({
  story,
  index,
  onEdit,
  onDelete,
}: {
  story: StoryData;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, right: 0 });
  const buttonRef = useRef<View>(null);

  const openMenu = () => {
    buttonRef.current?.measureInWindow((x, y, width, height) => {
      const screenWidth = Dimensions.get("window").width;
      setMenuPosition({
        top: y + height + 4,
        right: screenWidth - (x + width),
      });
      setMenuOpen(true);
    });
  };

  return (
    <View className="relative">
      <StoryListItem story={story} index={index} />

      {story.isPublished === false && (
        <View className="absolute top-2 left-2 flex-row items-center gap-1 px-2 py-0.5 bg-brown-900/80 rounded-full">
          <FileText size={10} color="#f0c882" />
          <Text className="text-[10px] font-medium text-sepia-50">Draft</Text>
        </View>
      )}

      <Pressable
        ref={buttonRef}
        onPress={openMenu}
        className="absolute top-2 right-2 w-8 h-8 rounded-full items-center justify-center"
        style={{
          backgroundColor: "#c17f3a",
          shadowColor: "#3d2b1f",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
        <MoreVertical size={16} color="#fef9f0" />
      </Pressable>

      {/* Dropdown menu — Modal ke andar hai, isliye kahin bhi tap karne se band ho jaata hai */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable onPress={() => setMenuOpen(false)} style={{ flex: 1 }}>
          <View
            className="absolute bg-sepia-50 rounded-xl overflow-hidden"
            style={{
              top: menuPosition.top,
              right: menuPosition.right,
              shadowColor: "#3d2b1f",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.2,
              shadowRadius: 14,
              elevation: 8,
            }}
          >
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                onEdit();
              }}
              className="flex-row items-center gap-2 px-4 py-3 active:bg-sepia-100"
              style={{ borderBottomWidth: 1, borderBottomColor: "#f5e6c8" }}
            >
              <Pencil size={16} color="#7a5c44" />
              <Text className="text-sm text-brown-900">Edit</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                onDelete();
              }}
              className="flex-row items-center gap-2 px-4 py-3 active:bg-red-50"
            >
              <Trash2 size={16} color="#dc2626" />
              <Text className="text-sm text-red-600">Delete</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function LibraryContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<LibraryTab>("myStories");
  const [deleteTarget, setDeleteTarget] = useState<StoryData | null>(null);
  const queryClient = useQueryClient();

  const { data: myStories = [], isLoading: loadingMyStories } = useQuery({
    queryKey: ["myStories", user?.uid],
    queryFn: () => fetchStoriesByAuthor(user!.uid),
    enabled: !!user,
  });

  const { data: bookmarked = [], isLoading: loadingBookmarks } = useQuery({
    queryKey: ["bookmarks", user?.uid],
    queryFn: () => fetchUserBookmarks(user!.uid),
    enabled: !!user,
  });

  const loading = loadingMyStories || loadingBookmarks;
  const publishedCount = myStories.filter(
    (s) => s.isPublished !== false,
  ).length;
  const draftCount = myStories.filter((s) => s.isPublished === false).length;

  const handleEdit = (storyId: string) => {
    router.push(`/(tabs)/write?storyId=${storyId}` as any);
  };

  const confirmDeleteStory = async () => {
    if (!deleteTarget || !user) return;
    const story = deleteTarget;
    setDeleteTarget(null);
    try {
      await deleteStory(story.id, user.uid);
      queryClient.invalidateQueries({ queryKey: ["myStories", user.uid] });
      queryClient.invalidateQueries({ queryKey: ["trendingStories"] });
      queryClient.invalidateQueries({ queryKey: ["newArrivals"] });
      Toast.show({ type: "success", text1: "Story deleted" });
    } catch (error) {
      console.log("Delete error:", error);
      Toast.show({ type: "error", text1: "Failed to delete" });
    }
  };

  const currentList = activeTab === "myStories" ? myStories : bookmarked;

  return (
    <ScreenWrapper>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 96 }}
      >
        {/* Hero Header */}
        <LinearGradient
          colors={["#c17f3a", "#7a5c44"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingHorizontal: 20,
            paddingTop: 24,
            paddingBottom: 28,
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
          }}
        >
          <View className="flex-row items-center gap-2 mb-2">
            <LibraryIcon size={18} color="#f0c882" />
            <Text className="text-[13px] font-medium text-amber-light">
              Your Collection
            </Text>
          </View>
          <Text className="font-serif-display text-3xl font-bold text-white leading-tight mb-4">
            My Library
          </Text>

          {/* Quick stats */}
          <View className="flex-row gap-3">
            <View className="flex-1 bg-white/15 rounded-2xl px-4 py-3">
              <Text className="text-2xl font-serif font-bold text-white">
                {publishedCount}
              </Text>
              <Text className="text-xs text-white/80 mt-0.5">Published</Text>
            </View>
            <View className="flex-1 bg-white/15 rounded-2xl px-4 py-3">
              <Text className="text-2xl font-serif font-bold text-white">
                {draftCount}
              </Text>
              <Text className="text-xs text-white/80 mt-0.5">Drafts</Text>
            </View>
            <View className="flex-1 bg-white/15 rounded-2xl px-4 py-3">
              <Text className="text-2xl font-serif font-bold text-white">
                {bookmarked.length}
              </Text>
              <Text className="text-xs text-white/80 mt-0.5">Saved</Text>
            </View>
          </View>
        </LinearGradient>

        <View className="px-5 -mt-4">
          {/* Segmented Tabs */}
          <View
            className="flex-row gap-1 p-1.5 rounded-2xl mb-5 bg-sepia-50"
            style={{
              shadowColor: "#3d2b1f",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1,
              shadowRadius: 12,
              elevation: 4,
            }}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  className="flex-1 py-2.5 px-3 rounded-xl"
                  style={isActive ? { backgroundColor: "#c17f3a" } : undefined}
                >
                  <Text
                    className="text-sm font-semibold text-center"
                    style={{ color: isActive ? "#fff" : "#7a5c44" }}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Content */}
          {loading ? (
            <StoryListSkeleton count={4} />
          ) : currentList.length === 0 ? (
            activeTab === "myStories" ? (
              <EmptyState
                emoji="✍️"
                title="No stories yet"
                subtitle="Start writing your first story from the Write tab"
              />
            ) : (
              <EmptyState
                emoji="🔖"
                title="No bookmarks yet"
                subtitle="Save stories to read later"
              />
            )
          ) : (
            <Animated.View entering={FadeIn.duration(250)} className="gap-3">
              {activeTab === "myStories"
                ? myStories.map((story, index) => (
                    <MyStoryItem
                      key={story.id}
                      story={story}
                      index={index}
                      onEdit={() => handleEdit(story.id)}
                      onDelete={() => setDeleteTarget(story)}
                    />
                  ))
                : bookmarked.map((story, index) => (
                    <StoryListItem key={story.id} story={story} index={index} />
                  ))}
            </Animated.View>
          )}
        </View>
      </ScrollView>

      <ConfirmModal
        visible={!!deleteTarget}
        title="Delete Story"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This can't be undone.`
            : ""
        }
        icon={Trash2}
        iconColor="#dc2626"
        iconBg="#fee2e2"
        confirmText="Delete"
        cancelText="Cancel"
        destructive
        onConfirm={confirmDeleteStory}
        onCancel={() => setDeleteTarget(null)}
      />
    </ScreenWrapper>
  );
}

export default function Library() {
  return (
    <RequireAuth>
      <LibraryContent />
    </RequireAuth>
  );
}
