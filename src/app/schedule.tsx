import type { Plant } from "@/api/plants";
import { CenterMessage } from "@/components/CenterMessage";
import { useWaterPlant } from "@/hooks/useLogs";
import { usePlants } from "@/hooks/usePlants";
import { errorMessage } from "@/lib/api";
import {
  ensureNotificationPermission,
  hasNotificationPermission,
  sendTestWateringNotification,
  syncWateringReminders,
} from "@/lib/notifications";
import {
  getPlantSchedule,
  type PlantSchedule,
  type ScheduleBucket,
} from "@/lib/schedule";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useSettings } from "@/context/SettingsContext";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Button,
  Platform,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";

type ScheduleSection = {
  bucket: ScheduleBucket;
  title: string;
  data: PlantSchedule[];
};

const BUCKET_META: Record<ScheduleBucket, { title: string; color: string; bg: string }> = {
  overdue: { title: "Quá hạn", color: "#c62828", bg: "#ffebee" },
  today: { title: "Hôm nay", color: "#ef6c00", bg: "#fff3e0" },
  upcoming: { title: "Sắp tới", color: "#2e7d32", bg: "#e8f5e9" },
};

function dueLabel(item: PlantSchedule): string {
  if (item.daysDiff < 0) return `Quá hạn ${Math.abs(item.daysDiff)} ngày`;
  if (item.daysDiff === 0) return "Đến hạn hôm nay";
  if (item.daysDiff === 1) return "Ngày mai";
  return `Còn ${item.daysDiff} ngày`;
}

function ScheduleRow({
  item,
  pending,
  onWater,
  onOpen,
}: {
  item: PlantSchedule;
  pending: boolean;
  onWater: () => void;
  onOpen: () => void;
}) {
  const meta = BUCKET_META[item.bucket];
  const plant = item.plant;

  return (
    <Pressable
      onPress={onOpen}
      style={({ pressed }) => [
        s.row,
        { borderLeftColor: meta.color },
        pressed && { opacity: 0.75 },
      ]}
    >
      {plant.imageUrl ? (
        <Image source={{ uri: plant.imageUrl }} style={s.image} contentFit="cover" />
      ) : (
        <View style={[s.image, s.placeholder]}>
          <Text style={s.emoji}>🌱</Text>
        </View>
      )}

      <View style={s.rowBody}>
        <Text style={s.name} numberOfLines={1}>
          {plant.name}
        </Text>
        {!!plant.location && (
          <Text style={s.meta} numberOfLines={1}>
            📍 {plant.location}
          </Text>
        )}
        <Text style={[s.due, { color: meta.color }]}>{dueLabel(item)}</Text>
        <Text style={s.meta}>
          Ngày tưới: {item.due.toLocaleDateString("vi-VN")} · Chu kỳ{" "}
          {Number(plant.wateringDays)} ngày
        </Text>
      </View>

      <View style={s.rowAction}>
        <Button
          title={pending ? "Đang lưu..." : "Tưới ngay"}
          color="#2e7d32"
          disabled={pending}
          onPress={onWater}
        />
      </View>
    </Pressable>
  );
}

export default function Schedule() {
  const router = useRouter();
  const { reminderHour } = useSettings();
  const { data, isPending, isError, error, refetch, isRefetching } = usePlants();
  const water = useWaterPlant();

  const [permission, setPermission] = useState<"checking" | "granted" | "denied">(
    Platform.OS === "web" ? "denied" : "checking",
  );
  const [notifyBusy, setNotifyBusy] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState("");

  const plants = useMemo(() => data ?? [], [data]);

  useEffect(() => {
    if (Platform.OS === "web") return;
    let active = true;
    hasNotificationPermission()
      .then((ok) => {
        if (active) setPermission(ok ? "granted" : "denied");
      })
      .catch(() => {
        if (active) setPermission("denied");
      });
    return () => {
      active = false;
    };
  }, []);

  const schedules = useMemo(
    () =>
      plants
        .map((p) => getPlantSchedule(p))
        .filter((x): x is PlantSchedule => x !== null),
    [plants],
  );

  // Quá hạn luôn đứng đầu để người dùng xử lý trước
  const sections = useMemo<ScheduleSection[]>(() => {
    const order: ScheduleBucket[] = ["overdue", "today", "upcoming"];
    return order
      .map((bucket) => ({
        bucket,
        title: BUCKET_META[bucket].title,
        data: schedules
          .filter((item) => item.bucket === bucket)
          .sort((a, b) => a.dueTime - b.dueTime),
      }))
      .filter((section) => section.data.length > 0);
  }, [schedules]);

  const overdueCount = schedules.filter((x) => x.bucket === "overdue").length;
  const todayCount = schedules.filter((x) => x.bucket === "today").length;

  const pendingId = water.isPending ? String(water.variables?.plant.id) : null;

  const enableNotifications = async () => {
    setNotifyBusy(true);
    setNotifyMessage("");
    try {
      const granted = await ensureNotificationPermission();
      setPermission(granted ? "granted" : "denied");
      if (granted) {
        await syncWateringReminders(plants);
        setNotifyMessage("Đã bật nhắc nhở. Lịch được đặt theo ngày tưới kế tiếp.");
      } else {
        setNotifyMessage("Bạn chưa cấp quyền thông báo.");
      }
    } catch (e) {
      setNotifyMessage(errorMessage(e));
    } finally {
      setNotifyBusy(false);
    }
  };

  const testNotification = async () => {
    setNotifyBusy(true);
    setNotifyMessage("");
    try {
      await sendTestWateringNotification();
      setNotifyMessage("Đã đặt thông báo thử. Chờ khoảng 5 giây rồi kiểm tra.");
    } catch (e) {
      setNotifyMessage(errorMessage(e));
    } finally {
      setNotifyBusy(false);
    }
  };

  const openPlant = (plant: Plant) =>
    router.push({ pathname: "/plant/[id]", params: { id: String(plant.id) } });

  if (isPending) return <CenterMessage loading text="Đang tính lịch tưới..." />;
  if (isError && !data) {
    return (
      <CenterMessage
        isError
        text={errorMessage(error)}
        actionTitle="Thử lại"
        onAction={() => refetch()}
      />
    );
  }

  const header = (
    <View style={s.header}>
      <View style={s.summary}>
        <Text style={s.summaryText}>
          {overdueCount > 0
            ? `🔴 ${overdueCount} cây quá hạn · ${todayCount} cây hôm nay`
            : `💧 ${todayCount} cây đến hạn hôm nay · ${schedules.length} cây có lịch`}
        </Text>
      </View>

      <View style={s.notifyCard}>
        <Text style={s.notifyTitle}>Nhắc nhở tưới cây</Text>

        {Platform.OS === "web" ? (
          <Text style={s.muted}>
            Trình duyệt không hỗ trợ thông báo. Hãy kiểm tra trên điện thoại / bản APK.
          </Text>
        ) : permission === "checking" ? (
          <View style={s.inlineBusy}>
            <ActivityIndicator />
            <Text style={s.muted}>Đang kiểm tra quyền...</Text>
          </View>
        ) : permission === "granted" ? (
          <>
            <Text style={s.ok}>Đang bật. Nhắc lúc {reminderHour}:00 ngày tưới kế tiếp.</Text>
            <Button
              title={notifyBusy ? "Đang đặt..." : "Gửi thử thông báo (5 giây)"}
              onPress={testNotification}
              disabled={notifyBusy}
            />
          </>
        ) : (
          <>
            <Text style={s.muted}>
              Bật nhắc nhở để không bỏ lỡ lịch tưới. Trên Android, hãy cho phép báo thức
              chính xác để thông báo đúng giờ.
            </Text>
            <Button
              title={notifyBusy ? "Đang bật..." : "Bật nhắc nhở"}
              onPress={enableNotifications}
              disabled={notifyBusy}
            />
          </>
        )}

        {!!notifyMessage && <Text style={s.notifyMessage}>{notifyMessage}</Text>}
      </View>

      {water.isError && <Text style={s.error}>{errorMessage(water.error)}</Text>}
      {water.isSuccess && (
        <Text style={s.success}>
          Đã tưới {water.data.updated.name}. Cây đã chuyển sang lịch mới.
        </Text>
      )}
    </View>
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => String(item.plant.id)}
      contentContainerStyle={s.container}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <View style={s.emptyBox}>
          <Text style={s.emptyEmoji}>🗓️</Text>
          <Text style={s.muted}>
            {plants.length === 0
              ? "Vườn chưa có cây. Thêm cây để bắt đầu tính lịch tưới."
              : "Chưa có cây nào có lịch tưới. Kiểm tra chu kỳ tưới của cây."}
          </Text>
        </View>
      }
      renderSectionHeader={({ section }) => (
        <Text
          style={[
            s.section,
            {
              color: BUCKET_META[section.bucket].color,
              backgroundColor: BUCKET_META[section.bucket].bg,
            },
          ]}
        >
          {section.title} ({section.data.length})
        </Text>
      )}
      renderItem={({ item }) => (
        <ScheduleRow
          item={item}
          pending={pendingId === String(item.plant.id)}
          onWater={() => water.mutate({ plant: item.plant })}
          onOpen={() => openPlant(item.plant)}
        />
      )}
      stickySectionHeadersEnabled={false}
      refreshing={isRefetching}
      onRefresh={() => refetch()}
    />
  );
}

const s = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
    flexGrow: 1,
  },
  header: { gap: 10, marginBottom: 4 },
  summary: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 12,
  },
  summaryText: { fontSize: 15, fontWeight: "700", color: "#111" },
  notifyCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 12,
    gap: 8,
  },
  notifyTitle: { fontSize: 15, fontWeight: "700", color: "#111" },
  notifyMessage: { fontSize: 13, color: "#2e7d32" },
  inlineBusy: { flexDirection: "row", alignItems: "center", gap: 8 },
  ok: { color: "#2e7d32", fontWeight: "600" },
  muted: { color: "#666" },
  error: { color: "#d32f2f" },
  success: { color: "#2e7d32", fontWeight: "600" },
  section: {
    fontSize: 13,
    fontWeight: "700",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginTop: 14,
    marginBottom: 6,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderLeftWidth: 5,
    padding: 10,
    marginBottom: 8,
  },
  image: { width: 60, height: 60, borderRadius: 8 },
  placeholder: {
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
  },
  emoji: { fontSize: 28 },
  rowBody: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: "700", color: "#111" },
  meta: { fontSize: 12, color: "#666" },
  due: { fontSize: 14, fontWeight: "700" },
  rowAction: { width: 104 },
  emptyBox: { alignItems: "center", gap: 8, paddingVertical: 32 },
  emptyEmoji: { fontSize: 48 },
});
