import axios from "axios";
import { API_BASE_URL } from "@/config/api";
import { StoryData } from "@/components/home/StoryCard";

export interface PaginatedStories {
  stories: StoryData[];
  hasMore: boolean;
  totalCount: number;
}

export async function fetchAllStories(
  genre?: string,
  page: number = 1,
  limit: number = 10,
): Promise<PaginatedStories> {
  const res = await axios.get(`${API_BASE_URL}/stories`, {
    params: { ...(genre ? { genre } : {}), page, limit },
  });
  return {
    stories: res.data.stories.map((s: any) => ({
      id: s._id,
      title: s.title,
      author: s.authorName,
      authorInitials: s.authorInitials,
      genre: s.genre,
      readCount: formatReadCount(s.readCount),
      coverGradient: s.coverGradient,
      coverImage: s.coverImage || null,
      isPublished: s.isPublished,
    })),
    hasMore: res.data.hasMore,
    totalCount: res.data.totalCount,
  };
}

// Ab paginated hai — same shape jo fetchAllStories deta hai, taaki
// "See All Trending" screen bhi isi ek function se infinite-scroll kar sake.
// page/limit optional rakhe hai taaki Home screen ka purana call
// (bina args ke) bina tode chalta rahe — default page 1, limit 10.
export async function fetchTrendingStories(
  page: number = 1,
  limit: number = 10,
): Promise<PaginatedStories> {
  const res = await axios.get(`${API_BASE_URL}/stories/trending`, {
    params: { page, limit },
  });
  return {
    stories: res.data.stories.map((s: any) => ({
      id: s._id,
      title: s.title,
      author: s.authorName,
      authorInitials: s.authorInitials,
      genre: s.genre,
      readCount: formatReadCount(s.readCount),
      coverGradient: s.coverGradient,
      coverImage: s.coverImage || null,
      isTrending: true,
    })),
    hasMore: res.data.hasMore,
    totalCount: res.data.totalCount,
  };
}

export async function fetchStoryById(id: string) {
  const res = await axios.get(`${API_BASE_URL}/stories/${id}`);
  const s = res.data;
  return {
    id: s._id,
    title: s.title,
    content: s.content,
    author: s.authorName,
    authorId: s.authorId,
    authorInitials: s.authorInitials,
    genre: s.genre,
    readCount: formatReadCount(s.readCount),
    coverGradient: s.coverGradient,
    coverImage: s.coverImage || null,
    likesCount: s.likesCount || 0,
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
  coverImage?: string | null;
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
export async function fetchStoriesByAuthor(
  authorId: string,
): Promise<StoryData[]> {
  const res = await axios.get(`${API_BASE_URL}/stories/author/${authorId}`);
  return res.data.map((s: any) => ({
    id: s._id,
    title: s.title,
    author: s.authorName,
    authorInitials: s.authorInitials,
    genre: s.genre,
    readCount: formatReadCount(s.readCount),
    coverGradient: s.coverGradient,
    coverImage: s.coverImage || null,
    isPublished: s.isPublished,
  }));
}

export async function updateStory(
  id: string,
  authorId: string,
  data: {
    title?: string;
    content?: string;
    genre?: string;
    coverImage?: string;
    isPublished?: boolean;
  },
) {
  const res = await axios.put(`${API_BASE_URL}/stories/${id}`, {
    authorId,
    ...data,
  });
  return res.data;
}

export async function deleteStory(id: string, authorId: string) {
  await axios.delete(`${API_BASE_URL}/stories/${id}`, {
    params: { authorId },
  });
}