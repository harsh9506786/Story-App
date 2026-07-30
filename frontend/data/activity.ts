import axios from "axios";
import { API_BASE_URL } from "@/config/api";

export type ActivityType = "posted" | "bookmarked" | "liked" | "commented" | "read" | "followed";

export interface ActivityItem {
  type: ActivityType;
  storyId: string | null;
  storyTitle: string;
  createdAt: string;
}

export async function fetchUserActivity(userId: string): Promise<ActivityItem[]> {
  const res = await axios.get(`${API_BASE_URL}/activity/${userId}`);
  return res.data;
}