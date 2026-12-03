import { authColors, authShadowSoft } from "@/constants/authTheme";
import { FontAwesome } from "@expo/vector-icons";
import { Alert, Pressable, StyleSheet, View } from "react-native";

type Item = {
  key: string;
  label: string;
  icon: "google" | "apple" | "facebook-official";
  color: string;
  size: number;
};

// App chỉ xác thực bằng email/mật khẩu nên 3 nút này chưa gọi API nào,
// bấm vào chỉ báo "sắp ra mắt" (theo yêu cầu, không thêm OAuth).
const ITEMS: Item[] = [
  { key: "google", label: "Google", icon: "google", color: authColors.google, size: 23 },
  { key: "apple", label: "Apple", icon: "apple", color: authColors.apple, size: 24 },
  {
    key: "facebook",
    label: "Facebook",
    icon: "facebook-official",
    color: authColors.facebook,
    size: 27,
  },
];

export function SocialRow() {
  const onPress = (label: string) => {
    Alert.alert(
      "Tính năng sắp ra mắt",
      `Đăng nhập bằng ${label} sẽ có trong bản cập nhật tới. Hiện tại bạn vui lòng đăng nhập bằng email.`,
    );
  };

  return (
    <View style={s.row}>
      {ITEMS.map((item) => (
        <Pressable
          key={item.key}
          onPress={() => onPress(item.label)}
          accessibilityRole="button"
          accessibilityLabel={`Đăng nhập bằng ${item.label}`}
          style={({ pressed }) => [s.circle, pressed && s.pressed]}
        >
          <FontAwesome name={item.icon} size={item.size} color={item.color} />
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 22,
    marginTop: 30,
  },
  circle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: authColors.surface,
    borderWidth: 1,
    borderColor: authColors.borderSoft,
    ...authShadowSoft,
  },
  pressed: { opacity: 0.75 },
});
