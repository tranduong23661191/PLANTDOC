import type { Species } from "@/data/species";
import { StyleSheet, Text, View } from "react-native";

export function SpeciesCard({ species }: { species: Species }) {
  return (
    <View style={s.card}>
      <View style={s.emojiBox}>
        <Text style={s.emoji}>{species.emoji ?? "🌱"}</Text>
      </View>
      <View style={s.info}>
        <Text style={s.name} numberOfLines={1}>
          {species.name}
        </Text>
        {!!species.scientificName && (
          <Text style={s.sci} numberOfLines={1}>
            {species.scientificName}
          </Text>
        )}
        <View style={s.metaRow}>
          <Text style={s.meta}>☀️ {species.light}</Text>
          <Text style={s.meta}>💧 {species.water}</Text>
        </View>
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
  emojiBox: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
  },
  emoji: { fontSize: 34 },
  info: { flex: 1, justifyContent: "center", gap: 2 },
  name: { fontSize: 17, fontWeight: "700", color: "#111" },
  sci: { fontSize: 13, color: "#2e7d32", fontStyle: "italic" },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 4 },
  meta: { fontSize: 13, color: "#555" },
});
