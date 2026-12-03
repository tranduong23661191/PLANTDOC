import {
  DIAGNOSIS_PROMPT,
  GeminiError,
  PLANT_EXPERT_PROMPT,
  buildChatContents,
  parseDiagnosis,
  plantContextLine,
  type ChatTurn,
  type Diagnosis,
} from "@/api/diagnosisJson";
import { getGeminiModel } from "@/api/geminiModel";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

// Dùng đường dẫn thật của Gemini; EXPO_PUBLIC_GEMINI_BASE_URL chỉ để test mock cục bộ.
const DEFAULT_BASE = "https://generativelanguage.googleapis.com/v1beta";
const BASE = (
  process.env.EXPO_PUBLIC_GEMINI_BASE_URL?.replace(/\/+$/, "") || DEFAULT_BASE
).trim();

// Nén cạnh dài của ảnh xuống tối đa ~1024px
const MAX_SIDE = 1024;
const TIMEOUT_MS = 60_000;

export { GeminiError };
export type { ChatTurn, Diagnosis };

function apiKey(): string {
  const key = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!key) {
    throw new GeminiError(
      "config",
      "Chưa cấu hình EXPO_PUBLIC_GEMINI_API_KEY trong file .env.",
    );
  }
  return key;
}

type GeminiResponse = {
  candidates?: {
    content?: {
      parts?: {
        text?: string;
        // parts của luồng suy nghĩ nội bộ, không phải nội dung cần lấy
        thought?: boolean;
      }[];
    };
  }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string; status?: string };
};

// Gửi yêu cầu tới Gemini: lo chung đường dẫn, timeout, lỗi mạng và lỗi HTTP
async function callGemini(
  model: string,
  body: Record<string, unknown> | { contents: unknown[] },
): Promise<GeminiResponse> {
  const key = apiKey();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${BASE}/models/${model}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      signal: controller.signal,
      body: JSON.stringify(body),
    });
  } catch {
    throw new GeminiError(
      "network",
      controller.signal.aborted
        ? "Gọi AI lâu quá không có phản hồi. Thử lại ít phút sau."
        : "Không kết nối được dịch vụ AI. Kiểm tra mạng rồi thử lại.",
    );
  } finally {
    clearTimeout(timer);
  }

  const raw = await res.text().catch(() => "");
  let data: GeminiResponse | null = null;
  try {
    data = raw ? (JSON.parse(raw) as GeminiResponse) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const apiMessage = data?.error?.message ?? "";
    if (res.status === 429) {
      throw new GeminiError(
        "api",
        "Gọi AI quá nhiều lần trong lúc ngắn. Đợi một chút rồi thử lại.",
      );
    }
    if (res.status >= 500) {
      throw new GeminiError(
        "api",
        "Dịch vụ AI đang quá tải hoặc lỗi tạm thời. Thử lại ít phút sau.",
      );
    }
    if (res.status === 400 && /api key/i.test(apiMessage)) {
      throw new GeminiError(
        "config",
        "API key Gemini không hợp lệ. Kiểm tra EXPO_PUBLIC_GEMINI_API_KEY trong .env.",
      );
    }
    if (res.status === 404 && /models?/i.test(apiMessage)) {
      throw new GeminiError(
        "config",
        `Model AI "${model}" không tồn tại hoặc không khả dụng. Đổi EXPO_PUBLIC_GEMINI_MODEL trong .env.`,
      );
    }
    throw new GeminiError("api", apiMessage || `Lỗi dịch vụ AI (mã ${res.status}).`);
  }
  if (!data) {
    throw new GeminiError("bad-json", "AI trả về dữ liệu không đọc được.");
  }
  return data;
}

// Lấy toàn bộ chữ trong phần trả lời (bỏ qua các part "thought" nội bộ)
function extractText(data: GeminiResponse): string {
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  return parts
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("")
    .trim();
}

// Nén ảnh: cạnh dài không vượt quá MAX_SIDE, JPEG, trả về base64 để gửi thẳng lên AI
export async function compressLeafImage(imageUri: string): Promise<{
  base64: string;
  width: number;
  height: number;
}> {
  try {
    // Decode tối đa lực với maxWidth/maxHeight để ảnh lớn không ăn quá nhiều RAM
    const ctx = ImageManipulator.manipulate(imageUri, {
      maxWidth: MAX_SIDE,
      maxHeight: MAX_SIDE,
    });
    let rendered = await ctx.renderAsync();

    // Một số nền tảng bỏ qua maxWidth khi decode: nén trực tiếp cạnh dài về đúng MAX_SIDE
    const longest = Math.max(rendered.width, rendered.height);
    if (longest > MAX_SIDE) {
      const scale = MAX_SIDE / longest;
      ctx
        .reset()
        .resize({
          width: Math.max(1, Math.round(rendered.width * scale)),
          height: Math.max(1, Math.round(rendered.height * scale)),
        });
      rendered = await ctx.renderAsync();
    }

    const saved = await rendered.saveAsync({
      compress: 0.8,
      format: SaveFormat.JPEG,
      base64: true,
    });
    if (!saved.base64) {
      throw new GeminiError("image", "Không đọc được dữ liệu ảnh để gửi đi.");
    }
    return { base64: saved.base64, width: saved.width, height: saved.height };
  } catch (e) {
    if (e instanceof GeminiError) throw e;
    throw new GeminiError(
      "image",
      "Không xử lý được ảnh đã chọn. Hãy thử một ảnh lá khác.",
    );
  }
}

// Chẩn đoán lá: nén ảnh -> base64 -> gửi kèm DIAGNOSIS_PROMPT -> parse JSON
export async function diagnoseLeaf(imageUri: string): Promise<Diagnosis> {
  const { base64 } = await compressLeafImage(imageUri);
  const model = await getGeminiModel();
  const data = await callGemini(model, {
    contents: [
      {
        role: "user",
        parts: [
          { text: `${DIAGNOSIS_PROMPT}\nChỉ trả JSON, không thêm chữ khác.` },
          { inlineData: { mimeType: "image/jpeg", data: base64 } },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      responseMimeType: "application/json",
    },
  });

  const text = extractText(data).replace(/```(?:json)?\s*/g, "").replace(/```/g, "").trim();
  if (!text) {
    const why = data.promptFeedback?.blockReason;
    throw new GeminiError(
      "bad-json",
      why
        ? `AI không chẩn đoán được ảnh này (${why}). Thử ảnh lá rõ hơn.`
        : "AI không trả về nội dung chẩn đoán. Thử lại nhé.",
    );
  }
  return parseDiagnosis(text);
}

// Hỏi đáp với chuyên gia cây: lịch sử hội thoại + bối cảnh cây đang chọn
export async function askPlantExpert(
  history: ChatTurn[],
  plantInfo: { name: string; species?: string; lastWatered?: string } | null,
): Promise<string> {
  const system = [
    PLANT_EXPERT_PROMPT,
    plantInfo ? plantContextLine(plantInfo) : "",
    "Trả lời ngắn gọn, tối đa ~5 câu, các bước làm nếu có thì liệt kê rõ.",
  ]
    .filter(Boolean)
    .join("\n");

  const model = await getGeminiModel();
  const data = await callGemini(model, {
    systemInstruction: { parts: [{ text: system }] },
    contents: buildChatContents(history),
    generationConfig: { temperature: 0.6 },
  });

  const text = extractText(data).trim();
  if (!text) {
    const why = data.promptFeedback?.blockReason;
    throw new GeminiError(
      "api",
      why
        ? `AI không trả lời được câu hỏi này (${why}).`
        : "AI không trả về nội dung. Thử lại nhé.",
    );
  }
  return text;
}
