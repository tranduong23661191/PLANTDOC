import type { Diagnosis } from "@/api/diagnosisJson";
import { GeminiError, diagnoseLeaf } from "@/api/gemini";
import { useSaveDiagnosis } from "@/hooks/useLogs";
import { usePlants } from "@/hooks/usePlants";
import { pickImageFromLibrary, takePlantPhoto } from "@/lib/pickImage";
import type { PickedImage } from "@/api/cloudinary";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Button,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const SEVERITY_LABEL = { low: "Nhẹ", medium: "Trung bình", high: "Cao" } as const;

function ResultCard({ result }: { result: Diagnosis }) {
  return (
    <View style={s.card}>
      <Text style={s.disease}>{result.disease}</Text>
      <Text style={s.meta}>
        Mức độ: {SEVERITY_LABEL[result.severity]} · Độ tin cậy{" "}
        {Math.round(result.confidence * 100)}%
      </Text>
      <Text style={s.cause}>{result.cause}</Text>
      <Text style={s.stepsTitle}>Các bước điều trị</Text>
      {result.treatment.map((step, index) => (
        <Text key={`${index}-${step}`} style={s.step}>
          {index + 1}. {step}
        </Text>
      ))}
    </View>
  );
}

export default function Doctor() {
  const router = useRouter();
  const params = useLocalSearchParams<{ plantId?: string }>();
  const { data: plants } = usePlants();
  const save = useSaveDiagnosis();

  const [image, setImage] = useState<PickedImage | null>(null);
  const [plantId, setPlantId] = useState<string | null>(params.plantId ?? null);
  const [result, setResult] = useState<Diagnosis | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  const plant = (plants ?? []).find((item) => String(item.id) === plantId) ?? null;

  const choose = async (source: "camera" | "library") => {
    setError("");
    setSaved("");
    try {
      const picked = source === "camera" ? await takePlantPhoto() : await pickImageFromLibrary();
      if (!picked) return;
      setImage(picked);
      setResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không mở được ảnh.");
    }
  };

  const diagnose = async () => {
    if (!image) {
      setError("Chụp hoặc chọn ảnh lá trước khi chẩn đoán.");
      return;
    }
    setBusy(true);
    setError("");
    setSaved("");
    try {
      const next = await diagnoseLeaf(image.uri);
      setResult(next);
    } catch (e) {
      if (e instanceof GeminiError) setError(e.message);
      else setError("Không chẩn đoán được. Thử lại sau.");
    } finally {
      setBusy(false);
    }
  };

  const saveLog = () => {
    if (!result) return;
    if (!plant) {
      setError("Chọn một cây trước khi lưu vào nhật ký.");
      return;
    }
    setError("");
    save.mutate(
      { plant, result, image },
      {
        onSuccess: () => {
          setSaved(
            result.severity === "high"
              ? "Đã lưu chẩn đoán và chuyển tình trạng cây sang Có bệnh."
              : "Đã lưu chẩn đoán vào nhật ký.",
          );
        },
        onError: (e) => setError(e instanceof Error ? e.message : "Không lưu được nhật ký."),
      },
    );
  };

  return (
    <ScrollView contentContainerStyle={s.container}>
      <Text style={s.lead}>Chụp lá hoặc chọn ảnh có sẵn. Cây là tùy chọn khi chẩn đoán.</Text>

      {image ? (
        <Image source={{ uri: image.uri }} style={s.photo} contentFit="cover" />
      ) : (
        <View style={[s.photo, s.photoEmpty]}>
          <Text style={s.muted}>Chưa có ảnh lá</Text>
        </View>
      )}

      <View style={s.row}>
        <View style={s.flex}>
          <Button title="Chụp ảnh" onPress={() => choose("camera")} disabled={busy} />
        </View>
        <View style={s.flex}>
          <Button title="Chọn ảnh" onPress={() => choose("library")} disabled={busy} />
        </View>
      </View>

      <Text style={s.label}>Cây (tùy chọn)</Text>
      <View style={s.chips}>
        <Pressable
          onPress={() => setPlantId(null)}
          style={[s.chip, plantId == null && s.chipOn]}
        >
          <Text style={[s.chipText, plantId == null && s.chipTextOn]}>Không chọn</Text>
        </Pressable>
        {(plants ?? []).map((item) => {
          const on = String(item.id) === plantId;
          return (
            <Pressable
              key={String(item.id)}
              onPress={() => setPlantId(String(item.id))}
              style={[s.chip, on && s.chipOn]}
            >
              <Text style={[s.chipText, on && s.chipTextOn]}>{item.name}</Text>
            </Pressable>
          );
        })}
      </View>

      {busy ? (
        <View style={s.busy}>
          <ActivityIndicator size="large" color="#2e7d32" />
          <Text style={s.muted}>Đang chẩn đoán...</Text>
        </View>
      ) : (
        <Button title="Chẩn đoán" onPress={diagnose} color="#2e7d32" />
      )}

      {!!error && <Text style={s.error}>{error}</Text>}
      {result && <ResultCard result={result} />}

      {result &&
        (save.isPending ? (
          <ActivityIndicator color="#2e7d32" />
        ) : (
          <Button title="Lưu vào nhật ký" onPress={saveLog} />
        ))}
      {!!saved && <Text style={s.ok}>{saved}</Text>}
      {!!saved && plant && (
        <Button
          title="Xem nhật ký"
          onPress={() =>
            router.push({ pathname: "/logs/[id]", params: { id: String(plant.id) } })
          }
        />
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
    paddingBottom: 40,
  },
  lead: { color: "#444", fontSize: 15 },
  photo: { width: "100%", aspectRatio: 1.3, borderRadius: 12 },
  photoEmpty: { backgroundColor: "#e8f5e9", alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", gap: 8 },
  flex: { flex: 1 },
  label: { fontSize: 13, fontWeight: "700", color: "#555" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: "#cfd8dc",
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipOn: { backgroundColor: "#2e7d32", borderColor: "#2e7d32" },
  chipText: { color: "#37474f" },
  chipTextOn: { color: "#fff", fontWeight: "700" },
  busy: { alignItems: "center", gap: 8 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 14,
    gap: 6,
  },
  disease: { fontSize: 22, fontWeight: "700", color: "#111" },
  meta: { color: "#2e7d32", fontWeight: "700" },
  cause: { color: "#333", fontSize: 15 },
  stepsTitle: { marginTop: 6, fontWeight: "700", color: "#111" },
  step: { color: "#333", fontSize: 15 },
  error: { color: "#d32f2f" },
  ok: { color: "#2e7d32", fontWeight: "600" },
  muted: { color: "#666" },
});
