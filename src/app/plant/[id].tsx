import { toTime } from "@/api/plants";
import { CenterMessage } from "@/components/CenterMessage";
import { conditionLabel } from "@/constants/plant";
import { useAuth } from "@/context/AuthContext";
import { useWaterPlant } from "@/hooks/useLogs";
import { useDeletePlant } from "@/hooks/usePlantMutations";
import { usePlant } from "@/hooks/usePlants";
import { errorMessage } from "@/lib/api";
import { confirmAsync } from "@/lib/confirm";
import { Image } from "expo-image";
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

export default function PlantDetail() {
  const router = useRouter();
  const { user } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending, isError, error, refetch } = usePlant(id);
  const del = useDeletePlant();
  const water = useWaterPlant();

  // Chỉ cho xem cây của chính mình
  const plant = data && String(data.userId) === String(user?.id) ? data : null;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  if (isPending) return <CenterMessage loading text="Đang tải..." />;
  if (isError && !plant) {
    return (
      <CenterMessage isError text={errorMessage(error)} actionTitle="Thử lại" onAction={() => refetch()} />
    );
  }
  if (!plant) {
    return <CenterMessage text="Không tìm thấy cây này." actionTitle="Về vườn" onAction={goBack} />;
  }

  const onDelete = async () => {
    const ok = await confirmAsync(
      "Xóa cây",
      `Bạn có chắc muốn xóa "${plant.name}"? Hành động này không thể hoàn tác.`,
    );
    if (!ok) return;
    del.mutate(plant.id, { onSuccess: goBack });
  };

  const t = toTime(plant.createdAt);
  const waterDays = Number(plant.wateringDays);
  const last = toTime(plant.lastWatered);
  const busy = del.isPending || water.isPending;

  return (
    <ScrollView contentContainerStyle={s.container}>
      {plant.imageUrl ? (
        <Image source={{ uri: plant.imageUrl }} style={s.image} contentFit="cover" />
      ) : (
        <View style={[s.image, s.placeholder]}>
          <Text style={s.emoji}>🌱</Text>
        </View>
      )}

      <Text style={s.name}>{plant.name}</Text>

      <Row label="Loại cây" value={plant.species} />
      <Row label="Tình trạng" value={conditionLabel(plant.condition)} />
      <Row label="Vị trí" value={plant.location} />
      <Row label="Chu kỳ tưới" value={waterDays > 0 ? `Mỗi ${waterDays} ngày` : undefined} />
      <Row
        label="Tưới lần cuối"
        value={last ? new Date(last).toLocaleString("vi-VN") : "Chưa tưới lần nào"}
      />
      <Row label="Ghi chú" value={plant.note} />
      <Row label="Ngày thêm" value={t ? new Date(t).toLocaleDateString("vi-VN") : undefined} />

      {water.isError && <Text style={s.error}>{errorMessage(water.error)}</Text>}
      {water.isSuccess && <Text style={s.success}>Đã ghi nhận tưới nước vào nhật ký.</Text>}
      {del.isError && <Text style={s.error}>{errorMessage(del.error)}</Text>}

      <View style={s.actions}>
        <Button
          title={water.isPending ? "Đang lưu..." : "Đã tưới nước"}
          color="#2e7d32"
          disabled={busy}
          onPress={() => water.mutate({ plant })}
        />
        <Button
          title="Nhật ký chăm sóc"
          disabled={busy}
          onPress={() =>
            router.push({ pathname: "/logs/[id]", params: { id: String(plant.id) } })
          }
        />
        <Button
          title="Hỏi AI"
          disabled={busy}
          onPress={() =>
            router.push({ pathname: "/chat", params: { plantId: String(plant.id) } })
          }
        />
        <Button
          title="Sửa"
          disabled={busy}
          onPress={() =>
            router.push({ pathname: "/edit-plant/[id]", params: { id: String(plant.id) } })
          }
        />
        <Button
          title={del.isPending ? "Đang xóa..." : "Xóa"}
          color="#d32f2f"
          disabled={busy}
          onPress={onDelete}
        />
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
  image: { width: "100%", aspectRatio: 1.4, borderRadius: 12 },
  placeholder: { backgroundColor: "#e8f5e9", justifyContent: "center", alignItems: "center" },
  emoji: { fontSize: 64 },
  name: { fontSize: 26, fontWeight: "700", color: "#111", marginTop: 4 },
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
  error: { color: "#d32f2f" },
  success: { color: "#2e7d32", fontWeight: "600" },
  actions: { gap: 10, marginTop: 8 },
});