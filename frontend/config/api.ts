import { Platform } from "react-native";
import * as Device from "expo-device";
import axios from "axios";

const LAN_IP = "192.168.29.102";

// 👇 Production backend (Render pe deployed)
const PRODUCTION_URL = "https://story-app-cf4j.onrender.com/api";

const getBaseUrl = () => {
  // __DEV__ is true only when running via `expo start` (dev mode).
  // In a production build (APK/EAS build), __DEV__ is false, so we
  // always hit the deployed backend — no local IP dependency.
  if (true) {
    return PRODUCTION_URL;
  }

  // Device.isDevice === true → real phone/tablet
  // Device.isDevice === false → emulator/simulator
  //
  // 10.0.2.2 is a special alias that ONLY resolves inside an Android
  // emulator (it maps back to the host machine). On a REAL Android
  // phone this address doesn't exist — using it there causes exactly
  // the "Network Error" / endless-loader symptom, regardless of what
  // LAN_IP is set to. So we must check isDevice, not just Platform.OS.
  if (Platform.OS === "android" && !Device.isDevice) {
    return `http://10.0.2.2:5000/api`; // Android emulator only
  }
  return `http://${LAN_IP}:5000/api`; // Real device (Android or iOS), dev mode
};

export const API_BASE_URL = getBaseUrl();

// Global safety net: without this, a hung network request (bad wifi,
// backend down/crashed, wrong IP) never resolves or rejects — the UI
// just spins forever with no error. Every file does `import axios from
// "axios"` (not a shared instance), so setting the default here applies
// to every request across the app.
axios.defaults.timeout = 15000;
