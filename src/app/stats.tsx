import { fetchLogs } from "@/api/logs";
import { toTime } from "@/api/plants";
import { getPlantSchedule } from "@/lib/schedule";
import { usePlants } from "@/hooks/usePlants";
import { useQueries } from "@tanstack/react-query";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export default function Stats() {
  const { data, isPending } = usePlants();
  const plants = data ?? [];

  const logQueries = useQueries({
    queries: plants.map((plant) => ({
      queryKey: ["logs", String(plant.id)],
      queryFn: () => fetchLogs(String(plant.id)),
    })),
  });

  const logs = logQueries.flatMap((query) => query.data ?? []);
  const logsLoading = plants.length > 0 && logQueries.some((query) => query.isPending);

  const schedules = plants
    .map((plant) => getPlantSchedule(plant))
    .filter((item) => item !== null);
  const onTime = schedules.filter((item) => item.bucket !== "overdue").length;
  const rate = schedules.length === 0 ? 0 : Math.round((onTime / schedules.length) * 100);
  const diagnoses = logs.filter((log) => log.type === "diagnosis").length;

  const today = startOfDay(new Date());
  const days = Array.from({ length: 7 }, (_, index) => {
    const time = today - (6 - index) * DAY_MS;
    const date = new Date(time);
    const count = logs.filter((log) => {
      const stamp = toTime(log.createdAt);
      return stamp > 0 && startOfDay(new Date(stamp)) === time;
    }).length;
    return {
      key: String(time),
      label: `${date.getDate()}/${date.getMonth() + 1}`,
      count,
    };
  });
  const max = Math.max(1, ...days.map((day) => day.count));

  if (isPending || logsLoading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text style={s.muted}>Đang tính thống kê...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.container}>
      <View style={s.grid}>
        <View style={s.stat}>
          <Text style={s.number}>{plants.length}</Text>
          <Text style={s.caption}>Tổng số cây</Text>
        </View>
        <View style={s.stat}>
          <Text style={s.number}>{rate}%</Text>
          <Text style={s.caption}>Tưới đúng hạn</Text>
        </View>
        <View style={s.stat}>
          <Text style={s.number}>{diagnoses}</Text>
          <Text style={s.caption}>Lần chẩn đoán</Text>
        </View>
      </View>

      <Text style={s.section}>Nhật ký 7 ngày gần nhất</Text>
      <View style={s.chart}>
        {days.map((day) => (
          <View key={day.key} style={s.col}>
            <Text style={s.count}>{day.count}</Text>
            <View style={s.track}>
              <View style={[s.bar, { height: Math.round((day.count / max) * 120) }]} />
            </View>
            <Text style={s.day}>{day.label}</Text>
          </View>
        ))}
      </View>
      <Text style={s.note}>
        Tỉ lệ đúng hạn = số cây chưa quá hạn chia cho số cây có chu kỳ tưới.
      </Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: {
    padding: 20,
    gap: 16,
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  grid: { flexDirection: "row", gap: 8 },
  stat: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 12,
    gap: 4,
  },
  number: { fontSize: 28, fontWeight: "700", color: "#1b5e20" },
  caption: { color: "#555", fontSize: 13 },
  section: { fontSize: 16, fontWeight: "700", color: "#111" },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 12,
  },
  col: { flex: 1, alignItems: "center", gap: 4 },
  track: { height: 120, justifyContent: "flex-end" },
  bar: { width: 16, backgroundColor: "#2e7d32", borderRadius: 4, minHeight: 2 },
  count: { fontSize: 12, color: "#333", fontWeight: "700" },
  day: { fontSize: 11, color: "#666" },
  note: { color: "#666", fontSize: 13 },
  muted: { color: "#666" },
});
