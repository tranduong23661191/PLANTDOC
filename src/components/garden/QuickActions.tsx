import { gardenColors, gardenRadius, gardenShadow } from "@/constants/gardenTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type Action = {
  key: string;
  label: string;
  icon: IconName;
  color: string;
  bg: string;
  onPress: () => void;
};

type Props = {
  onAddPlant: () => void;
  onLibrary: () => void;
  onSchedule: () => void;
  onDoctor: () => void;
  onStats: () => void;
  onSettings: () => void;
};

// 6 lối tắt chức năng, nằm trong card trắng nổi lên trên header
export function QuickActions(props: Props) {
  const actions: Action[] = [
    { key: "add", label: "Thêm cây", icon: "sprout", color: "#25834A", bg: "#E7F6EA", onPress: props.onAddPlant },
    { key: "library", label: "Thư viện cây", icon: "book-open-variant", color: "#3B82F6", bg: "#EAF2FF", onPress: props.onLibrary },
    { key: "schedule", label: "Lịch chăm sóc", icon: "calendar-month", color: "#F08A2C", bg: "#FFF0E1", onPress: props.onSchedule },
    { key: "doctor", label: "Chẩn đoán", icon: "stethoscope", color: "#7C5CFC", bg: "#F1ECFF", onPress: props.onDoctor },
    { key: "stats", label: "Thống kê", icon: "chart-bar", color: "#0E9F6E", bg: "#E6F7F2", onPress: props.onStats },
    { key: "settings", label: "Cài đặt", icon: "cog", color: "#5B6B7C", bg: "#EDF2F6", onPress: props.onSettings },
  ];

  return (
    <View style={s.card}>
      <View style={s.grid}>
        {actions.map((action) => (
          <Pressable
            key={action.key}
            onPress={action.onPress}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            style={({ pressed }) => [
              s.tile,
              { backgroundColor: action.bg },
              pressed && s.pressed,
            ]}
          >
            <View style={s.iconBox}>
              <MaterialCommunityIcons name={action.icon} size={20} color={action.color} />
            </View>
            <Text style={s.label} numberOfLines={2}>
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: -42,
    backgroundColor: gardenColors.surface,
    borderRadius: 22,
    padding: 10,
    ...gardenShadow,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 8,
  },
  tile: {
    width: "31.6%",
    minHeight: 86,
    borderRadius: gardenRadius.md,
    paddingHorizontal: 6,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.7)",
  },
  label: {
    alignSelf: "stretch",
    fontSize: 11.5,
    lineHeight: 14.5,
    fontWeight: "700",
    color: gardenColors.text,
    textAlign: "center",
  },
  pressed: { opacity: 0.8 },
});
