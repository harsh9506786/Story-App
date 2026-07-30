import axios from "axios";
import { API_BASE_URL } from "@/config/api";

export interface CommentData {
  _id: string;
  storyId: string;
  userId: string;
  userName: string;
  userInitials: string;
  text: string;
  createdAt: string;
}

export async function fetchComments(storyId: string): Promise<CommentData[]> {
  const res = await axios.get(`${API_BASE_URL}/comments/${storyId}`);
  return res.data;
}

export async function addComment(
  storyId: string,
  userId: string,
  userName: string,
  userInitials: string,
  text: string
): Promise<CommentData> {
  const res = await axios.post(`${API_BASE_URL}/comments`, {
    storyId,
    userId,
    userName,
    userInitials,
    text,
  });
  return res.data;
}

export async function deleteComment(id: string, userId: string) {
  await axios.delete(`${API_BASE_URL}/comments/${id}`, { params: { userId } });
}

export async function fetchCommentCount(storyId: string): Promise<number> {
  const res = await axios.get(`${API_BASE_URL}/comments/${storyId}/count`);
  return res.data.count;
}