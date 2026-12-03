import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export type ChipOption = { value: string; label: string };

type Props = {
  label?: string;
  options: ChipOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  allLabel?: string;
};

export function FilterChips({
  label,
  options,
  value,
  onChange,
  allLabel = "Tất cả",
}: Props) {
  return (
    <View style={s.wrap}>
      {!!label && <Text style={s.label}>{label}</Text>}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.row}
      >
        <Chip text={allLabel} active={value == null} onPress={() => onChange(null)} />
        {options.map((o) => (
          <Chip
            key={o.value}
            text={o.label}
            active={value === o.value}
            onPress={() => onChange(o.value)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function Chip({
  text,
  active,
  onPress,
}: {
  text: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.chip, active && s.chipActive, pressed && s.pressed]}
    >
      <Text style={[s.chipText, active && s.chipTextActive]}>{text}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: 12, fontWeight: "700", color: "#666" },
  row: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#cfd8dc",
    backgroundColor: "#fff",
  },
  chipActive: { backgroundColor: "#2e7d32", borderColor: "#2e7d32" },
  chipText: { fontSize: 13, color: "#37474f" },
  chipTextActive: { color: "#fff", fontWeight: "700" },
  pressed: { opacity: 0.7 },
});
