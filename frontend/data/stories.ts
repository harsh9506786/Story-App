import axios from "axios";
import { API_BASE_URL } from "@/config/api";
import { StoryData } from "@/components/home/StoryCard";

export async function fetchAllStories(): Promise<StoryData[]> {
  const res = await axios.get(`${API_BASE_URL}/stories`);
  return res.data.map((s: any) => ({
    id: s._id,
    title: s.title,
    author: s.authorName,
    authorInitials: s.authorInitials,
    genre: s.genre,
    readCount: formatReadCount(s.readCount),
    coverGradient: s.coverGradient,
  }));
}

export async function fetchTrendingStories(): Promise<StoryData[]> {
  const res = await axios.get(`${API_BASE_URL}/stories/trending`);
  return res.data.map((s: any) => ({
    id: s._id,
    title: s.title,
    author: s.authorName,
    authorInitials: s.authorInitials,
    genre: s.genre,
    readCount: formatReadCount(s.readCount),
    coverGradient: s.coverGradient,
    isTrending: true,
  }));
}

export async function fetchStoryById(id: string) {
  const res = await axios.get(`${API_BASE_URL}/stories/${id}`);
  const s = res.data;
  return {
    id: s._id,
    title: s.title,
    content: s.content,
    author: s.authorName,
    authorInitials: s.authorInitials,
    genre: s.genre,
    readCount: formatReadCount(s.readCount),
    coverGradient: s.coverGradient,
  };
}

export async function createStory(data: {
  title: string;
  content: string;
  genre: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  isPublished: boolean;
}) {
  const res = await axios.post(`${API_BASE_URL}/stories`, data);
  return res.data;
}

function formatReadCount(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return count.toString();
}

export async function incrementReadCount(id: string) {
  try {
    await axios.patch(`${API_BASE_URL}/stories/${id}/read`);
  } catch (error) {
    console.log("Read count increment failed:", error);
  }
}
export async function fetchStoriesByAuthor(authorId: string): Promise<StoryData[]> {
  const res = await axios.get(`${API_BASE_URL}/stories/author/${authorId}`);
  return res.data.map((s: any) => ({
    id: s._id,
    title: s.title,
    author: s.authorName,
    authorInitials: s.authorInitials,
    genre: s.genre,
    readCount: formatReadCount(s.readCount),
    coverGradient: s.coverGradient,
  }));
}