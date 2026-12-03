import { plantFormColors } from "@/constants/plantFormTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

const COVER = require("../../../assets/images/add-plant-cover.jpg");

type Props = {
  uri: string;
  onPress: () => void;
  disabled?: boolean;
};

// Thẻ ảnh lớn: chưa có ảnh thì dùng ảnh bìa có sẵn (đã chứa icon + chữ "Chọn ảnh"),
// đã có ảnh thì hiển thị ảnh đã chọn kèm nút "Đổi ảnh".
export function PhotoPickerCard({ uri, onPress, disabled = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={uri ? "Đổi ảnh cây" : "Chọn ảnh cây"}
      style={({ pressed }) => [s.card, pressed && !disabled && s.pressed]}
    >
      <Image
        source={uri ? { uri } : COVER}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition="center"
        transition={150}
      />

      {!!uri && (
        <View style={s.changeRow}>
          <View style={s.changePill}>
            <MaterialCommunityIcons name="camera-outline" size={15} color="#FFFFFF" />
            <Text style={s.changeText}>Đổi ảnh</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: {
    height: 175,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: plantFormColors.primaryDark,
  },
  pressed: { opacity: 0.92 },
  changeRow: {
    position: "absolute",
    right: 12,
    bottom: 12,
  },
  changePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(20, 40, 26, 0.72)",
  },
  changeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
