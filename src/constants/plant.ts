export type PlantCondition = "healthy" | "watch" | "sick";

export type ConditionOption = { value: PlantCondition; label: string };

export const CONDITION_OPTIONS: ConditionOption[] = [
  { value: "healthy", label: "Khỏe mạnh" },
  { value: "watch", label: "Cần chú ý" },
  { value: "sick", label: "Có bệnh" },
];

export const DEFAULT_CONDITION: PlantCondition = "healthy";

export function conditionLabel(value?: string): string {
  return CONDITION_OPTIONS.find((o) => o.value === value)?.label ?? CONDITION_OPTIONS[0].label;
}

export function conditionColor(value?: string): string {
  switch (value) {
    case "sick":
      return "#c62828";
    case "watch":
      return "#ef6c00";
    default:
      return "#2e7d32";
  }
}
