import { gardenColors, gardenRadius, gardenShadowSoft, conditionStyle } from "@/constants/gardenTheme";
import { CONDITION_OPTIONS } from "@/constants/plant";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

type Props = {
  query: string;
  onChangeQuery: (value: string) => void;
  locations: string[];
  location: string | null;
  onChangeLocation: (value: string | null) => void;
  condition: string | null;
  onChangeCondition: (value: string | null) => void;
  open: boolean;
  onToggle: () => void;
};

// Thanh tìm kiếm + bộ lọc vị trí / tình trạng
export function GardenFilters({
  query,
  onChangeQuery,
  locations,
  location,
  onChangeLocation,
  condition,
  onChangeCondition,
  open,
  onToggle,
}: Props) {
  const activeCount = (location ? 1 : 0) + (condition ? 1 : 0);

  return (
    <View style={s.wrap}>
      <View style={s.searchRow}>
        <View style={s.searchBox}>
          <MaterialCommunityIcons name="magnify" size={20} color={gardenColors.secondary} />
          <TextInput
            style={s.input}
            placeholder="Tìm theo tên, loại, vị trí..."
            placeholderTextColor="#9AA79D"
            value={query}
            onChangeText={onChangeQuery}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => onChangeQuery("")}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Xoá nội dung tìm kiếm"
            >
              <MaterialCommunityIcons name="close-circle" size={17} color="#B6C2B8" />
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={onToggle}
          accessibilityRole="button"
          accessibilityLabel="Bật/tắt bộ lọc"
          style={({ pressed }) => [
            s.filterBtn,
            (open || activeCount > 0) && s.filterBtnActive,
            pressed && s.pressed,
          ]}
        >
          <MaterialCommunityIcons
            name="tune-variant"
            size={20}
            color={open || activeCount > 0 ? "#FFFFFF" : gardenColors.primary}
          />
          {activeCount > 0 && <View style={s.filterDot} />}
        </Pressable>
      </View>

      {open && (
        <View style={s.filters}>
          <Text style={s.label}>Vị trí</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.chipRow}
          >
            <Chip
              text="Tất cả"
              active={location == null}
              onPress={() => onChangeLocation(null)}
            />
            {locations.map((item) => (
              <Chip
                key={item}
                text={item}
                active={location === item}
                onPress={() => onChangeLocation(item)}
              />
            ))}
          </ScrollView>

          <Text style={[s.label, s.labelSpaced]}>Tình trạng</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.chipRow}
          >
            <Chip
              text="Tất cả"
              active={condition == null}
              onPress={() => onChangeCondition(null)}
            />
            {CONDITION_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                text={option.label}
                active={condition === option.value}
                dotColor={conditionStyle[option.value]?.fg}
                onPress={() => onChangeCondition(option.value)}
              />
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

function Chip({
  text,
  active,
  dotColor,
  onPress,
}: {
  text: string;
  active: boolean;
  dotColor?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [s.chip, active && s.chipActive, pressed && s.pressed]}
    >
      {active ? (
        <MaterialCommunityIcons name="check" size={13} color="#FFFFFF" />
      ) : (
        !!dotColor && <View style={[s.dot, { backgroundColor: dotColor }]} />
      )}
      <Text style={[s.chipText, active && s.chipTextActive]} numberOfLines={1}>
        {text}
      </Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 16, marginTop: 16 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  searchBox: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: gardenRadius.md,
    backgroundColor: gardenColors.surface,
    borderWidth: 1,
    borderColor: gardenColors.chipBorder,
    ...gardenShadowSoft,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: gardenColors.text,
    paddingVertical: 0,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: gardenRadius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: gardenColors.surface,
    borderWidth: 1,
    borderColor: gardenColors.chipBorder,
    ...gardenShadowSoft,
  },
  filterBtnActive: {
    backgroundColor: gardenColors.primary,
    borderColor: gardenColors.primary,
  },
  filterDot: {
    position: "absolute",
    top: 11,
    right: 11,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: gardenColors.warning,
  },
  filters: { marginTop: 14 },
  label: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: gardenColors.secondary,
    marginBottom: 8,
  },
  labelSpaced: { marginTop: 12 },
  chipRow: { gap: 8, paddingRight: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    height: 36,
    borderRadius: gardenRadius.pill,
    backgroundColor: gardenColors.surface,
    borderWidth: 1,
    borderColor: gardenColors.chipBorder,
  },
  chipActive: {
    backgroundColor: gardenColors.primary,
    borderColor: gardenColors.primary,
  },
  chipText: { fontSize: 12.5, fontWeight: "700", color: gardenColors.text },
  chipTextActive: { color: "#FFFFFF" },
  dot: { width: 7, height: 7, borderRadius: 4 },
  pressed: { opacity: 0.8 },
});
