import { CONDITION_OPTIONS, type PlantCondition } from "@/constants/plant";
import { plantFormColors } from "@/constants/plantFormTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  value: string;
  onChange: (value: PlantCondition) => void;
};

type Style = {
  icon: "leaf" | "exclamation" | "plus";
  tint: string;
  bg: string;
  border: string;
  active: string;
};

const LOOK: Record<PlantCondition, Style> = {
  healthy: {
    icon: "leaf",
    tint: plantFormColors.leafIcon,
    bg: plantFormColors.healthyBg,
    border: plantFormColors.healthyBorder,
    active: plantFormColors.primary,
  },
  watch: {
    icon: "exclamation",
    tint: plantFormColors.warning,
    bg: plantFormColors.watchBg,
    border: plantFormColors.watchBorder,
    active: plantFormColors.warning,
  },
  sick: {
    icon: "plus",
    tint: plantFormColors.danger,
    bg: plantFormColors.sickBg,
    border: plantFormColors.sickBorder,
    active: plantFormColors.danger,
  },
};

// Ba thẻ chọn tình trạng, cùng giá trị và cách lưu với FilterChips cũ.
export function ConditionPicker({ value, onChange }: Props) {
  return (
    <View>
      <Text style={s.title}>Tình trạng sức khỏe</Text>
      <View style={s.row}>
        {CONDITION_OPTIONS.map((option) => {
          const look = LOOK[option.value];
          const active = value === option.value;

          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={option.label}
              style={({ pressed }) => [
                s.card,
                {
                  backgroundColor: look.bg,
                  borderColor: active ? look.active : look.border,
                  borderWidth: active ? 2 : 1.5,
                  opacity: active || pressed ? 1 : 0.88,
                },
                pressed && s.pressed,
              ]}
            >
              <View style={[s.badge, { backgroundColor: look.tint }]}>
                <MaterialCommunityIcons name={look.icon} size={15} color="#FFFFFF" />
              </View>
              <Text style={s.label} numberOfLines={2}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.2,
    color: plantFormColors.text,
    marginTop: 8,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  card: {
    flex: 1,
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 9,
    paddingVertical: 9,
    borderRadius: 16,
  },
  pressed: { opacity: 0.85 },
  badge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    flex: 1,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: "700",
    color: plantFormColors.text,
  },
});
