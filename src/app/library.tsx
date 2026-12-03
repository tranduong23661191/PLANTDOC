import { FilterChips, type ChipOption } from "@/components/FilterChips";
import { SpeciesCard } from "@/components/SpeciesCard";
import { LIGHT_OPTIONS, WATER_OPTIONS } from "@/data/species";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSpecies } from "@/hooks/useSpecies";
import { errorMessage } from "@/lib/api";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Button,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const toChips = (values: string[]): ChipOption[] =>
  values.map((v) => ({ value: v, label: v }));

export default function Library() {
  const router = useRouter();
  const { data, isPending, isError, error, refetch } = useSpecies();

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);
  const [light, setLight] = useState<string | null>(null);
  const [water, setWater] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return (data ?? []).filter((sp) => {
      if (q) {
        const haystack = [sp.name, sp.scientificName, sp.description]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (light && sp.light !== light) return false;
      if (water && sp.water !== water) return false;
      return true;
    });
  }, [data, debouncedQuery, light, water]);

  return (
    <SafeAreaView style={s.screen} edges={["bottom"]}>
      <View style={s.controls}>
        <TextInput
          style={s.search}
          placeholder="Tìm theo tên loại cây..."
          placeholderTextColor="#90a4ae"
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <FilterChips
          label="Ánh sáng"
          options={toChips(LIGHT_OPTIONS)}
          value={light}
          onChange={setLight}
        />
        <FilterChips
          label="Nhu cầu nước"
          options={toChips(WATER_OPTIONS)}
          value={water}
          onChange={setWater}
        />
      </View>

      {isPending ? (
        <View style={s.center}>
          <ActivityIndicator size="large" />
          <Text style={s.muted}>Đang tải thư viện cây...</Text>
        </View>
      ) : isError ? (
        <View style={s.center}>
          <Text style={s.error}>{errorMessage(error)}</Text>
          <Button title="Thử lại" onPress={() => refetch()} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              onPress={() =>
                router.push({
                  pathname: "/species/[id]",
                  params: { id: String(item.id) },
                })
              }
            >
              <SpeciesCard species={item} />
            </Pressable>
          )}
          contentContainerStyle={s.list}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListEmptyComponent={
            <View style={s.center}>
              <Text style={s.emoji}>🔍</Text>
              <Text style={s.muted}>
                Không tìm thấy loại cây phù hợp. Thử từ khóa hoặc bộ lọc khác.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f5f5f5" },
  controls: { padding: 16, gap: 10 },
  search: {
    borderWidth: 1,
    borderColor: "#cfd8dc",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "#fff",
    color: "#000",
  },
  list: { paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    padding: 24,
  },
  muted: { color: "#666", textAlign: "center" },
  error: { color: "#d32f2f", textAlign: "center" },
  emoji: { fontSize: 40 },
});
