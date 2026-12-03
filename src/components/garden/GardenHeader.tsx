import { gardenColors, gardenRadius, gardenShadowSoft } from "@/constants/gardenTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  name: string;
  onLogout: () => void;
  onOpenSettings: () => void;
};

// Phần đầu màn Vườn: tiêu đề, người dùng, nút đăng xuất, banner chào
export function GardenHeader({ name, onLogout, onOpenSettings }: Props) {
  return (
    <View style={s.hero}>
      {/* Hoa văn lá mờ tạo chất botanical, không cần ảnh nền */}
      <View style={s.blobLarge} pointerEvents="none" />
      <View style={s.blobSmall} pointerEvents="none" />
      <MaterialCommunityIcons
        name="leaf"
        size={190}
        color="rgba(37,131,74,0.07)"
        style={s.watermark}
        pointerEvents="none"
      />

      <View style={s.topRow}>
        <View style={s.brand}>
          <View style={s.logoCircle}>
            <MaterialCommunityIcons name="leaf" size={18} color={gardenColors.primary} />
          </View>
          <Text style={s.title} numberOfLines={1}>
            Vườn của tôi
          </Text>
        </View>

        <Pressable
          onPress={onLogout}
          accessibilityRole="button"
          accessibilityLabel="Đăng xuất"
          style={({ pressed }) => [s.logout, pressed && s.pressed]}
        >
          <MaterialCommunityIcons name="logout" size={15} color={gardenColors.primary} />
          <Text style={s.logoutText}>Đăng xuất</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={onOpenSettings}
        accessibilityRole="button"
        accessibilityLabel="Mở cài đặt tài khoản"
        style={({ pressed }) => [s.userRow, pressed && s.pressed]}
      >
        <View style={s.avatar}>
          <MaterialCommunityIcons name="account" size={18} color="#FFFFFF" />
        </View>
        <Text style={s.userName} numberOfLines={1}>
          {name}
        </Text>
        <MaterialCommunityIcons
          name="chevron-down"
          size={18}
          color={gardenColors.primary}
        />
      </Pressable>

      <View style={s.banner}>
        <View style={s.bannerIcon}>
          <MaterialCommunityIcons name="leaf" size={16} color={gardenColors.primary} />
        </View>
        <View style={s.bannerBody}>
          <Text style={s.bannerTitle}>Chào bạn!</Text>
          <Text style={s.bannerText} numberOfLines={2}>
            Hãy chăm sóc khu vườn của bạn thật tốt nhé!
          </Text>
        </View>
        <MaterialCommunityIcons name="heart" size={16} color={gardenColors.primary} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  hero: {
    backgroundColor: gardenColors.hero,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 58,
    overflow: "hidden",
  },
  blobLarge: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(37,131,74,0.05)",
    top: -70,
    right: -60,
  },
  blobSmall: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "rgba(37,131,74,0.045)",
    bottom: -10,
    left: -50,
  },
  watermark: {
    position: "absolute",
    right: -40,
    top: 34,
    transform: [{ rotate: "-14deg" }],
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  logoCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    ...gardenShadowSoft,
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    color: gardenColors.text,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.82)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: gardenRadius.pill,
  },
  logoutText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: gardenColors.primary,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    alignSelf: "flex-start",
    paddingRight: 4,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: gardenColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  userName: {
    fontSize: 15,
    fontWeight: "600",
    color: gardenColors.text,
    maxWidth: 220,
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
    backgroundColor: "rgba(255,255,255,0.78)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    borderRadius: gardenRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  bannerIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: gardenColors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerBody: { flex: 1, gap: 1 },
  bannerTitle: {
    fontSize: 14.5,
    fontWeight: "700",
    color: gardenColors.text,
  },
  bannerText: {
    fontSize: 12.5,
    color: gardenColors.mutedOnHero,
    lineHeight: 17,
  },
  pressed: { opacity: 0.75 },
});
