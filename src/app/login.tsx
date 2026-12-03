import { AuthButton } from "@/components/auth/AuthButton";
import { AuthField } from "@/components/auth/AuthField";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { SocialRow } from "@/components/auth/SocialRow";
import { authColors } from "@/constants/authTheme";
import { useAuth } from "@/context/AuthContext";
import { errorMessage } from "@/lib/api";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const onSubmit = async () => {
    if (!email.trim() || !password) {
      setError("Nhập email và mật khẩu");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await login(email, password); // guard tự chuyển vào app
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthScreen heroRatio={0.42} title="Đăng nhập">
      <View style={s.form}>
        <AuthField
          icon="email-outline"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />

        <AuthField
          ref={passwordRef}
          icon="lock-outline"
          placeholder="Mật khẩu"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          onToggleSecure={() => setShowPassword((v) => !v)}
          secureVisible={showPassword}
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={onSubmit}
        />

        {!!error && (
          <View style={s.errorRow}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={15}
              color={authColors.danger}
            />
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}

        <AuthButton label="Đăng nhập" busy={busy} onPress={onSubmit} />
      </View>

      <Link href="/register" asChild>
        <Pressable style={s.linkRow} accessibilityRole="link">
          <Text style={s.linkMuted}>Chưa có tài khoản? </Text>
          <Text style={s.linkStrong}>Đăng ký</Text>
        </Pressable>
      </Link>

      <SocialRow />
    </AuthScreen>
  );
}

const s = StyleSheet.create({
  form: { gap: 14 },
  errorRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, paddingHorizontal: 4 },
  errorText: { flex: 1, fontSize: 13.5, lineHeight: 19, color: authColors.danger },
  linkRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    marginTop: 4,
  },
  linkMuted: { fontSize: 15, color: authColors.text },
  linkStrong: { fontSize: 15, fontWeight: "800", color: authColors.primaryDark },
});
