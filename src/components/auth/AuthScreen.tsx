import { AuthHero } from "@/components/auth/AuthHero";
import { authColors, authRadius } from "@/constants/authTheme";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  /** Tỉ lệ chiều cao ảnh minh hoạ so với màn hình (0.42 đăng nhập, 0.36 đăng ký) */
  heroRatio: number;
  title: string;
  children: ReactNode;
};

// Khung chung cho 2 màn auth: ảnh cây + logo phía trên, khối form bo góc trên đè lên ảnh.
// Bàn phím mở thì cả khối cuộn được nên nút chính không bị che.
export function AuthScreen({ heroRatio, title, children }: Props) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const heroHeight = Math.round(height * heroRatio);

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={s.flex}
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <AuthHero height={heroHeight} />

          <View style={[s.sheet, { paddingBottom: 26 + insets.bottom }]}>
            <Text style={s.title}>{title}</Text>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: authColors.bg },
  flex: { flex: 1 },
  content: { flexGrow: 1, backgroundColor: authColors.bg },
  sheet: {
    flexGrow: 1,
    marginTop: -30,
    paddingHorizontal: 24,
    paddingTop: 26,
    borderTopLeftRadius: authRadius.sheet,
    borderTopRightRadius: authRadius.sheet,
    backgroundColor: authColors.sheet,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.4,
    color: authColors.text,
    marginBottom: 20,
  },
});
