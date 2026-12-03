// Tạo dữ liệu mẫu cho MockAPI.
// Chạy: node scripts/seed.mjs            (đọc địa chỉ từ .env)
//   hoặc: node scripts/seed.mjs https://xxxx.mockapi.io/api/v1
import { existsSync, readFileSync } from "node:fs";

function readBase() {
  if (process.argv[2]) return process.argv[2];
  if (existsSync(".env")) {
    const m = readFileSync(".env", "utf8").match(/^EXPO_PUBLIC_API_URL=(.+)$/m);
    if (m) return m[1].trim();
  }
  return "";
}

const BASE = readBase().replace(/\/+$/, "");
if (!/^https?:\/\//.test(BASE)) {
  console.error("Chưa có địa chỉ API. Điền EXPO_PUBLIC_API_URL trong .env hoặc truyền làm tham số.");
  process.exit(1);
}

async function call(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  // MockAPI trả 404 khi lọc không có kết quả
  if (res.status === 404 && method === "GET") return [];
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${await res.text()}`);
  return res.json();
}

const USERS = [
  { name: "Nguyễn Văn A", email: "a@demo.com", password: "123456" },
  { name: "Trần Thị B", email: "b@demo.com", password: "123456" },
  { name: "Lê Văn C", email: "c@demo.com", password: "123456" }, // không có cây: để test màn rỗng
];

const PLANTS = {
  "a@demo.com": [
    { name: "Xương rồng tai thỏ", species: "Opuntia microdasys", note: "Tưới 1 lần/tuần, để chỗ nhiều nắng." },
    { name: "Lưỡi hổ", species: "Sansevieria trifasciata", note: "Chịu bóng tốt, ít cần tưới." },
    { name: "Trầu bà", species: "Epipremnum aureum", note: "Hợp để trong nhà, lau lá định kỳ." },
    { name: "Sen đá", species: "Echeveria elegans", note: "Tránh để đọng nước ở gốc." },
  ],
  "b@demo.com": [
    { name: "Hoa hồng", species: "Rosa sp.", note: "Cắt tỉa cành sau mỗi đợt hoa." },
    { name: "Húng quế", species: "Ocimum basilicum", note: "Tưới sáng sớm, ngắt ngọn để ra nhánh." },
  ],
};

async function ensureUser(u) {
  const list = await call("GET", `/users?email=${encodeURIComponent(u.email)}`);
  const found = list.find((x) => x.email?.toLowerCase() === u.email);
  if (found) {
    console.log(`= User đã có: ${u.email} (id ${found.id})`);
    return found;
  }
  const created = await call("POST", "/users", u);
  console.log(`+ Tạo user: ${u.email} (id ${created.id})`);
  return created;
}

async function main() {
  console.log("API:", BASE);
  const nowSec = Math.floor(Date.now() / 1000);

  for (const u of USERS) {
    const user = await ensureUser(u);
    const plants = PLANTS[u.email] ?? [];
    if (!plants.length) continue;

    const existing = (await call("GET", `/plants?userId=${user.id}`)).filter(
      (p) => String(p.userId) === String(user.id),
    );
    if (existing.length) {
      console.log(`  = ${u.email} đã có ${existing.length} cây, bỏ qua`);
      continue;
    }
    for (let i = 0; i < plants.length; i++) {
      await call("POST", "/plants", {
        ...plants[i],
        userId: String(user.id),
        imageUrl: "",
        createdAt: nowSec - i * 86400, // cây đầu danh sách mới nhất
      });
      console.log(`  + Cây "${plants[i].name}" cho ${u.email}`);
    }
  }
  console.log("\nXong. Đăng nhập thử: a@demo.com / 123456");
}

main().catch((e) => {
  console.error("Lỗi:", e.message);
  process.exit(1);
});