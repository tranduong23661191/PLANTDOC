import type { PickedImage } from "@/api/cloudinary";
import * as ImagePicker from "expo-image-picker";

function toPicked(asset: ImagePicker.ImagePickerAsset): PickedImage {
  return {
    uri: asset.uri,
    fileName: asset.fileName,
    mimeType: asset.mimeType ?? "image/jpeg",
  };
}

export async function takePlantPhoto(): Promise<PickedImage | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error("Chưa cấp quyền camera.");
  }
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });
  if (result.canceled) return null;
  return toPicked(result.assets[0]);
}

// Chọn 1 ảnh từ thư viện, trả về null nếu người dùng hủy
export async function pickImageFromLibrary(): Promise<PickedImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });
  if (result.canceled) return null;
  return toPicked(result.assets[0]);
}
