import { plantFormColors, plantFormShadow } from "@/constants/plantFormTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

type Props = {
  label: string;
  busy?: boolean;
  onPress: () => void;
};

// Nút chính dạng pill, icon lá trắng bên trái chữ; khi lưu hiện indicator trong nút.
export function PlantPrimaryButton({ label, busy = false, onPress }: Props) {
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
        <>
          <MaterialCommunityIcons name="leaf" size={19} color="#FFFFFF" />
          <Text style={s.label}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingHorizontal: 24,
    borderRadius: 999,
    backgroundColor: plantFormColors.primaryDark,
    ...plantFormShadow,
  },
  pressed: { opacity: 0.92, transform: [{ scale: 0.995 }] },
  label: {
    fontSize: 16.5,
    fontWeight: "800",
    letterSpacing: 0.2,
    color: "#FFFFFF",
  },
});
