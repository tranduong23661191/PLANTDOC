import { usePlants } from "@/hooks/usePlants";
import { hasNotificationPermission, syncWateringReminders } from "@/lib/notifications";
import { useEffect } from "react";
import { Platform } from "react-native";

// Tự hủy & đặt lại thông báo mỗi khi danh sách cây thay đổi
// (thêm / sửa / xóa / tưới đều invalidate query ["plants"])
export function useWateringReminders() {
  const { data: plants } = usePlants();

  useEffect(() => {
    if (Platform.OS === "web" || !plants) return;

    let active = true;
    (async () => {
      try {
        // Chỉ đồng bộ khi người dùng đã cấp quyền, không tự bật hộp thoại
        if (!(await hasNotificationPermission())) return;
        if (!active) return;
        await syncWateringReminders(plants);
      } catch {
        // Lỗi thông báo không được làm hỏng luồng chính của app
      }
    })();

    return () => {
      active = false;
    };
  }, [plants]);
}
