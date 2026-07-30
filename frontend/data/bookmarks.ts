import axios from "axios";
import { API_BASE_URL } from "@/config/api";
import { StoryData } from "@/components/home/StoryCard";

export async function toggleBookmark(userId: string, userName: string, storyId: string) {
  const res = await axios.post(`${API_BASE_URL}/bookmarks`, { userId, userName, storyId });
  return res.data.bookmarked as boolean;
}

export async function checkBookmarkStatus(userId: string, storyId: string) {
  const res = await axios.get(`${API_BASE_URL}/bookmarks/${userId}/${storyId}`);
  return res.data.bookmarked as boolean;
}

export async function fetchUserBookmarks(userId: string): Promise<StoryData[]> {
  const res = await axios.get(`${API_BASE_URL}/bookmarks/${userId}`);
  return res.data.map((s: any) => ({
    id: s._id,
    title: s.title,
    author: s.authorName,
    authorInitials: s.authorInitials,
    genre: s.genre,
    readCount: formatReadCount(s.readCount),
    coverGradient: s.coverGradient,
    coverImage: s.coverImage || null,
  }));
}

function formatReadCount(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return count.toString();
}