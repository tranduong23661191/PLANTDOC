// Script test chẩn đoán AI (chạy tay, không thuộc app): npx tsx scripts/dev-diagnosis-check.ts --all
import { readFileSync } from "node:fs";

import {
  DIAGNOSIS_PROMPT,
  parseDiagnosis,
  type Diagnosis,
} from "../src/api/diagnosisJson";

const envText = readFileSync(".env", "utf8");
function env(name: string): string | null {
  const line = envText.split(/\r?\n/).find((l) => l.startsWith(`${name}=`));
  const v = line?.split("=").slice(1).join("=").trim();
  return v || null;
}

const KEY = env("EXPO_PUBLIC_GEMINI_API_KEY") ?? "";
const BASE =
  (env("EXPO_PUBLIC_GEMINI_BASE_URL") ??
    "https://generativelanguage.googleapis.com/v1beta").replace(/\/+$/, "");
const MODEL = env("EXPO_PUBLIC_GEMINI_MODEL") ?? "gemini-3.6-flash";

const LEAVES = [
  "C:/Users/Acer/AppData/Local/Temp/opencode/leaves/01-tomato-septoria-3006.jpg",
  "C:/Users/Acer/AppData/Local/Temp/opencode/leaves/04-sorghum-jowar.jpg",
  "C:/Users/Acer/AppData/Local/Temp/opencode/leaves/05-plumeria-scan.jpg",
  "C:/Users/Acer/AppData/Local/Temp/opencode/leaves/06-banksia.jpg",
  "C:/Users/Acer/AppData/Local/Temp/opencode/leaves/07-arno-fungal.jpg",
  "C:/Users/Acer/AppData/Local/Temp/opencode/leaves/08-leaf-disease-1.jpg",
  "C:/Users/Acer/AppData/Local/Temp/opencode/leaves/09-leaf-disease-2.jpg",
  "C:/Users/Acer/AppData/Local/Temp/opencode/leaves/10-beach-leaf-01.jpg",
  "C:/Users/Acer/AppData/Local/Temp/opencode/leaves/11-grey-necrosis.jpg",
  "C:/Users/Acer/AppData/Local/Temp/opencode/leaves/12-coleroa.jpg",
];

type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
  }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string; status?: string };
};

function extractText(data: GeminiResponse): string {
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  return parts
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("")
    .trim();
}

async function diagnose(imagePath: string): Promise<Diagnosis | string> {
  const base64 = readFileSync(imagePath).toString("base64");
  const t0 = Date.now();
  try {
    const res = await fetch(`${BASE}/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": KEY,
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: `${DIAGNOSIS_PROMPT}\nChỉ trả JSON, không thêm chữ khác.` },
              { inlineData: { mimeType: "image/jpeg", data: base64 } },
            ],
          },
        ],
        generationConfig: { temperature: 0.4, responseMimeType: "application/json" },
      }),
    });
    const text0 = await res.text();
    let data: GeminiResponse | null = null;
    try {
      data = JSON.parse(text0) as GeminiResponse;
    } catch {
      data = null;
    }
    const ms = Date.now() - t0;
    if (!res.ok) {
      return `HTTP ${res.status}: ${data?.error?.message ?? text0.slice(0, 300)} (${ms}ms)`;
    }
    const text = extractText(data ?? {});
    if (!text) {
      return `KHÔNG TEXT: block=${(data ?? {}).promptFeedback?.blockReason ?? "?"} raw=${text0.slice(0, 300)}`;
    }
    const diagnosis = parseDiagnosis(text);
    const steps = diagnosis.treatment.length;
    console.log(
      `[${imagePath.split("/").pop()}] ${ms}ms  (${diagnosis.disease} | ${(diagnosis.confidence * 100).toFixed(0)}% | ${diagnosis.severity} | ${steps} bước điều trị)`,
    );
    return diagnosis;
  } catch (e) {
    return `ERR: ${e instanceof Error ? e.message : String(e)}`;
  }
}

const argFiles = process.argv
  .slice(2)
  .filter((a) => !a.startsWith("--"))
  .map((a) => LEAVES.find((f) => f.includes(a)))
  .filter((f): f is string => Boolean(f));
const only = argFiles.length ? argFiles : process.argv.includes("--all") ? LEAVES : LEAVES.slice(0, 1);

console.log(`Model: ${MODEL}  Key: ${KEY ? "yes" : "MISSING!"}  Base: ${BASE}`);
console.log("--- Unit parse ---");
const unitRows = [
  JSON.stringify({ disease: "A", confidence: 0.9, cause: "b", treatment: ["x"], severity: "high" }),
  "```json\n{\"disease\":\"A\",\"confidence\":0.9,\"cause\":\"b\",\"treatment\":[\"x\"],\"severity\":\"cao\"}\n```",
  "{\"disease\":\"A\",\"confidence\":85,\"cause\":\"b\",\"treatment\":[\"x\"],\"severity\":\"trung bình\"}",
  "Đây là câu trả lời bằng chữ, không phải JSON.",
  "{\"disease\":\"A\",\"cause\":\"b\",\"treatment\":[\"x\"],\"severity\":\"trung bình\"}",
  "```\n{\"disease\":\"A\",\"confidence\":0.5,\"cause\":\"b\",\"treatment\":[\"x\"],\"severity\":\"low\"\n```",
];
for (const row of unitRows) {
  try {
    const r = parseDiagnosis(row);
    console.log(
      `OK   ${r.disease?.slice(0, 24) || "?"} conf=${r.confidence} sev=${r.severity} steps=${r.treatment.length}`,
    );
  } catch (e) {
    console.log(`ERR  ${e instanceof Error ? e.message : String(e)}`);
  }
}
console.log("--- Gọi API thật theo từng ảnh ---");
void (async () => {
  for (const file of only) {
    const out = await diagnose(file);
    if (typeof out === "string") console.log(`[...] ${out}`);
    await new Promise((r) => setTimeout(r, 1500));
  }
})();
