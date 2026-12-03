import { AuthButton } from "@/components/auth/AuthButton";
import { AuthField } from "@/components/auth/AuthField";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { SocialRow } from "@/components/auth/SocialRow";
import { authColors } from "@/constants/authTheme";
import { useAuth } from "@/context/AuthContext";
import { createUser, errorMessage, findUserByEmail } from "@/lib/api";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { setSession } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);

  const validate = (): string => {
    if (!name.trim()) return "Vui lòng nhập tên";
    if (!EMAIL_RE.test(email.trim())) return "Email không hợp lệ";
    if (password.length < 6) return "Mật khẩu tối thiểu 6 ký tự";
    if (password !== confirm) return "Mật khẩu nhập lại không khớp";
    return "";
  };

  const onSubmit = async () => {
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }
    setError("");
    setBusy(true);
    try {
      const normalized = email.trim().toLowerCase();
      // Kiểm tra email trùng: GET /users?email=...
      if (await findUserByEmail(normalized)) {
        setError("Email này đã được đăng ký");
        return;
      }
      const created = await createUser({
        name: name.trim(),
        email: normalized,
        password,
      });
      await setSession(created); // tự đăng nhập, guard chuyển vào app
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthScreen heroRatio={0.36} title="Đăng ký">
      <View style={s.form}>
        <AuthField
          icon="account-outline"
          placeholder="Họ và tên"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          autoCorrect={false}
          textContentType="name"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
        />

        <AuthField
          ref={emailRef}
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
          textContentType="newPassword"
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
        />

        <AuthField
          ref={confirmRef}
          icon="lock-outline"
          placeholder="Nhập lại mật khẩu"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          textContentType="newPassword"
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

        <AuthButton label="Đăng ký" busy={busy} onPress={onSubmit} />
      </View>

      <Link href="/login" asChild>
        <Pressable style={s.linkRow} accessibilityRole="link">
          <Text style={s.linkMuted}>Đã có tài khoản? </Text>
          <Text style={s.linkStrong}>Đăng nhập</Text>
        </Pressable>
      </Link>

      <SocialRow />
    </AuthScreen>
  );
}

const s = StyleSheet.create({
  form: { gap: 12 },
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
  linkStrong: {
    fontSize: 15,
    fontWeight: "800",
    color: authColors.primaryDark,
    textDecorationLine: "underline",
  },
});
