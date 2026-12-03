import { AuthProvider, useAuth } from "@/context/AuthContext";
import { SettingsProvider, useSettings } from "@/context/SettingsContext";
import { useWateringReminders } from "@/hooks/useWateringReminders";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { router, Stack } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Platform, View } from "react-native";

const queryClient = new QueryClient();

// Bấm vào thông báo nhắc tưới -> mở đúng chi tiết cây
function useNotificationObserver() {
  useEffect(() => {
    if (Platform.OS === "web") return;

    const redirect = (response: Notifications.NotificationResponse) => {
      const plantId = response.notification.request.content.data?.plantId;
      if (typeof plantId === "string" || typeof plantId === "number") {
        router.push({ pathname: "/plant/[id]", params: { id: String(plantId) } });
      }
      Notifications.clearLastNotificationResponse();
    };

    const last = Notifications.getLastNotificationResponse();
    if (last) redirect(last);

    const subscription = Notifications.addNotificationResponseReceivedListener(redirect);
    return () => subscription.remove();
  }, []);
}

function RootNavigator() {
  const { user, loading } = useAuth();
  const { colors } = useSettings();

  useWateringReminders();
  useNotificationObserver();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        headerTitleStyle: { color: colors.ink },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="index" />
        <Stack.Screen
          name="add-plant"
          options={{ headerShown: true, title: "Thêm cây", headerBackTitle: "Vườn" }}
        />
        <Stack.Screen
          name="plant/[id]"
          options={{ headerShown: true, title: "Chi tiết cây", headerBackTitle: "Vườn" }}
        />
        <Stack.Screen
          name="edit-plant/[id]"
          options={{ headerShown: true, title: "Sửa cây", headerBackTitle: "Chi tiết" }}
        />
        <Stack.Screen
          name="library"
          options={{ headerShown: true, title: "Thư viện cây", headerBackTitle: "Vườn" }}
        />
        <Stack.Screen
          name="species/[id]"
          options={{ headerShown: true, title: "Loại cây", headerBackTitle: "Thư viện" }}
        />
        <Stack.Screen
          name="logs/[id]"
          options={{ headerShown: true, title: "Nhật ký chăm sóc", headerBackTitle: "Chi tiết" }}
        />
        <Stack.Screen
          name="schedule"
          options={{ headerShown: true, title: "Lịch chăm sóc", headerBackTitle: "Vườn" }}
        />
        <Stack.Screen
          name="doctor"
          options={{ headerShown: true, title: "Chẩn đoán", headerBackTitle: "Vườn" }}
        />
        <Stack.Screen
          name="chat"
          options={{ headerShown: true, title: "Hỏi AI", headerBackTitle: "Chi tiết" }}
        />
        <Stack.Screen
          name="stats"
          options={{ headerShown: true, title: "Thống kê", headerBackTitle: "Vườn" }}
        />
        <Stack.Screen
          name="settings"
          options={{ headerShown: true, title: "Cài đặt", headerBackTitle: "Vườn" }}
        />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SettingsProvider>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </SettingsProvider>
    </QueryClientProvider>
  );
}