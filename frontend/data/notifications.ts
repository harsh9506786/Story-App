import axios from "axios";
import { API_BASE_URL } from "@/config/api";

export interface NotificationData {
  _id: string;
  type: "like" | "bookmark" | "follow" | "comment" | "new_story";
  fromUserName: string;
  storyId: string | null;
  storyTitle: string;
  isRead: boolean;
  createdAt: string;
}

export async function fetchNotifications(userId: string): Promise<NotificationData[]> {
  const res = await axios.get(`${API_BASE_URL}/notifications/${userId}`);
  return res.data;
}

export async function fetchUnreadCount(userId: string): Promise<number> {
  const res = await axios.get(`${API_BASE_URL}/notifications/${userId}/unread-count`);
  return res.data.count;
}

export async function markNotificationRead(id: string) {
  await axios.patch(`${API_BASE_URL}/notifications/${id}/read`);
}

export async function markAllNotificationsRead(userId: string) {
  await axios.patch(`${API_BASE_URL}/notifications/${userId}/read-all`);
}

export async function deleteNotification(id: string) {
  await axios.delete(`${API_BASE_URL}/notifications/${id}`);
}