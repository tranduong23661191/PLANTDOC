import { authColors, authRadius, authShadow } from "@/constants/authTheme";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

type Props = {
  label: string;
  busy?: boolean;
  onPress: () => void;
};

// Nút chính dạng pill: indicator nằm trong nút, disable khi đang gọi API
export function AuthButton({ label, busy = false, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: busy, busy }}
      style={({ pressed }) => [s.btn, pressed && !busy && s.pressed]}
    >
      {busy ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={s.label}>{label}</Text>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: {
    height: 52,
    borderRadius: authRadius.pill,
    backgroundColor: authColors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
    ...authShadow,
  },
  label: {
    fontSize: 15.5,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#FFFFFF",
    textTransform: "uppercase",
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.995 }] },
});
