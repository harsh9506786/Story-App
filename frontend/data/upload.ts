import axios from "axios";
import { API_BASE_URL } from "@/config/api";

export async function uploadImage(imageUri: string): Promise<string> {
  const formData = new FormData();
  const filename = imageUri.split("/").pop() || "photo.jpg";
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : "image/jpeg";

  formData.append("image", {
    uri: imageUri,
    name: filename,
    type,
  } as any);

  const res = await axios.post(`${API_BASE_URL}/upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 30000, // image upload can be slower than a normal API call
  });

  return res.data.url;
}