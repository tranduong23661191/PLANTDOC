import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// SecureStore không chạy trên web, nên web dùng localStorage (chỉ để dev)
const isWeb = Platform.OS === "web";

function ls(): Storage | null {
  return typeof localStorage !== "undefined" ? localStorage : null;
}

export const storage = {
  async get(key: string): Promise<string | null> {
    if (isWeb) return ls()?.getItem(key) ?? null;
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string): Promise<void> {
    if (isWeb) ls()?.setItem(key, value);
    else await SecureStore.setItemAsync(key, value);
  },
  async remove(key: string): Promise<void> {
    if (isWeb) ls()?.removeItem(key);
    else await SecureStore.deleteItemAsync(key);
  },
};