import { GardenFilters } from "@/components/garden/GardenFilters";
import { GardenHeader } from "@/components/garden/GardenHeader";
import { GardenPlantCard } from "@/components/garden/GardenPlantCard";
import { GardenTabBar } from "@/components/garden/GardenTabBar";
import { QuickActions } from "@/components/garden/QuickActions";
import { gardenColors, gardenRadius, gardenShadowSoft } from "@/constants/gardenTheme";
import { useAuth } from "@/context/AuthContext";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePlants } from "@/hooks/usePlants";
import { errorMessage } from "@/lib/api";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useRef, useState, useEffect, type ComponentRef } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

export default function Garden() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { data, isPending, isError, error, refetch, isRefetching } = usePlants();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);
  const [location, setLocation] = useState<string | null>(null);
  const [condition, setCondition] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // Ẩn thanh điều hướng dưới khi bàn phím mở để không đè lên bàn phím
  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () => setKeyboardOpen(true));
    const hide = Keyboard.addListener("keyboardDidHide", () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const plants = useMemo(() => data ?? [], [data]);

  // Các vị trí có thật trong vườn, dùng làm bộ lọc
  const locationOptions = useMemo<string[]>(() => {
    const set = new Set<string>();
    for (const p of plants) {
      const v = p.location?.trim();
      if (v) set.add(v);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "vi"));
  }, [plants]);

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return plants.filter((p) => {
      if (q) {
        const haystack = [p.name, p.species, p.location, p.note]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (location && (p.location?.trim() ?? "") !== location) return false;
      // Cây cũ chưa có tình trạng thì coi như khỏe mạnh
      if (condition && (p.condition ?? "healthy") !== condition) return false;
      return true;
    });
  }, [plants, debouncedQuery, location, condition]);

  const openPlant = (id: number | string) =>
    router.push({ pathname: "/plant/[id]", params: { id: String(id) } });

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <ScrollView
        ref={scrollRef}
        style={s.scroll}
        contentContainerStyle={[s.content, { paddingBottom: 108 + insets.bottom }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            colors={[gardenColors.primary]}
            progressBackgroundColor={gardenColors.surface}
          />
        }
      >
        <GardenHeader
          name={user?.name ?? user?.email ?? "Bạn"}
          onLogout={() => void logout()}
          onOpenSettings={() => router.push("/settings")}
        />

        <QuickActions
          onAddPlant={() => router.push("/add-plant")}
          onLibrary={() => router.push("/library")}
          onSchedule={() => router.push("/schedule")}
          onDoctor={() => router.push("/doctor")}
          onStats={() => router.push("/stats")}
          onSettings={() => router.push("/settings")}
        />

        <GardenFilters
          query={query}
          onChangeQuery={setQuery}
          locations={locationOptions}
          location={location}
          onChangeLocation={setLocation}
          condition={condition}
          onChangeCondition={setCondition}
          open={filtersOpen}
          onToggle={() => setFiltersOpen((v) => !v)}
        />

        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Cây trong vườn</Text>
          <View style={s.countPill}>
            <Text style={s.countText}>{filtered.length}</Text>
          </View>
        </View>

        {isPending ? (
          <View style={s.stateBox}>
            <ActivityIndicator color={gardenColors.primary} />
            <Text style={s.stateText}>Đang tải danh sách cây...</Text>
          </View>
        ) : isError && !data ? (
          <View style={s.stateBox}>
            <View style={s.stateIcon}>
              <MaterialCommunityIcons
                name="cloud-off-outline"
                size={26}
                color={gardenColors.danger}
              />
            </View>
            <Text style={[s.stateText, s.errorText]}>{errorMessage(error)}</Text>
            <Pressable
              onPress={() => refetch()}
              style={({ pressed }) => [s.primaryBtn, pressed && s.pressed]}
            >
              <Text style={s.primaryBtnText}>Thử lại</Text>
            </Pressable>
          </View>
        ) : filtered.length === 0 ? (
          <View style={s.stateBox}>
            <View style={s.stateIcon}>
              <MaterialCommunityIcons
                name={plants.length === 0 ? "flower-tulip-outline" : "magnify-close"}
                size={28}
                color={gardenColors.primary}
              />
            </View>
            <Text style={s.stateText}>
              {plants.length === 0
                ? "Vườn còn trống. Thêm cây đầu tiên để bắt đầu chăm sóc."
                : "Không có cây phù hợp với tìm kiếm/bộ lọc."}
            </Text>
            {plants.length === 0 ? (
              <Pressable
                onPress={() => router.push("/add-plant")}
                style={({ pressed }) => [s.primaryBtn, pressed && s.pressed]}
              >
                <MaterialCommunityIcons name="plus" size={16} color="#FFFFFF" />
                <Text style={s.primaryBtnText}>Thêm cây</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => {
                  setQuery("");
                  setLocation(null);
                  setCondition(null);
                }}
                style={({ pressed }) => [s.ghostBtn, pressed && s.pressed]}
              >
                <Text style={s.ghostBtnText}>Bỏ bộ lọc</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <View style={s.list}>
            {filtered.map((item) => (
              <GardenPlantCard
                key={String(item.id)}
                plant={item}
                onPress={() => openPlant(item.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {!keyboardOpen && (
        <GardenTabBar
          onHome={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
          onLibrary={() => router.push("/library")}
          onSchedule={() => router.push("/schedule")}
          onSettings={() => router.push("/settings")}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: gardenColors.hero },
  scroll: { flex: 1, backgroundColor: gardenColors.bg },
  content: { flexGrow: 1 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: gardenColors.text,
    letterSpacing: -0.2,
  },
  countPill: {
    minWidth: 24,
    height: 22,
    paddingHorizontal: 7,
    borderRadius: gardenRadius.pill,
    backgroundColor: gardenColors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: { fontSize: 11.5, fontWeight: "800", color: gardenColors.primary },
  list: { paddingHorizontal: 16, gap: 12 },
  stateBox: {
    marginHorizontal: 16,
    paddingVertical: 30,
    paddingHorizontal: 22,
    alignItems: "center",
    gap: 12,
    borderRadius: gardenRadius.lg,
    backgroundColor: gardenColors.surface,
    borderWidth: 1,
    borderColor: gardenColors.line,
    ...gardenShadowSoft,
  },
  stateIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: gardenColors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  stateText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: gardenColors.secondary,
    textAlign: "center",
  },
  errorText: { color: gardenColors.danger },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: gardenColors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: gardenRadius.pill,
  },
  primaryBtnText: { fontSize: 13.5, fontWeight: "800", color: "#FFFFFF" },
  ghostBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: gardenRadius.pill,
    borderWidth: 1,
    borderColor: gardenColors.chipBorder,
    backgroundColor: gardenColors.primaryLight,
  },
  ghostBtnText: { fontSize: 13.5, fontWeight: "800", color: gardenColors.primary },
  pressed: { opacity: 0.8 },
});
