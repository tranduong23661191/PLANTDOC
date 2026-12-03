import type { PickedImage } from "@/api/cloudinary";
import type { Plant } from "@/api/plants";
import { ConditionPicker } from "@/components/plant-form/ConditionPicker";
import { PhotoPickerCard } from "@/components/plant-form/PhotoPickerCard";
import { PlantFormHeader } from "@/components/plant-form/PlantFormHeader";
import { PlantPrimaryButton } from "@/components/plant-form/PlantPrimaryButton";
import { PlantTextField } from "@/components/plant-form/PlantTextField";
import { DEFAULT_CONDITION, type PlantCondition } from "@/constants/plant";
import { plantFormColors } from "@/constants/plantFormTheme";
import { pickImageFromLibrary } from "@/lib/pickImage";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type PlantFormValues = {
  name: string;
  species: string;
  location: string;
  wateringDays: number;
  condition: string;
  image: PickedImage | null; // ảnh mới chọn (null = không đổi ảnh)
};

type Props = {
  title: string;
  initial?: Plant; // có = chế độ sửa
  initialValues?: Partial<PlantFormValues>; // có = điền sẵn khi tạo mới
  submitLabel: string;
  busy: boolean;
  error?: string;
  onSubmit: (values: PlantFormValues) => void;
};

export function PlantForm({
  title,
  initial,
  initialValues,
  submitLabel,
  busy,
  error,
  onSubmit,
}: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState(initial?.name ?? initialValues?.name ?? "");
  const [species, setSpecies] = useState(
    initial?.species ?? initialValues?.species ?? "",
  );
  const [location, setLocation] = useState(
    initial?.location ?? initialValues?.location ?? "",
  );
  const [days, setDays] = useState(
    String(initial?.wateringDays ?? initialValues?.wateringDays ?? "7"),
  );
  const [condition, setCondition] = useState(
    initial?.condition ?? initialValues?.condition ?? DEFAULT_CONDITION,
  );
  const [image, setImage] = useState<PickedImage | null>(null);
  const [localError, setLocalError] = useState("");

  const previewUri = image?.uri ?? initial?.imageUrl ?? "";

  // Header xanh đậm nên status bar phải dùng icon sáng; trả lại icon tối khi rời màn
  // (màn trước vẫn được giữ mounted trong native stack nên không thể chỉ render <StatusBar />).
  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle("light");
      return () => StatusBar.setStyle("dark");
    }, []),
  );

  const chooseImage = async () => {
    const picked = await pickImageFromLibrary();
    if (picked) setImage(picked);
  };

  const validate = (): string => {
    if (!name.trim()) return "Vui lòng nhập tên cây";
    if (!species.trim()) return "Vui lòng nhập loại cây";
    if (!location.trim()) return "Vui lòng nhập vị trí đặt cây";
    const n = Number(days);
    if (!Number.isInteger(n) || n < 1 || n > 365) {
      return "Chu kỳ tưới phải là số ngày nguyên từ 1 đến 365";
    }
    return "";
  };

  const submit = () => {
    const msg = validate();
    setLocalError(msg);
    if (msg) return;
    onSubmit({
      name: name.trim(),
      species: species.trim(),
      location: location.trim(),
      wateringDays: Number(days),
      condition,
      image,
    });
  };

  const shownError = localError || error;
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  return (
    <View style={s.screen}>
      {/* Header native được thay bằng header xanh tự vẽ để khối nội dung bo góc chồng lên */}
      <Stack.Screen options={{ headerShown: false }} />

      <PlantFormHeader title={title} onBack={goBack} />

      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={s.sheet}
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <PhotoPickerCard uri={previewUri} onPress={chooseImage} disabled={busy} />

          <Text style={s.sectionTitle}>Thông tin cây</Text>

          <PlantTextField
            icon="leaf"
            label="Tên cây"
            required
            placeholder="Nhập tên cây..."
            value={name}
            onChangeText={setName}
            editable={!busy}
            returnKeyType="next"
          />

          <PlantTextField
            icon="book-open-variant"
            label="Loại cây"
            required
            placeholder="VD: Opuntia microdasys"
            value={species}
            onChangeText={setSpecies}
            editable={!busy}
            returnKeyType="next"
          />

          <PlantTextField
            icon="map-marker"
            label="Vị trí đặt cây"
            required
            placeholder="VD: Ban công, phòng khách"
            value={location}
            onChangeText={setLocation}
            editable={!busy}
            returnKeyType="next"
          />

          <PlantTextField
            icon="water-outline"
            label="Chu kỳ tưới (ngày)"
            required
            placeholder="VD: 7"
            keyboardType="number-pad"
            value={days}
            onChangeText={setDays}
            editable={!busy}
            returnKeyType="done"
          />

          <ConditionPicker
            value={condition}
            onChange={(v: PlantCondition) => setCondition(v)}
          />
        </ScrollView>

        <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          {!!shownError && (
            <View style={s.errorRow}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={15}
                color={plantFormColors.danger}
              />
              <Text style={s.errorText}>{shownError}</Text>
            </View>
          )}

          {busy && (
            <Text style={s.busyText}>
              {image ? "Đang tải ảnh và lưu cây..." : "Đang lưu cây..."}
            </Text>
          )}

          <PlantPrimaryButton label={submitLabel} busy={busy} onPress={submit} />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: plantFormColors.bg },
  flex: { flex: 1 },
  sheet: {
    flex: 1,
    marginTop: -22,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: plantFormColors.bg,
    overflow: "hidden",
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 26,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.3,
    color: plantFormColors.text,
    marginTop: 20,
    marginBottom: 12,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 8,
    backgroundColor: plantFormColors.bg,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    paddingHorizontal: 2,
  },
  errorText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
    color: plantFormColors.danger,
  },
  busyText: {
    textAlign: "center",
    fontSize: 13.5,
    color: plantFormColors.secondary,
  },
});
