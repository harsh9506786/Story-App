import { doc, getDoc } from "firebase/firestore";
import { db } from "@/config/firebase";
import axios from "axios";
import { API_BASE_URL } from "@/config/api";

export interface AuthorStats {
  totalStories: number;
  totalReads: number;
  totalLikes: number;
}

export async function fetchUserBio(userId: string): Promise<string> {
  try {
    const docSnap = await getDoc(doc(db, "users", userId));
    if (docSnap.exists()) {
      return docSnap.data().bio || "";
    }
    return "";
  } catch (error) {
    console.log("Fetch bio error:", error);
    return "";
  }
}

export async function fetchAuthorStats(authorId: string): Promise<AuthorStats> {
  const res = await axios.get(`${API_BASE_URL}/stories/author/${authorId}/stats`);
  return res.data;
}