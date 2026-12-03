import { CenterMessage } from "@/components/CenterMessage";
import { useSpecies } from "@/hooks/useSpecies";
import { errorMessage } from "@/lib/api";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, ScrollView, StyleSheet, Text, View } from "react-native";

function Row({ label, value }: { label: string; value?: string | number }) {
  if (value == null || value === "") return null;
  return (
    <View style={s.row}>
      <Text style={s.label}>{label}</Text>
      <Text style={s.value}>{value}</Text>
    </View>
  );
}

export default function SpeciesDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending, isError, error, refetch } = useSpecies();

  const species = data?.find((sp) => String(sp.id) === String(id));

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/library"));

  if (isPending) return <CenterMessage loading text="Đang tải..." />;
  if (isError && !species) {
    return (
      <CenterMessage
        isError
        text={errorMessage(error)}
        actionTitle="Thử lại"
        onAction={() => refetch()}
      />
    );
  }
  if (!species) {
    return (
      <CenterMessage
        text="Không tìm thấy loại cây này."
        actionTitle="Về thư viện"
        onAction={goBack}
      />
    );
  }

  const addToGarden = () => {
    router.push({
      pathname: "/add-plant",
      params: {
        name: species.name,
        species: species.scientificName ?? species.name,
        location: species.location ?? "",
        wateringDays: String(species.wateringDays),
      },
    });
  };

  return (
    <ScrollView contentContainerStyle={s.container}>
      <View style={s.hero}>
        <Text style={s.emoji}>{species.emoji ?? "🌱"}</Text>
      </View>

      <Text style={s.name}>{species.name}</Text>
      {!!species.scientificName && (
        <Text style={s.sci}>{species.scientificName}</Text>
      )}

      <Row label="Ánh sáng" value={species.light} />
      <Row label="Nhu cầu nước" value={species.water} />
      <Row label="Chu kỳ tưới gợi ý" value={`Mỗi ${species.wateringDays} ngày`} />
      <Row label="Vị trí gợi ý" value={species.location} />
      <Row label="Mô tả" value={species.description} />

      <View style={s.actions}>
        <Button title="Thêm vào vườn của tôi" onPress={addToGarden} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: {
    padding: 20,
    gap: 10,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  hero: {
    height: 160,
    borderRadius: 12,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
  },
  emoji: { fontSize: 80 },
  name: { fontSize: 26, fontWeight: "700", color: "#111", marginTop: 4 },
  sci: { fontSize: 16, color: "#2e7d32", fontStyle: "italic" },
  row: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    gap: 2,
  },
  label: { fontSize: 12, color: "#888", fontWeight: "600" },
  value: { fontSize: 16, color: "#111" },
  actions: { gap: 10, marginTop: 8 },
});
