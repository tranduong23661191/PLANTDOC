import { type Plant } from "@/api/plants";
import { getPlantSchedule, wateringReminderTime } from "@/lib/schedule";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications/build/NotificationChannelManager.types";
import { IosAuthorizationStatus } from "expo-notifications/build/NotificationPermissions.types";
import { Platform } from "react-native";

export const WATERING_CHANNEL_ID = "watering";
const ID_PREFIX = "watering-";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export function wateringNotificationId(plantId: string | number): string {
  return `${ID_PREFIX}${plantId}`;
}

export async function registerForPush() {
  if (Platform.OS === "web" || !Device.isDevice) return null; // simulator không có push token

  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing !== "granted") {
    status = (await Notifications.requestPermissionsAsync()).status;
  }
  if (status !== "granted") return null;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const token = await Notifications.getExpoPushTokenAsync({ projectId });
  return token.data;
}

// Tạo kênh Android trước khi xin quyền (Android 13 chỉ hiện hộp thoại khi có kênh)
async function ensureChannel(): Promise<void> {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(WATERING_CHANNEL_ID, {
    name: "Nhắc tưới cây",
    description: "Nhắc khi cây đến lịch tưới",
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#2e7d32",
    sound: "default",
  });
}

export async function hasNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const settings = await Notifications.getPermissionsAsync();
  return (
    settings.granted ||
    settings.ios?.status === IosAuthorizationStatus.PROVISIONAL
  );
}

// Xin quyền thông báo + quyền báo thức chính xác (Android 12+)
export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;

  await ensureChannel();

  const current = await Notifications.getPermissionsAsync();
  let granted =
    current.granted ||
    current.ios?.status === IosAuthorizationStatus.PROVISIONAL;

  if (!granted) {
    const requested = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: true, allowSound: true },
    });
    granted =
      requested.granted ||
      requested.ios?.status === IosAuthorizationStatus.PROVISIONAL;
  }
  if (!granted) return false;

  if (Platform.OS === "android") {
    try {
      const exact = await Notifications.getExactAlarmPermissionsAsync();
      if (!exact.granted) {
        await Notifications.requestExactAlarmPermissionsAsync();
      }
    } catch {
      // Bản build chưa khai báo SCHEDULE_EXACT_ALARM -> dùng nhắc gần đúng
    }
  }

  return true;
}

export async function cancelWateringReminder(plantId: string | number): Promise<void> {
  if (Platform.OS === "web") return;
  await Notifications.cancelScheduledNotificationAsync(wateringNotificationId(plantId)).catch(
    () => {},
  );
}

async function scheduleOne(plant: Plant, now: Date): Promise<void> {
  const id = wateringNotificationId(plant.id);
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});

  const item = getPlantSchedule(plant, now);
  if (!item) return;

  const dueText =
    item.daysDiff < 0
      ? `đã quá hạn tưới ${Math.abs(item.daysDiff)} ngày`
      : item.daysDiff === 0
        ? "cần được tưới hôm nay"
        : `sẽ đến lịch tưới vào ${item.due.toLocaleDateString("vi-VN")}`;

  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: {
      title: "Nhắc tưới cây 🌿",
      body: `${plant.name} ${dueText}.`,
      data: { plantId: String(plant.id), url: `/plant/${plant.id}` },
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: wateringReminderTime(item.due, now),
      channelId: WATERING_CHANNEL_ID,
    },
  });
}

// Chạy tuần tự để các lần đồng bộ không hủy lịch của nhau
let syncQueue: Promise<void> = Promise.resolve();

async function syncNow(plants: Plant[]): Promise<void> {
  if (Platform.OS === "web") return;
  if (!(await hasNotificationPermission())) return;

  await ensureChannel();

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(ID_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier).catch(() => {})),
  );

  const now = new Date();
  for (const plant of plants) {
    await scheduleOne(plant, now).catch(() => {});
  }
}

// Hủy toàn bộ lịch cũ rồi đặt lại theo danh sách cây hiện tại
export function syncWateringReminders(plants: Plant[]): Promise<void> {
  syncQueue = syncQueue.then(() => syncNow(plants)).catch(() => {});
  return syncQueue;
}

// Nút thử: thông báo sau 5 giây, dùng để nghiệm thu trên APK
export async function sendTestWateringNotification(): Promise<void> {
  if (Platform.OS === "web") {
    throw new Error("Thông báo chỉ hoạt động trên điện thoại.");
  }
  const granted = await ensureNotificationPermission();
  if (!granted) throw new Error("Bạn chưa cấp quyền thông báo.");

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "PlantDoc thử thông báo 🌿",
      body: "Nếu bạn thấy thông báo này, nhắc tưới cây đã hoạt động.",
      data: { test: true },
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(Date.now() + 5000),
      channelId: WATERING_CHANNEL_ID,
    },
  });
}
