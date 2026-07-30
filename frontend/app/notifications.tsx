import { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import {
  ArrowLeft,
  Heart,
  Bookmark,
  UserPlus,
  MessageCircle,
  Trash2,
} from "lucide-react-native";
import ScreenWrapper from "@/components/screen-wrapper";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { useAuth } from "@/context/AuthContext";
import { useQueryClient } from "@tanstack/react-query";

import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  NotificationData,
} from "@/data/notifications";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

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

function NotificationsContent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<NotificationData | null>(
    null,
  );

  useFocusEffect(
    useCallback(() => {
      async function load() {
        if (!user) return;
        try {
          const data = await fetchNotifications(user.uid);
          setNotifications(data);
          await markAllNotificationsRead(user.uid);
          queryClient.setQueryData(["unreadCount", user.uid], 0);
        } catch (error) {
          console.log("Notifications fetch error:", error);
        } finally {
          setLoading(false);
        }
      }
      load();
      return () => {
        if (user) {
          queryClient.invalidateQueries({
            queryKey: ["unreadCount", user.uid],
          });
        }
      };
    }, [user, queryClient]),
  );

  const handleTap = async (notif: NotificationData) => {
    await markNotificationRead(notif._id);
    if (notif.type !== "follow" && notif.storyId) {
      router.push(`/story/${notif.storyId}`);
    }
  };

  const handleLongPress = (notif: NotificationData) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setConfirmTarget(notif);
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    const notif = confirmTarget;
    setConfirmTarget(null);
    setDeletingId(notif._id);
    const previous = notifications;
    setNotifications((prev) => prev.filter((n) => n._id !== notif._id));
    try {
      await deleteNotification(notif._id);
    } catch (error) {
      console.log("Delete notification error:", error);
      setNotifications(previous);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <ScreenWrapper>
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
          Notifications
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
        {loading ? (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#c17f3a" />
          </View>
        ) : notifications.length === 0 ? (
          <View className="items-center py-12">
            <Text className="text-2xl mb-2">🔔</Text>
            <Text className="font-serif text-lg font-medium text-brown-900">
              No notifications yet
            </Text>
            <Text className="text-sm text-brown-700 mt-1">
              Likes and bookmarks on your stories will show up here
            </Text>
          </View>
        ) : (
          <View className="gap-2">
            {notifications.map((notif) => (
              <Pressable
                key={notif._id}
                onPress={() => handleTap(notif)}
                onLongPress={() => handleLongPress(notif)}
                delayLongPress={350}
                disabled={deletingId === notif._id}
                className="flex-row items-center gap-3 p-3 rounded-xl bg-sepia-100 active:bg-sepia-200"
                style={{ opacity: deletingId === notif._id ? 0.4 : 1 }}
              >
                <View className="w-10 h-10 rounded-full items-center justify-center bg-sepia-200">
                  {notif.type === "like" ? (
                    <Heart size={18} color="#f43f5e" fill="#f43f5e" />
                  ) : notif.type === "bookmark" ? (
                    <Bookmark size={18} color="#c17f3a" fill="#c17f3a" />
                  ) : notif.type === "comment" ? (
                    <MessageCircle size={18} color="#3b82f6" fill="#3b82f6" />
                  ) : (
                    <UserPlus size={18} color="#059669" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-sm text-brown-900">
                    <Text className="font-medium">{notif.fromUserName}</Text>{" "}
                    {notif.type === "like"
                      ? "liked"
                      : notif.type === "bookmark"
                        ? "bookmarked"
                        : notif.type === "comment"
                          ? "commented on"
                          : "started following"}{" "}
                    {notif.type !== "follow" && (
                      <Text className="font-medium">
                        your story "{notif.storyTitle}"
                      </Text>
                    )}
                    {notif.type === "follow" && (
                      <Text className="font-medium">you</Text>
                    )}
                  </Text>
                  <Text className="text-xs text-brown-500 mt-0.5">
                    {timeAgo(notif.createdAt)}
                  </Text>
                </View>
                {!notif.isRead && (
                  <View className="w-2 h-2 rounded-full bg-amber-warm" />
                )}
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Themed delete confirmation */}
      <ConfirmModal
        visible={!!confirmTarget}
        title="Delete notification?"
        message="This notification will be removed permanently."
        icon={Trash2}
        iconColor="#dc2626"
        iconBg="#fee2e2"
        confirmText="Delete"
        cancelText="Cancel"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </ScreenWrapper>
  );
}

export default function Notifications() {
  return (
    <RequireAuth>
      <NotificationsContent />
    </RequireAuth>
  );
}
