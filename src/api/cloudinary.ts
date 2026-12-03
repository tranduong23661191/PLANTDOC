import axios, { isAxiosError } from "axios";
import { Platform } from "react-native";

export type PickedImage = {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
};

const CLOUD = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export async function uploadImage(image: PickedImage): Promise<string> {
  if (!CLOUD || !PRESET) {
    throw new Error("Chưa cấu hình Cloudinary trong file .env.");
  }

  const name = image.fileName ?? "plant.jpg";
  const type = image.mimeType ?? "image/jpeg";

  const form = new FormData();
  if (Platform.OS === "web") {
    // Web: uri là blob/data URI, phải đổi sang Blob thật
    const blob = await (await fetch(image.uri)).blob();
    form.append("file", blob, name);
  } else {
    // iOS/Android: React Native chấp nhận object {uri, name, type}
    form.append("file", { uri: image.uri, name, type } as unknown as Blob);
  }
  form.append("upload_preset", PRESET);

  try {
    // Dùng axios gốc (không dùng instance có baseURL của MockAPI)
    const { data } = await axios.post<{ secure_url: string }>(
      `https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`,
      form,
      { timeout: 30000 },
    );
    return data.secure_url;
  } catch (e) {
    if (isAxiosError(e)) {
      const msg = e.response?.data?.error?.message as string | undefined;
      if (msg) throw new Error(`Upload ảnh thất bại: ${msg}`);
      if (!e.response) throw new Error("Không kết nối được Cloudinary. Kiểm tra mạng.");
    }
    throw e;
  }
}