import axios from "axios";
import { API_BASE_URL } from "@/config/api";

export async function toggleFollow(
  followerId: string,
  followerName: string,
  followingId: string,
  followingName?: string,
) {
  const res = await axios.post(`${API_BASE_URL}/follows`, {
    followerId,
    followerName,
    followingId,
    followingName,
  });
  return res.data.following as boolean;
}

export async function checkFollowStatus(userId: string, targetId: string) {
  const res = await axios.get(`${API_BASE_URL}/follows/${userId}/status/${targetId}`);
  return res.data.following as boolean;
}

export async function fetchFollowCounts(userId: string) {
  const res = await axios.get(`${API_BASE_URL}/follows/${userId}/counts`);
  return res.data as { followersCount: number; followingCount: number };
}

export interface FollowUser {
  id: string;
  name: string;
}

export async function fetchFollowers(userId: string) {
  const res = await axios.get(`${API_BASE_URL}/follows/${userId}/followers`);
  return res.data as FollowUser[];
}

export async function fetchFollowing(userId: string) {
  const res = await axios.get(`${API_BASE_URL}/follows/${userId}/following`);
  return res.data as FollowUser[];
}