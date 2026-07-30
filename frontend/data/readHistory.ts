import axios from "axios";
import { API_BASE_URL } from "@/config/api";

export async function recordRead(userId: string, storyId: string) {
  try {
    await axios.post(`${API_BASE_URL}/read-history`, { userId, storyId });
  } catch (error) {
    console.log("Record read error:", error);
  }
}

export async function fetchReadCount(userId: string): Promise<number> {
  const res = await axios.get(`${API_BASE_URL}/read-history/${userId}/count`);
  return res.data.count;
}