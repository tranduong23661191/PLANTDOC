import { toTime, type Plant } from "@/api/plants";
import { conditionColor, conditionLabel } from "@/constants/plant";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

export function PlantCard({ plant }: { plant: Plant }) {
  const t = toTime(plant.createdAt);
  const dateText = t ? new Date(t).toLocaleDateString("vi-VN") : null;
  const water = Number(plant.wateringDays);

  return (
    <View style={s.card}>
      {plant.imageUrl ? (
        <Image source={{ uri: plant.imageUrl }} style={s.image} contentFit="cover" />
      ) : (
        <View style={[s.image, s.placeholder]}>
          <Text style={s.emoji}>🌱</Text>
        </View>
      )}
      <View style={s.info}>
        <Text style={s.name} numberOfLines={1}>
          {plant.name}
        </Text>
        <View style={s.badgeRow}>
          <View
            style={[s.badge, { backgroundColor: conditionColor(plant.condition) }]}
          >
            <Text style={s.badgeText}>{conditionLabel(plant.condition)}</Text>
          </View>
        </View>
        {!!plant.species && (
          <Text style={s.species} numberOfLines={1}>
            {plant.species}
          </Text>
        )}
        {!!plant.location && (
          <Text style={s.meta} numberOfLines={1}>
            📍 {plant.location}
          </Text>
        )}
        {water > 0 && <Text style={s.meta}>💧 Tưới mỗi {water} ngày</Text>}
        {!!plant.note && (
          <Text style={s.note} numberOfLines={2}>
            {plant.note}
          </Text>
        )}
        {dateText && <Text style={s.date}>Thêm ngày {dateText}</Text>}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  image: { width: 72, height: 72, borderRadius: 8 },
  placeholder: {
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
  },
  emoji: { fontSize: 32 },
  info: { flex: 1, justifyContent: "center", gap: 2 },
  name: { fontSize: 17, fontWeight: "700", color: "#111" },
  badgeRow: { flexDirection: "row" },
  badge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 11, color: "#fff", fontWeight: "700" },
  species: { fontSize: 14, color: "#2e7d32", fontStyle: "italic" },
  meta: { fontSize: 13, color: "#555" },
  note: { fontSize: 14, color: "#444" },
  date: { fontSize: 12, color: "#888", marginTop: 2 },
});