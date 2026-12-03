import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { usePlants } from "@/hooks/usePlants";
import { syncWateringReminders } from "@/lib/notifications";
import { Button, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function Settings() {
  const { user, logout } = useAuth();
  const { mode, colors, reminderHour, setMode, setHour } = useSettings();
  const { data } = usePlants();

  const changeHour = (next: number) => {
    setHour(next);
    if (data) void syncWateringReminders(data);
  };

  return (
    <ScrollView contentContainerStyle={[s.container, { backgroundColor: colors.bg }]}>
      <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <Text style={[s.cardTitle, { color: colors.ink }]}>Tài khoản</Text>
        <Text style={[s.value, { color: colors.ink }]}>{user?.name}</Text>
        <Text style={{ color: colors.muted }}>{user?.email}</Text>
      </View>

      <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <Text style={[s.cardTitle, { color: colors.ink }]}>Giao diện</Text>
        <View style={s.row}>
          <Pressable
            onPress={() => setMode("light")}
            style={[s.choice, mode === "light" && s.choiceOn]}
          >
            <Text style={[s.choiceText, mode === "light" && s.choiceTextOn]}>Sáng</Text>
          </Pressable>
          <Pressable
            onPress={() => setMode("dark")}
            style={[s.choice, mode === "dark" && s.choiceOn]}
          >
            <Text style={[s.choiceText, mode === "dark" && s.choiceTextOn]}>Tối</Text>
          </Pressable>
        </View>
      </View>

      <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <Text style={[s.cardTitle, { color: colors.ink }]}>Giờ nhắc tưới</Text>
        <Text style={{ color: colors.muted }}>
          Nhắc lúc {reminderHour}:00 ngày đến hạn. Đổi giờ sẽ đặt lại lịch đã bật.
        </Text>
        <View style={s.hourRow}>
          <Button title="-" onPress={() => changeHour(reminderHour - 1)} />
          <Text style={[s.hour, { color: colors.ink }]}>{reminderHour}:00</Text>
          <Button title="+" onPress={() => changeHour(reminderHour + 1)} />
        </View>
      </View>

      <Button title="Đăng xuất" color="#d32f2f" onPress={logout} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    gap: 12,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  card: { borderWidth: 1, borderRadius: 12, padding: 14, gap: 8 },
  cardTitle: { fontSize: 13, fontWeight: "700" },
  value: { fontSize: 18, fontWeight: "700" },
  row: { flexDirection: "row", gap: 8 },
  choice: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#cfd8dc",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  choiceOn: { backgroundColor: "#2e7d32", borderColor: "#2e7d32" },
  choiceText: { color: "#333", fontWeight: "600" },
  choiceTextOn: { color: "#fff" },
  hourRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  hour: { fontSize: 22, fontWeight: "700" },
});
