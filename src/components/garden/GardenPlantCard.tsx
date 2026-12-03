import { toTime, type Plant } from "@/api/plants";
import { conditionStyle, gardenColors, gardenRadius, gardenShadowSoft } from "@/constants/gardenTheme";
import { conditionLabel } from "@/constants/plant";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  plant: Plant;
  onPress: () => void;
};

// Card cây trong vườn: ảnh bên trái, badge sức khỏe, thông tin chăm sóc
export function GardenPlantCard({ plant, onPress }: Props) {
  const created = toTime(plant.createdAt);
  const dateText = created ? new Date(created).toLocaleDateString("vi-VN") : null;
  const water = Number(plant.wateringDays);
  const tone = conditionStyle[plant.condition ?? "healthy"] ?? conditionStyle.healthy;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Xem chi tiết ${plant.name}`}
      style={({ pressed }) => [s.card, pressed && s.pressed]}
    >
      <View style={s.imageWrap}>
        {plant.imageUrl ? (
          <Image source={{ uri: plant.imageUrl }} style={s.image} contentFit="cover" />
        ) : (
          <View style={[s.image, s.placeholder]}>
            <MaterialCommunityIcons name="sprout" size={34} color={gardenColors.primary} />
          </View>
        )}
        <View style={[s.badge, { backgroundColor: tone.bg }]}>
          <MaterialCommunityIcons name={tone.icon} size={11} color={tone.fg} />
          <Text style={[s.badgeText, { color: tone.fg }]} numberOfLines={1}>
            {conditionLabel(plant.condition)}
          </Text>
        </View>
      </View>

      <View style={s.info}>
        <Text style={s.name} numberOfLines={1}>
          {plant.name}
        </Text>
        {!!plant.species && (
          <Text style={s.species} numberOfLines={1}>
            {plant.species}
          </Text>
        )}

        <View style={s.metaRow}>
          {!!plant.location && (
            <View style={s.metaItem}>
              <MaterialCommunityIcons
                name="map-marker-outline"
                size={13}
                color={gardenColors.secondary}
              />
              <Text style={s.meta} numberOfLines={1}>
                {plant.location}
              </Text>
            </View>
          )}
          {water > 0 && (
            <View style={s.metaItem}>
              <MaterialCommunityIcons
                name="water-outline"
                size={13}
                color={gardenColors.secondary}
              />
              <Text style={s.meta} numberOfLines={1}>
                {water} ngày
              </Text>
            </View>
          )}
        </View>

        {!!plant.note && (
          <Text style={s.note} numberOfLines={1}>
            {plant.note}
          </Text>
        )}
        {dateText && <Text style={s.date}>Thêm ngày {dateText}</Text>}
      </View>

      <MaterialCommunityIcons
        name="chevron-right"
        size={20}
        color="#BCC8BE"
        style={s.chevron}
      />
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10,
    paddingRight: 6,
    borderRadius: gardenRadius.lg,
    backgroundColor: gardenColors.surface,
    borderWidth: 1,
    borderColor: gardenColors.line,
    ...gardenShadowSoft,
  },
  imageWrap: { width: 96, height: 96 },
  image: {
    width: 96,
    height: 96,
    borderRadius: gardenRadius.md,
    backgroundColor: gardenColors.primaryLight,
  },
  placeholder: { alignItems: "center", justifyContent: "center" },
  badge: {
    position: "absolute",
    top: 6,
    left: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: gardenRadius.pill,
    maxWidth: 84,
  },
  badgeText: { fontSize: 9.5, fontWeight: "800" },
  info: { flex: 1, gap: 3, paddingVertical: 2 },
  name: {
    fontSize: 16,
    fontWeight: "800",
    color: gardenColors.text,
    letterSpacing: -0.2,
  },
  species: { fontSize: 12.5, fontStyle: "italic", color: gardenColors.secondary },
  metaRow: { flexDirection: "row", flexWrap: "wrap", columnGap: 10, rowGap: 2 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 3, flexShrink: 1 },
  meta: { fontSize: 12, color: gardenColors.secondary, flexShrink: 1 },
  note: { fontSize: 12, color: gardenColors.mutedOnHero },
  date: { fontSize: 11, color: "#9AA79D" },
  chevron: { marginLeft: 2 },
  pressed: { opacity: 0.82, transform: [{ scale: 0.995 }] },
});
