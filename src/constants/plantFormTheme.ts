import { gardenColors, gardenRadius, gardenShadow } from "./gardenTheme";

// Token riêng cho form Thêm cây / Sửa cây.
// Dùng lại bảng màu của màn Vườn để hai màn liền nhau nhìn đồng bộ.
export const plantFormColors = {
  ...gardenColors,
  primaryDark: "#1B6B30",
  headerTop: "#2E8B4F",
  headerBottom: "#1B6B30",
  inputBg: "#FFFFFF",
  inputBorder: "#E3EAE4",
  placeholder: "#8D9A90",
  healthyBg: "#EAF5EC",
  healthyBorder: "#CBE6D2",
  watchBg: "#FDF3E3",
  watchBorder: "#F3DFC0",
  sickBg: "#FDECEA",
  sickBorder: "#F5D3CF",
  leafIcon: "#2E9E5B",
};

export const plantFormRadius = {
  ...gardenRadius,
  card: 20,
  field: 16,
};

export const plantFormShadow = gardenShadow;
