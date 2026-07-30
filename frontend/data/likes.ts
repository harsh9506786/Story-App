import axios from "axios";
import { API_BASE_URL } from "@/config/api";

export async function toggleLike(userId: string, userName: string, storyId: string) {
  const res = await axios.post(`${API_BASE_URL}/likes`, { userId, userName, storyId });
  return res.data.liked as boolean;
}

export async function checkLikeStatus(userId: string, storyId: string) {
  const res = await axios.get(`${API_BASE_URL}/likes/${userId}/${storyId}`);
  return res.data.liked as boolean;
}