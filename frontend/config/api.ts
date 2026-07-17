import { Platform } from "react-native";

// 👇 Apna LAN IP yahan daalo (agar real device pe test kar rahe ho)
const LAN_IP = "192.168.29.102"; // ise apne actual IP se replace karo

const getBaseUrl = () => {
  if (Platform.OS === "android") {
    return `http://10.0.2.2:5000/api`; // Android emulator
  }
  return `http://${LAN_IP}:5000/api`; // Real device / iOS
};

export const API_BASE_URL = getBaseUrl();