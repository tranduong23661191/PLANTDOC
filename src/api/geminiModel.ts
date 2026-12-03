// Tên model: ưu tiên lấy từ .env, không có thì dùng giá trị mặc định bên dưới.
// gemini-2.5-flash đã bị hạn chế truy cập với tài khoản mới -> dùng gemini-3.6-flash (ổn định, hỗ trợ ảnh).
const DEFAULT_MODEL = "gemini-3.6-flash";

export function getGeminiModel(): Promise<string> {
  return Promise.resolve(
    process.env.EXPO_PUBLIC_GEMINI_MODEL?.trim() || DEFAULT_MODEL,
  );
}
