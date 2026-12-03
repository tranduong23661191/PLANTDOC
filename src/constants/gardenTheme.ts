// Bảng màu & token dùng riêng cho màn Vườn của tôi (Modern Botanical Premium).
// Các màn khác giữ nguyên style cũ để không ảnh hưởng giao diện hiện có.
export const gardenColors = {
  primary: "#25834A",
  primaryDark: "#1C6B3B",
  bg: "#F6F8F5",
  surface: "#FFFFFF",
  primaryLight: "#EAF5EC",
  hero: "#EDF7EF",
  text: "#24352A",
  secondary: "#7A887D",
  warning: "#E8A23A",
  danger: "#D9534F",
  line: "#E7EEE8",
  chipBorder: "#E3EAE4",
  mutedOnHero: "#4C6655",
};

export const gardenRadius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 26,
  pill: 999,
};

export const gardenShadow = {
  shadowColor: "#1B3B26",
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 4,
};

export const gardenShadowSoft = {
  shadowColor: "#1B3B26",
  shadowOpacity: 0.05,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

// Màu badge theo tình trạng cây
export const conditionStyle: Record<
  string,
  { bg: string; fg: string; icon: "leaf" | "alert-circle-outline" | "alert-circle" }
> = {
  healthy: { bg: "#E3F5E8", fg: "#1F7A44", icon: "leaf" },
  watch: { bg: "#FFF1DC", fg: "#B4761C", icon: "alert-circle-outline" },
  sick: { bg: "#FDECEC", fg: "#C0392B", icon: "alert-circle" },
};
