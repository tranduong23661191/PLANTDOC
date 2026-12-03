import type { PickedImage } from "@/api/cloudinary";
import type { CareLog } from "@/api/logs";
import { toTime } from "@/api/plants";
import { CenterMessage } from "@/components/CenterMessage";
import { useAuth } from "@/context/AuthContext";
import { useCreateLog, useLogs } from "@/hooks/useLogs";
import { usePlant } from "@/hooks/usePlants";
import { errorMessage } from "@/lib/api";
import { pickImageFromLibrary } from "@/lib/pickImage";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Button,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type LogSection = {
  title: string;
  data: CareLog[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function dayKey(iso: string): string {
  const d = new Date(toTime(iso));
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function dayLabel(iso: string): string {
  const d = new Date(toTime(iso));
  const diff = Math.round((startOfDay(new Date()) - startOfDay(d)) / DAY_MS);
  if (diff === 0) return "Hôm nay";
  if (diff === 1) return "Hôm qua";
  return d.toLocaleDateString("vi-VN");
}

function timeLabel(iso: string): string {
  const t = toTime(iso);
  if (!t) return "";
  return new Date(t).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Log đã sắp mới nhất trước, nên Map giữ thứ tự ngày mới nhất trước
function groupByDay(logs: CareLog[]): LogSection[] {
  const map = new Map<string, LogSection>();
  for (const log of logs) {
    const key = dayKey(log.createdAt);
    const found = map.get(key);
    if (found) found.data.push(log);
    else map.set(key, { title: dayLabel(log.createdAt), data: [log] });
  }
  return [...map.values()];
}

function LogRow({ log }: { log: CareLog }) {
  const watered = log.type === "watered";
  const diagnosis = log.type === "diagnosis";
  const severity =
    log.aiResult?.severity === "high"
      ? "Cao"
      : log.aiResult?.severity === "medium"
        ? "Trung bình"
        : log.aiResult?.severity === "low"
          ? "Nhẹ"
          : "";
  return (
    <View style={s.logRow}>
      <View style={[s.iconBox, watered ? s.iconWater : diagnosis ? s.iconDx : s.iconNote]}>
        <Text style={s.icon}>{watered ? "💧" : diagnosis ? "🩺" : "📝"}</Text>
      </View>
      <View style={s.logBody}>
        <Text style={s.logTime}>{timeLabel(log.createdAt)}</Text>
        {diagnosis && <Text style={s.dxLabel}>Chẩn đoán{severity ? ` · ${severity}` : ""}</Text>}
        {!!log.note && <Text style={s.logNote}>{log.note}</Text>}
        {!!log.aiResult?.cause && <Text style={s.meta}>{log.aiResult.cause}</Text>}
        {log.aiResult?.treatment.map((step) => (
          <Text key={step} style={s.meta}>
            • {step}
          </Text>
        ))}
        {!!log.imageUrl && (
          <Image source={{ uri: log.imageUrl }} style={s.logImage} contentFit="cover" />
        )}
      </View>
    </View>
  );
}

export default function CareLogs() {
  const router = useRouter();
  const { user } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const plantQuery = usePlant(id);
  const logsQuery = useLogs(id);
  const create = useCreateLog();

  const [note, setNote] = useState("");
  const [image, setImage] = useState<PickedImage | null>(null);
  const [localError, setLocalError] = useState("");

  // Chỉ cho xem nhật ký của cây thuộc về chính mình
  const plant =
    plantQuery.data && String(plantQuery.data.userId) === String(user?.id)
      ? plantQuery.data
      : null;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  if (plantQuery.isPending || logsQuery.isPending) {
    return <CenterMessage loading text="Đang tải nhật ký..." />;
  }
  if (plantQuery.isError && !plant) {
    return (
      <CenterMessage
        isError
        text={errorMessage(plantQuery.error)}
        actionTitle="Thử lại"
        onAction={() => plantQuery.refetch()}
      />
    );
  }
  if (!plant) {
    return <CenterMessage text="Không tìm thấy cây này." actionTitle="Về vườn" onAction={goBack} />;
  }

  const sections = groupByDay(logsQuery.data ?? []);

  const chooseImage = async () => {
    const picked = await pickImageFromLibrary();
    if (picked) setImage(picked);
  };

  const save = () => {
    if (!note.trim() && !image) {
      setLocalError("Nhập ghi chú hoặc chọn ảnh trước khi lưu");
      return;
    }
    setLocalError("");
    create.mutate(
      {
        plantId: String(plant.id),
        userId: String(plant.userId),
        note: note.trim(),
        image,
      },
      {
        onSuccess: () => {
          setNote("");
          setImage(null);
        },
      },
    );
  };

  const header = (
    <View style={s.header}>
      <Text style={s.plantName}>{plant.name}</Text>
      <Text style={s.muted}>Thêm ghi chú hoặc ảnh cho lần chăm sóc này</Text>

      <TextInput
        style={s.input}
        placeholder="VD: Tưới 200ml, tỉa lá vàng..."
        placeholderTextColor="#999"
        value={note}
        onChangeText={setNote}
        editable={!create.isPending}
        multiline
      />

      {image ? (
        <View style={s.previewBox}>
          <Image source={{ uri: image.uri }} style={s.preview} contentFit="cover" />
          <Button
            title="Bỏ ảnh"
            color="#757575"
            onPress={() => setImage(null)}
            disabled={create.isPending}
          />
        </View>
      ) : (
        <Button title="Chọn ảnh kèm" onPress={chooseImage} disabled={create.isPending} />
      )}

      {!!(localError || create.isError) && (
        <Text style={s.error}>{localError || errorMessage(create.error)}</Text>
      )}

      {create.isPending ? (
        <View style={s.busy}>
          <ActivityIndicator />
          <Text style={s.muted}>
            {image ? "Đang tải ảnh và lưu ghi chú..." : "Đang lưu ghi chú..."}
          </Text>
        </View>
      ) : (
        <Button title="Lưu ghi chú" onPress={save} />
      )}

      {logsQuery.isError && <Text style={s.error}>{errorMessage(logsQuery.error)}</Text>}

      <Text style={s.listTitle}>Dòng thời gian</Text>
    </View>
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={s.container}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <Text style={s.empty}>
          Chưa có nhật ký. Bấm &quot;Đã tưới nước&quot; ở chi tiết cây hoặc thêm ghi chú bên trên.
        </Text>
      }
      renderSectionHeader={({ section }) => <Text style={s.section}>{section.title}</Text>}
      renderItem={({ item }) => <LogRow log={item} />}
      stickySectionHeadersEnabled={false}
      refreshing={logsQuery.isRefetching}
      onRefresh={() => logsQuery.refetch()}
    />
  );
}

const s = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  header: { gap: 10, marginBottom: 8 },
  plantName: { fontSize: 24, fontWeight: "700", color: "#111" },
  muted: { color: "#666" },
  input: {
    borderWidth: 1,
    borderColor: "#bbb",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 84,
    textAlignVertical: "top",
    backgroundColor: "#fff",
    color: "#000",
  },
  previewBox: { alignItems: "center", gap: 8 },
  preview: { width: 160, height: 160, borderRadius: 12 },
  busy: { alignItems: "center", gap: 8, marginTop: 4 },
  error: { color: "#d32f2f" },
  listTitle: { fontSize: 16, fontWeight: "700", color: "#333", marginTop: 12 },
  section: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2e7d32",
    backgroundColor: "#e8f5e9",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginTop: 12,
    marginBottom: 6,
    overflow: "hidden",
  },
  empty: { color: "#666", textAlign: "center", paddingVertical: 24 },
  logRow: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 12,
    marginBottom: 8,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  iconWater: { backgroundColor: "#e3f2fd" },
  iconNote: { backgroundColor: "#fff8e1" },
  iconDx: { backgroundColor: "#fdecea" },
  dxLabel: { fontSize: 12, fontWeight: "700", color: "#c62828" },
  meta: { fontSize: 13, color: "#555" },
  icon: { fontSize: 18 },
  logBody: { flex: 1, gap: 4 },
  logTime: { fontSize: 12, color: "#888", fontWeight: "600" },
  logNote: { fontSize: 15, color: "#111" },
  logImage: { width: "100%", aspectRatio: 1.6, borderRadius: 8, marginTop: 4 },
});
