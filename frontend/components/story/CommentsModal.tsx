import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { X, Send, Trash2 } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import {
  fetchComments,
  addComment,
  deleteComment,
  CommentData,
} from "@/data/comments";
import Toast from "react-native-toast-message";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

interface CommentsModalProps {
  visible: boolean;
  onClose: () => void;
  storyId: string;
  onCommentAdded?: () => void;
  onCommentDeleted?: () => void;
}

export function CommentsModal({
  visible,
  onClose,
  storyId,
  onCommentAdded,
  onCommentDeleted,
}: CommentsModalProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (visible) {
      loadComments();
    }
  }, [visible]);

  const loadComments = async () => {
    setLoading(true);
    try {
      const data = await fetchComments(storyId);
      setComments(data);
    } catch (error) {
      console.log("Comments fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async () => {
    if (!text.trim() || !user) return;
    setPosting(true);
    try {
      const initials = (user.displayName || "U")
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

      const newComment = await addComment(
        storyId,
        user.uid,
        user.displayName || "Anonymous",
        initials,
        text.trim()
      );
      setComments((prev) => [newComment, ...prev]);
      setText("");
      onCommentAdded?.();
    } catch (error) {
      console.log("Post comment error:", error);
      Toast.show({ type: "error", text1: "Failed to post comment" });
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = (comment: CommentData) => {
    Alert.alert("Delete Comment", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (!user) return;
          try {
            await deleteComment(comment._id, user.uid);
            setComments((prev) => prev.filter((c) => c._id !== comment._id));
            onCommentDeleted?.();
          } catch (error) {
            Toast.show({ type: "error", text1: "Failed to delete" });
          }
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-sepia-50" edges={["top"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          {/* Header */}
          <View className="flex-row items-center justify-between px-4 py-3 border-b border-sepia-200">
            <Text className="font-serif-display text-lg font-bold text-brown-900">
              Comments
            </Text>
            <Pressable onPress={onClose} className="p-2 rounded-full active:bg-sepia-200">
              <X size={22} color="#3d2b1f" />
            </Pressable>
          </View>

          {/* Comments List */}
          {loading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#c17f3a" />
            </View>
          ) : comments.length === 0 ? (
            <View className="flex-1 items-center justify-center px-8">
              <Text className="text-2xl mb-2">💬</Text>
              <Text className="font-serif text-lg font-medium text-brown-900">
                No comments yet
              </Text>
              <Text className="text-sm text-brown-700 text-center mt-1">
                Be the first to share your thoughts
              </Text>
            </View>
          ) : (
            <FlatList
              data={comments}
              keyExtractor={(item) => item._id}
              contentContainerStyle={{ padding: 16, gap: 12 }}
              renderItem={({ item }) => (
                <View className="flex-row gap-3">
                  <View className="w-8 h-8 rounded-full items-center justify-center bg-sepia-300">
                    <Text className="text-[10px] font-medium text-brown-700">
                      {item.userInitials}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-sm font-medium text-brown-900">
                        {item.userName}
                      </Text>
                      {user?.uid === item.userId && (
                        <Pressable onPress={() => handleDelete(item)} className="p-1">
                          <Trash2 size={14} color="#a07855" />
                        </Pressable>
                      )}
                    </View>
                    <Text className="text-sm text-brown-800 mt-0.5">{item.text}</Text>
                    <Text className="text-xs text-brown-500 mt-1">
                      {timeAgo(item.createdAt)}
                    </Text>
                  </View>
                </View>
              )}
            />
          )}

          {/* Input */}
          <View className="flex-row items-center gap-2 px-4 py-3 border-t border-sepia-200 bg-sepia-50">
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Add a comment..."
              placeholderTextColor="#a07855"
              className="flex-1 px-4 py-2.5 rounded-full bg-sepia-100 border border-sepia-300 text-brown-900"
              maxLength={500}
            />
            <Pressable
              onPress={handlePost}
              disabled={!text.trim() || posting}
              className="w-10 h-10 rounded-full items-center justify-center bg-amber-warm"
              style={{ opacity: !text.trim() || posting ? 0.5 : 1 }}
            >
              <Send size={18} color="white" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}