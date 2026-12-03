export type Severity = "low" | "medium" | "high";

export type Diagnosis = {
  disease: string;
  confidence: number;
  cause: string;
  treatment: string[];
  severity: Severity;
};

export type GeminiErrorKind = "network" | "bad-json" | "config" | "api" | "image";

export class GeminiError extends Error {
  readonly kind: GeminiErrorKind;

  constructor(kind: GeminiErrorKind, message: string) {
    super(message);
    this.name = "GeminiError";
    this.kind = kind;
  }
}

export const DIAGNOSIS_PROMPT = [
  "Bạn là chuyên gia bệnh cây. Nhìn ảnh lá và chẩn đoán.",
  "Chỉ trả JSON, không thêm chữ khác.",
  "JSON gồm đúng các khóa: disease (string, tên bệnh bằng tiếng Việt), confidence (số từ 0 đến 1), cause (string), treatment (mảng string, các bước điều trị), severity (một trong: low, medium, high).",
  "severity high khi cây cần xử lý ngay, medium khi cần theo dõi, low khi nhẹ hoặc chưa chắc là bệnh.",
  "Luôn điền đủ mọi khóa kể cả khi không chắc: nếu chưa chẩn đoán được thì disease là 'Chưa xác định được bệnh', confidence thấp hơn 0.4 và severity là low.",
].join(" ");

export const PLANT_EXPERT_PROMPT =
  "Bạn là chuyên gia chăm cây, trả lời ngắn gọn bằng tiếng Việt.";

export function stripJsonFence(raw: string): string {
  return raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

function asSeverity(value: unknown): Severity {
  const text = String(value ?? "")
    .trim()
    .toLowerCase();
  if (text === "high" || text === "cao" || text === "nặng" || text === "nang") return "high";
  if (text === "medium" || text === "mid" || text === "trung bình" || text === "trung binh") {
    return "medium";
  }
  if (text === "low" || text === "thấp" || text === "thap") return "low";
  throw new GeminiError("bad-json", "JSON thiếu mức độ hợp lệ (severity).");
}

function asConfidence(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) {
    throw new GeminiError("bad-json", "JSON thiếu độ tin cậy (confidence).");
  }
  const ratio = n > 1 ? n / 100 : n;
  return Math.min(1, Math.max(0, ratio));
}

export function parseDiagnosis(raw: string): Diagnosis {
  let data: unknown;
  try {
    data = JSON.parse(stripJsonFence(raw));
  } catch {
    throw new GeminiError("bad-json", "Phản hồi không phải JSON. Thử chụp lại ảnh lá.");
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new GeminiError("bad-json", "JSON chẩn đoán không đúng dạng đối tượng.");
  }

  const row = data as Record<string, unknown>;
  const disease = String(row.disease ?? "").trim();
  const cause = String(row.cause ?? "").trim();
  if (!disease || !cause) {
    throw new GeminiError("bad-json", "JSON thiếu tên bệnh hoặc nguyên nhân.");
  }

  const treatmentRaw = row.treatment;
  if (!Array.isArray(treatmentRaw) || treatmentRaw.length === 0) {
    throw new GeminiError("bad-json", "JSON thiếu các bước điều trị.");
  }
  const treatment = treatmentRaw.map((step) => String(step).trim()).filter(Boolean);
  if (treatment.length === 0) {
    throw new GeminiError("bad-json", "JSON thiếu các bước điều trị.");
  }

  return {
    disease,
    confidence: asConfidence(row.confidence),
    cause,
    treatment,
    severity: asSeverity(row.severity),
  };
}

export type ChatTurn = { role: "user" | "model"; text: string };

export function plantContextLine(plant: {
  name: string;
  species?: string;
  lastWatered?: string;
}): string {
  const last = plant.lastWatered
    ? new Date(plant.lastWatered).toLocaleString("vi-VN")
    : "chưa tưới lần nào";
  return `Cây đang chọn: tên "${plant.name}", loại "${plant.species || "chưa rõ"}", lần tưới cuối: ${last}.`;
}

export function buildChatContents(history: ChatTurn[]) {
  return history.map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.text }],
  }));
}
