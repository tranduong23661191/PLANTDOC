import { askPlantExpert, GeminiError, type ChatTurn } from "@/api/gemini";
import { toTime } from "@/api/plants";
import { useAuth } from "@/context/AuthContext";
import { usePlant } from "@/hooks/usePlants";
import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Button,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function Chat() {
  const { user } = useAuth();
  const { plantId } = useLocalSearchParams<{ plantId?: string }>();
  const { data } = usePlant(plantId);
  const plant = data && String(data.userId) === String(user?.id) ? data : null;

  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const list = useRef<FlatList<ChatTurn>>(null);

  const lastWatered = plant?.lastWatered
    ? new Date(toTime(plant.lastWatered)).toISOString()
    : undefined;

  const send = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    const history: ChatTurn[] = [...messages, { role: "user", text }];
    setMessages(history);
    setDraft("");
    setError("");
    setBusy(true);
    try {
      const reply = await askPlantExpert(
        history,
        plant
          ? { name: plant.name, species: plant.species, lastWatered }
          : null,
      );
      setMessages([...history, { role: "model", text: reply }]);
    } catch (e) {
      setMessages(messages);
      setDraft(text);
      setError(e instanceof GeminiError ? e.message : "Không gửi được câu hỏi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={s.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={88}
    >
      <View style={s.context}>
        <Text style={s.contextTitle}>{plant ? plant.name : "Chưa chọn cây"}</Text>
        <Text style={s.contextMeta}>
          {plant
            ? `${plant.species || "Chưa rõ loại"} · Tưới cuối: ${
                lastWatered
                  ? new Date(lastWatered).toLocaleDateString("vi-VN")
                  : "chưa có"
              }`
            : "Mở chat từ chi tiết cây để AI biết cây nào."}
        </Text>
      </View>

      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(_, index) => String(index)}
        contentContainerStyle={s.list}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <Text style={s.empty}>Hỏi ví dụ: cây này bị vàng lá thì sao</Text>
        }
        renderItem={({ item }) => (
          <View style={[s.bubble, item.role === "user" ? s.user : s.model]}>
            <Text style={[s.bubbleText, item.role === "user" && s.userText]}>{item.text}</Text>
          </View>
        )}
      />

      {busy && (
        <View style={s.busy}>
          <ActivityIndicator color="#2e7d32" />
          <Text style={s.contextMeta}>Đang trả lời...</Text>
        </View>
      )}
      {!!error && <Text style={s.error}>{error}</Text>}

      <View style={s.composer}>
        <TextInput
          style={s.input}
          value={draft}
          onChangeText={setDraft}
          placeholder="Hỏi về cây này..."
          placeholderTextColor="#90a4ae"
          editable={!busy}
          onSubmitEditing={send}
        />
        <Button title="Gửi" onPress={send} disabled={busy || !draft.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f5f5f5" },
  context: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  contextTitle: { fontSize: 16, fontWeight: "700", color: "#111" },
  contextMeta: { color: "#666", marginTop: 2 },
  list: { padding: 16, gap: 8, flexGrow: 1 },
  empty: { color: "#666", textAlign: "center", marginTop: 24 },
  bubble: { maxWidth: "85%", borderRadius: 12, padding: 12 },
  user: { alignSelf: "flex-end", backgroundColor: "#2e7d32" },
  model: { alignSelf: "flex-start", backgroundColor: "#fff", borderWidth: 1, borderColor: "#e0e0e0" },
  bubbleText: { color: "#111", fontSize: 15 },
  userText: { color: "#fff" },
  busy: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16 },
  error: { color: "#d32f2f", paddingHorizontal: 16 },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#cfd8dc",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "#fff",
    color: "#000",
  },
});
