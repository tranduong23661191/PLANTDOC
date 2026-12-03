import { ActivityIndicator, Button, StyleSheet, Text, View } from "react-native";

type Props = {
  loading?: boolean;
  text?: string;
  isError?: boolean;
  actionTitle?: string;
  onAction?: () => void;
};

export function CenterMessage({ loading, text, isError, actionTitle, onAction }: Props) {
  return (
    <View style={s.center}>
      {loading && <ActivityIndicator size="large" />}
      {!!text && <Text style={[s.text, isError && s.error]}>{text}</Text>}
      {!!actionTitle && !!onAction && <Button title={actionTitle} onPress={onAction} />}
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12, padding: 24 },
  text: { color: "#666", textAlign: "center" },
  error: { color: "#d32f2f" },
});