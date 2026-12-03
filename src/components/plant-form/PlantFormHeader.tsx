import { plantFormColors } from "@/constants/plantFormTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  title: string;
  onBack: () => void;
};

// Header xanh đậm + lá trang trí, thay cho header native để khối nội dung
// bo góc chồng lên được như ảnh mẫu.
// Lưu ý: assets/images/add-plant-leaf.png có nền caro đặc (không phải alpha),
// nên dùng icon lá thay vì ảnh để không lộ nền caro.
export function PlantFormHeader({ title, onBack }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.header, { paddingTop: insets.top + 6 }]}>
      <View style={s.leafWrap} pointerEvents="none">
        <MaterialCommunityIcons
          name="leaf"
          size={168}
          color="#FFFFFF"
          style={s.leafBig}
        />
        <MaterialCommunityIcons
          name="leaf"
          size={72}
          color="#D8F0DC"
          style={s.leafSmall}
        />
      </View>

      <View style={s.row}>
        <Pressable
          onPress={onBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          style={({ pressed }) => [s.back, pressed && s.pressed]}
        >
          <MaterialCommunityIcons name="arrow-left" size={26} color="#FFFFFF" />
        </Pressable>
        <Text style={s.title} numberOfLines={1}>
          {title}
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    backgroundColor: plantFormColors.primaryDark,
    paddingHorizontal: 16,
    paddingBottom: 30,
    overflow: "hidden",
  },
  leafWrap: {
    position: "absolute",
    top: -14,
    right: -30,
    width: 220,
    height: 220,
  },
  leafBig: {
    position: "absolute",
    top: 0,
    right: 0,
    opacity: 0.14,
    transform: [{ rotate: "16deg" }],
  },
  leafSmall: {
    position: "absolute",
    top: 66,
    right: 74,
    opacity: 0.16,
    transform: [{ rotate: "-24deg" }],
  },
  row: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    zIndex: 1,
  },
  back: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.7 },
  title: {
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.3,
    color: "#FFFFFF",
  },
});
