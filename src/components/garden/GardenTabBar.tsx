import { gardenColors, gardenRadius, gardenShadow } from "@/constants/gardenTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type Item = {
  key: string;
  label: string;
  icon: IconName;
  active?: boolean;
  onPress: () => void;
};

type Props = {
  onHome: () => void;
  onLibrary: () => void;
  onSchedule: () => void;
  onSettings: () => void;
};

// Thanh điều hướng nổi dưới cùng — chỉ là lối tắt tới các route có thật,
// không thay đổi hệ thống Stack hiện tại.
export function GardenTabBar({ onHome, onLibrary, onSchedule, onSettings }: Props) {
  const insets = useSafeAreaInsets();

  const items: Item[] = [
    { key: "home", label: "Trang chủ", icon: "home-variant", active: true, onPress: onHome },
    { key: "library", label: "Thư viện", icon: "book-open-variant", onPress: onLibrary },
    { key: "schedule", label: "Lịch", icon: "calendar-month-outline", onPress: onSchedule },
    { key: "settings", label: "Cài đặt", icon: "cog-outline", onPress: onSettings },
  ];

  return (
    <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {items.map((item) => (
        <Pressable
          key={item.key}
          onPress={item.onPress}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          accessibilityState={{ selected: !!item.active }}
          style={({ pressed }) => [s.item, pressed && s.pressed]}
        >
          <View style={[s.iconWrap, item.active && s.iconWrapActive]}>
            <MaterialCommunityIcons
              name={item.icon}
              size={21}
              color={item.active ? gardenColors.primary : gardenColors.secondary}
            />
          </View>
          <Text style={[s.label, item.active && s.labelActive]} numberOfLines={1}>
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: gardenColors.surface,
    borderRadius: gardenRadius.xl,
    paddingTop: 8,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: gardenColors.line,
    ...gardenShadow,
    shadowOpacity: 0.12,
  },
  item: { flex: 1, alignItems: "center", gap: 3, paddingVertical: 2 },
  iconWrap: {
    width: 42,
    height: 28,
    borderRadius: gardenRadius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapActive: { backgroundColor: gardenColors.primaryLight },
  label: { fontSize: 10.5, fontWeight: "600", color: gardenColors.secondary },
  labelActive: { color: gardenColors.primary, fontWeight: "800" },
  pressed: { opacity: 0.7 },
});
