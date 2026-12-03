# Kịch bản demo PlantDoc (12–15 phút)

> Tài liệu dùng khi bảo vệ / thuyết trình. Mỗi màn chỉ nói 3 câu: **màn này giải quyết gì → bấm gì → kết quả ra sao.**
> Không đọc code trên màn hình; chỉ mở code khi hội đồng hỏi.

---

## 0. Chuẩn bị trước 15 phút

| Việc | Chi tiết |
|---|---|
| Chạy app | `npx expo start` (mạng trường chặn thì `--tunnel`) |
| Tài khoản demo | `a@demo.com` / `123456` — đã có 3 cây: Xương rồng tai thỏ, Cây me, Lan ý |
| Ảnh để demo AI | Lưu sẵn **2 ảnh lá bệnh** vào thư viện ảnh điện thoại (1 ảnh rõ, 1 ảnh dự phòng) |
| Kiểm tra AI | Mở Chẩn đoán, chạy thử 1 lần trước giờ demo (free tier hay bị 429 nếu gọi dồn) |
| Thông báo | Vào Lịch → bật nhắc nhở → "Gửi thử (5 giây)" một lần |
| Điện thoại | Tắt im lặng, âm lượng ≥ 50%, pin > 50%, tắt thông báo Messenger/Zalo |
| Dự phòng | Quay video màn hình luồng AI + chụp ảnh kết quả; chuẩn bị 4G hotspot |

**Nguyên tắc chọn tài khoản:** dùng tài khoản demo có sẵn dữ liệu để phần lịch tưới / thống kê có số liệu đẹp. Phần Đăng ký chỉ demo **báo lỗi**, không tạo tài khoản thật (bấm "Đã có tài khoản? Đăng nhập" để quay lại).

---

## 1. Bảng thời lượng

| Thời gian | Nội dung | Màn hình |
|---|---|---|
| 0:00 – 1:00 | Giới thiệu 1 câu + kiến trúc | (lời nói) |
| 1:00 – 2:00 | Đăng nhập + chặn route | Login |
| 2:00 – 4:00 | Đăng ký + kiểm tra dữ liệu nhập | Register |
| 4:00 – 5:30 | Vườn: tìm kiếm, lọc, kéo làm mới | Vườn |
| 5:30 – 7:00 | Thêm cây + upload ảnh | Thêm cây |
| 7:00 – 8:00 | Chi tiết cây: tưới / sửa / xóa | Chi tiết |
| 8:00 – 9:00 | Lịch tưới + "Tưới ngay" | Lịch chăm sóc |
| 9:00 – 10:30 | **AI chẩn đoán** + lưu nhật ký | Chẩn đoán |
| 10:30 – 11:30 | Hỏi AI + Nhật ký + Thống kê | Chat / Nhật ký / Thống kê |
| 11:30 – 12:30 | Thông báo nhắc tưới + kết | Lịch / Cài đặt |

---

## 2. Kịch bản chi tiết (thao tác + lời thoại)

### Bước 1 — Mở app (30 giây)

**Bấm:** icon PlantDoc → hiện màn **Đăng nhập**.

**Nói:**
> "PlantDoc là app quản lý và chẩn đoán bệnh cây trồng trên điện thoại, viết bằng Expo + React Native.
> App dùng Expo Router, người chưa đăng nhập bị chặn ở màn login bằng `Stack.Protected`, nên không thể vào thẳng màn bên trong. Phiên đăng nhập lưu trong SecureStore nên mở lại app vẫn còn đăng nhập."

### Bước 2 — Đăng nhập (1 phút)

| Thao tác | Kết quả mong đợi |
|---|---|
| Bấm **Đăng nhập** khi đang trống | "Nhập email và mật khẩu" |
| Nhập `a@demo.com` + mật khẩu sai | "Email hoặc mật khẩu không đúng" |
| Nhập đúng `123456` | Vào màn **Vườn của tôi** |

**Nói:**
> "Mật khẩu sai thì báo chung chung là email hoặc mật khẩu không đúng, không nói rõ sai cái nào — đúng chuẩn bảo mật. Mất mạng thì báo 'Không kết nối được máy chủ'."

### Bước 3 — Đăng ký: demo kiểm tra dữ liệu (2 phút) ⭐

**Bấm:** "Chưa có tài khoản? Đăng ký".

Demo **theo đúng thứ tự này** (mỗi lần bấm "Tạo tài khoản" để thấy lỗi):

| # | Nhập | App hiện |
|---|---|---|
| 1 | Bỏ trống tên | **"Vui lòng nhập tên"** |
| 2 | Email `abc` | **"Email không hợp lệ"** |
| 3 | Email `abc@gmail` (thiếu `.com`) | **"Email không hợp lệ"** |
| 4 | Email `abc @gmail.com` (có dấu cách) | **"Email không hợp lệ"** |
| 5 | Mật khẩu `123` | **"Mật khẩu tối thiểu 6 ký tự"** |
| 6 | Nhập lại mật khẩu khác | **"Mật khẩu nhập lại không khớp"** |
| 7 | Email `A@DEMO.com` (đã tồn tại, viết hoa) | **"Email này đã được đăng ký"** |

**Nói:**
> "Đăng ký kiểm 2 lớp. Lớp 1 ở máy: tên bắt buộc, email đúng định dạng qua biểu thức chính quy, mật khẩu từ 6 ký tự, nhập lại phải khớp. Lớp 2 ở server: gọi `GET /users?email=...` để chống trùng. Email được chuẩn hoá về chữ thường trước khi so, nên `A@DEMO.com` vẫn bị coi là trùng `a@demo.com`."

**Nếu hội đồng hỏi "email không tồn tại thật thì sao?":**
> "Đồ án chưa gửi mail xác thực nên `abcxyz@gmail.com` vẫn đăng ký được. Đây là phần có thể bổ sung: gửi OTP hoặc dùng Firebase Auth."

**Sau đó:** bấm "Đã có tài khoản? Đăng nhập" để quay lại, đăng nhập tài khoản demo. (Không tạo tài khoản thật để khỏi mất dữ liệu đẹp.)

### Bước 4 — Vườn: tìm kiếm + lọc (1,5 phút)

| Thao tác | Kết quả |
|---|---|
| Gõ `me` vào ô tìm kiếm | Danh sách lọc còn cây khớp (tên/loại/vị trí/ghi chú), chờ 300ms mới lọc |
| Gõ chuỗi vô nghĩa `zzz` | "Không có cây phù hợp với tìm kiếm/bộ lọc." + 🔍 |
| Bấm chip **Tình trạng → Có bệnh** | Chỉ còn cây bị bệnh |
| Bấm chip **Tất cả** | Bỏ lọc |
| Kéo danh sách xuống | Vòng xoay làm mới (pull-to-refresh) |
| Bấm **Đăng xuất** (chỉ nói, chưa bấm) | Quay về Đăng nhập, nút back không vào lại được |

**Nói:**
> "Tìm kiếm có debounce 300ms để không gọi lọc liên tục. Bộ lọc Vị trí được sinh tự động từ dữ liệu thật của vườn. Danh sách dùng React Query nên có cache, kéo xuống là refetch."

### Bước 5 — Thêm cây + upload ảnh (1,5 phút)

**Bấm:** "+ Thêm cây".

| Thao tác | Kết quả |
|---|---|
| Bấm **Lưu cây** khi trống | "Vui lòng nhập tên cây" |
| Nhập tên, bỏ trống loại | "Vui lòng nhập loại cây" |
| Bỏ trống vị trí | "Vui lòng nhập vị trí đặt cây" |
| Chu kỳ `0` hoặc `abc` hoặc `400` | "Chu kỳ tưới phải là số ngày nguyên từ 1 đến 365" |
| Chọn ảnh từ thư viện | Hiện preview ảnh |
| Bấm **Lưu cây** | Loading "Đang tải ảnh và lưu cây..." → quay về Vườn, cây mới nằm đầu danh sách |

**Nói:**
> "Ảnh được upload lên Cloudinary trước để lấy link, sau đó mới tạo cây trên MockAPI. Nếu upload lỗi thì báo rõ lỗi Cloudinary chứ không lưu cây thiếu ảnh."

> Ghi chú: cây vừa thêm có thể xoá ở bước sau để trả lại dữ liệu sạch.

### Bước 6 — Thư viện cây (1 phút, tuỳ thời gian)

**Bấm:** "Thư viện cây" → chọn 1 loại (VD: Lan ý).

- Lọc theo **Ánh sáng** / **Nhu cầu nước** (chip).
- Màn chi tiết: tên khoa học, ánh sáng, nhu cầu nước, chu kỳ tưới gợi ý, mô tả.
- Bấm **"Thêm vào vườn của tôi"** → mở form Thêm cây **điền sẵn** tên/loại/chu kỳ, chỉ cần chọn vị trí.

**Nói:**
> "Thư viện 14 loại cây thông dụng. Dữ liệu ưu tiên lấy từ API, server chưa có resource `/species` thì app dùng bộ dữ liệu mẫu trong code — vẫn demo được."

### Bước 7 — Chi tiết cây (1 phút)

**Bấm:** một card cây.

| Thao tác | Kết quả |
|---|---|
| Bấm **Đã tưới nước** | "Đã ghi nhận tưới nước vào nhật ký", giờ tưới cuối cập nhật |
| Bấm **Sửa** → đổi chu kỳ 7 → 3 → Lưu | Về chi tiết, chu kỳ mới; lịch tưới tính lại |
| Bấm **Xóa** | Hộp thoại xác nhận "Hành động này không thể hoàn tác" (Huỷ / Xóa) |

**Nói:**
> "Mọi thao tác đều cập nhật cache React Query ngay nên không phải tải lại màn. Xoá cây cũng huỷ luôn thông báo nhắc tưới của cây đó."

### Bước 8 — Lịch tưới (1,5 phút) ⭐

**Bấm:** "Lịch chăm sóc".

| Quan sát | Ý nghĩa |
|---|---|
| Nhóm **Quá hạn** (đỏ) nằm trên cùng | Ưu tiên cây cần xử lý trước |
| Nhóm **Hôm nay** (cam) | Đến hạn hôm nay |
| Nhóm **Sắp tới** (xanh) | Còn N ngày |
| Bấm **Tưới ngay** ở cây quá hạn | Cây rời nhóm Quá hạn → chuyển sang Sắp tới "Còn N ngày" |

**Nói:**
> "Ngày tưới kế tiếp = ngày tưới lần cuối + chu kỳ. Cây chưa từng tưới thì tính từ ngày thêm cây. Thứ tự nhóm cố định Quá hạn → Hôm nay → Sắp tới để người dùng thấy việc gấp trước. Bấm 'Tưới ngay' là ghi log + cập nhật ngày tưới, danh sách đổi trạng thái ngay."

### Bước 9 — AI chẩn đoán (2 phút) ⭐⭐ (điểm nhấn)

**Bấm:** quay lại Vườn → "Chẩn đoán".

1. Bấm **Chọn ảnh** → chọn ảnh lá bệnh đã chuẩn bị (hoặc **Chụp ảnh**).
2. Chọn cây trong danh sách chip (tuỳ chọn — để lưu nhật ký).
3. Bấm **Chẩn đoán** → loading "Đang chẩn đoán..." (~10–30 giây).
4. Thẻ kết quả: **tên bệnh**, **mức độ** (Nhẹ/Trung bình/Cao), **độ tin cậy %**, **nguyên nhân**, **các bước điều trị**.
5. Bấm **Lưu vào nhật ký** → nếu mức độ **Cao**, cây tự chuyển tình trạng sang **"Có bệnh"**.

**Nói:**
> "Ảnh được nén cạnh dài về 1024px, JPEG chất lượng 0.8 rồi chuyển base64 gửi lên Gemini 3.6 Flash. Prompt yêu cầu 'chỉ trả JSON, không thêm chữ khác' và khai báo đúng 5 khoá: disease, confidence, cause, treatment, severity. App bỏ phần bọc ```json nếu có rồi parse và kiểm tra khoá. Lỗi mạng, quá tải 503, quá quota 429 hay JSON hỏng đều được dịch thành câu tiếng Việt dễ hiểu, không crash."

**Nếu AI trả 503/429:** nói ngay "Google đang giới hạn free tier, đây là lỗi phía dịch vụ, app đã bắt và báo đúng" → đợi 30–60 giây bấm lại, hoặc mở ảnh/video kết quả đã chuẩn bị.

### Bước 10 — Hỏi AI (1 phút)

**Bấm:** Chi tiết cây → **Hỏi AI** → gõ: `Cây này tưới mấy ngày một lần?` → Gửi.

Kết quả: bong bóng chat trả lời dựa trên **loại cây + lần tưới cuối** hiển thị ở đầu màn.

**Nói:**
> "Chat gửi kèm ngữ cảnh cây đang chọn để câu trả lời sát thực tế, không phải trả lời chung chung."

### Bước 11 — Nhật ký + Thống kê (1 phút)

**Nhật ký:** Chi tiết cây → "Nhật ký chăm sóc".

- Dòng thời gian nhóm **Hôm nay / Hôm qua / ngày cụ thể**, mốc giờ từng log.
- Ghi chú mới: gõ "Tỉa lá vàng" + chọn ảnh → **Lưu ghi chú** → xuất hiện đầu timeline.
- Log tưới (💧), log chẩn đoán (🩺 kèm mức độ + các bước điều trị).

**Nói:**
> "MockAPI của đồ án chưa có resource `/logs`, app phát hiện 404/400 và tự lưu nhật ký trên máy, nên vẫn demo được mà không cần server đầy đủ."

**Thống kê:** Vườn → "Thống kê".

- Tổng số cây, **% tưới đúng hạn**, **số lần chẩn đoán**, biểu đồ cột 7 ngày gần nhất.

### Bước 12 — Thông báo nhắc tưới (1 phút)

> Chỉ demo trực tiếp nếu đang chạy **bản APK / dev build**. Nếu đang dùng Expo Go: nói "phần này cần bản build, em có quay video" và mở video.

1. Vào **Cài đặt** → chỉnh **giờ nhắc** (5:00–21:00) bằng nút − / +.
2. Quay lại **Lịch chăm sóc** → **Bật nhắc nhở** → cấp quyền thông báo (Android 13 hỏi quyền, Android 12+ hỏi thêm báo thức chính xác).
3. Bấm **"Gửi thử thông báo (5 giây)"** → chờ 5 giây → thông báo nổ.
4. Bấm vào thông báo → app mở đúng **chi tiết cây** đó.

**Nói:**
> "Mỗi cây có một thông báo riêng với ID `watering-<id cây>`, đặt vào 9:00 ngày đến hạn. Khi thêm / sửa / xoá / tưới cây, app huỷ và đặt lại toàn bộ lịch. Trên Android có kênh thông báo riêng tên 'Nhắc tưới cây' và xin quyền báo thức chính xác để nổ đúng giờ."

### Bước 13 — Kết (30 giây)

> "Tổng kết: app có 13 màn, 5 nhóm chức năng — tài khoản, quản lý vườn, thư viện cây, lịch & nhắc tưới, và AI chẩn đoán/hỏi đáp. Backend dùng MockAPI + Cloudinary, AI dùng Gemini. Toàn bộ luồng đã được kiểm thử, có xử lý lỗi mạng và lỗi dịch vụ."

---

## 3. Bảng kiểm tra dữ liệu nhập — chi tiết để trả lời hội đồng

### 3.1. Đăng nhập (`src/app/login.tsx`)

| Trường hợp | App hiện | Ghi chú code |
|---|---|---|
| Email hoặc mật khẩu để trống | "Nhập email và mật khẩu" | kiểm tra trước khi gọi API |
| Sai email hoặc sai mật khẩu | "Email hoặc mật khẩu không đúng" | không nói rõ sai cái nào |
| Mất mạng / sai `EXPO_PUBLIC_API_URL` | "Không kết nối được máy chủ..." | `errorMessage()` trong `lib/api.ts` |
| Đúng | vào Vườn, lưu phiên vào SecureStore | `AuthContext.login` |

### 3.2. Đăng ký (`src/app/register.tsx`)

| Trường | Luật kiểm | Câu báo lỗi |
|---|---|---|
| Tên | không được rỗng (cắt khoảng trắng) | "Vui lòng nhập tên" |
| Email | khớp `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` | "Email không hợp lệ" |
| Mật khẩu | độ dài ≥ 6 | "Mật khẩu tối thiểu 6 ký tự" |
| Nhập lại | phải trùng mật khẩu | "Mật khẩu nhập lại không khớp" |
| Email trùng | `GET /users?email=` + so chữ thường | "Email này đã được đăng ký" |

**Ví dụ email SAI (dùng để demo):** `abc`, `abc@gmail`, `abc @gmail.com`, `abc@@gmail.com`.
**Ví dụ email ĐÚNG:** `abc@gmail.com`, `ten.ho+1@demo.vn`.

**Chưa kiểm (nói thật nếu bị hỏi):**
- Email có tồn tại thật hay không (không gửi OTP).
- Độ mạnh mật khẩu, ký tự đặc biệt, mật khẩu tối đa.
- Regex đơn giản nên vài chuỗi dị dạng kiểu `abc@gmail..com` vẫn lọt.

### 3.3. Thêm / sửa cây (`src/components/PlantForm.tsx`)

| Trường | Luật | Câu báo lỗi |
|---|---|---|
| Tên cây | không rỗng | "Vui lòng nhập tên cây" |
| Loại cây | không rỗng | "Vui lòng nhập loại cây" |
| Vị trí | không rỗng | "Vui lòng nhập vị trí đặt cây" |
| Chu kỳ tưới | số nguyên 1–365 | "Chu kỳ tưới phải là số ngày nguyên từ 1 đến 365" |
| Ảnh | tuỳ chọn | — |

### 3.4. Nhật ký (`src/app/logs/[id].tsx`)

| Trường hợp | Câu báo lỗi |
|---|---|
| Không nhập ghi chú và không chọn ảnh | "Nhập ghi chú hoặc chọn ảnh trước khi lưu" |
| Upload ảnh lỗi | "Upload ảnh thất bại: ..." hoặc "Không kết nối được Cloudinary..." |

### 3.5. Chẩn đoán AI (`src/app/doctor.tsx`, `src/api/gemini.ts`)

| Trường hợp | Câu báo lỗi |
|---|---|
| Chưa chọn ảnh | "Chụp hoặc chọn ảnh lá trước khi chẩn đoán." |
| Lưu kết quả nhưng chưa chọn cây | "Chọn một cây trước khi lưu vào nhật ký." |
| Thiếu API key | "Chưa cấu hình EXPO_PUBLIC_GEMINI_API_KEY trong file .env." |
| Key sai | "API key Gemini không hợp lệ..." |
| Mất mạng | "Không kết nối được dịch vụ AI. Kiểm tra mạng rồi thử lại." |
| Quá 60 giây | "Gọi AI lâu quá không có phản hồi..." |
| Google quá tải (503) | "Dịch vụ AI đang quá tải hoặc lỗi tạm thời. Thử lại ít phút sau." |
| Vượt quota (429) | "Gọi AI quá nhiều lần trong lúc ngắn. Đợi một chút rồi thử lại." |
| Model sai (404) | "Model AI ... không tồn tại... Đổi EXPO_PUBLIC_GEMINI_MODEL." |
| AI trả chữ thường / JSON hỏng / thiếu khoá | "Phản hồi không phải JSON..." / "JSON thiếu độ tin cậy..." |

### 3.6. Khác

| Tình huống | Hành vi |
|---|---|
| Chưa cấp quyền thông báo | "Bạn chưa cấp quyền thông báo." |
| Mở Lịch trên web | "Trình duyệt không hỗ trợ thông báo..." |
| Xoá cây | Hộp thoại xác nhận Huỷ/Xoá, không xoá ngay |
| Xem cây của người khác bằng URL | "Không tìm thấy cây này." (kiểm tra `userId`) |

---

## 4. Câu hỏi hội đồng hay gặp — trả lời ngắn

| Câu hỏi | Trả lời |
|---|---|
| Dữ liệu lưu ở đâu? | Cây/người dùng trên MockAPI, ảnh trên Cloudinary, nhật ký fallback trên máy. |
| Bảo mật mật khẩu? | App không lưu mật khẩu, chỉ lưu id/tên/email trong SecureStore. MockAPI lưu plain text — hạn chế của backend giả lập, production phải hash (bcrypt). |
| Tại sao dùng React Query? | Cache danh sách, tự invalidate sau khi thêm/sửa/xoá/tưới, cập nhật UI ngay không cần refetch. |
| AI dùng model gì? | `gemini-3.6-flash` qua REST, `responseMimeType: application/json`, prompt ép trả JSON 5 khoá. |
| Ảnh lớn có làm app chậm? | Nén cạnh dài ≤ 1024px, JPEG 0.8 trước khi gửi; decode có `maxWidth/maxHeight` để tránh tràn RAM. |
| Offline được không? | Danh sách cây và AI cần mạng. Thư viện cây và nhật ký có fallback dữ liệu cục bộ. |
| Thông báo có chạy khi tắt app? | Có — thông báo hẹn giờ của hệ điều hành, không cần app mở. Cần bản build cài máy (không phải Expo Go) và quyền báo thức chính xác trên Android. |
| Dark mode? | Có màn Cài đặt đổi sáng/tối; hiện mới áp dụng cho header và màn Cài đặt, các màn khác đang hoàn thiện. |
| Vì sao chọn Expo? | Một codebase chạy Android/iOS/web, có sẵn module camera, thông báo, secure store; build bằng EAS. |

---

## 5. Phương án dự phòng khi demo lỗi

| Sự cố | Xử lý tại chỗ | Câu nói |
|---|---|---|
| AI 429/503 | Đợi 30–60 giây bấm lại; nếu vẫn lỗi mở ảnh chụp kết quả | "Google giới hạn free tier, app đã bắt lỗi và báo đúng — đây là phần xử lý lỗi em muốn chứng minh." |
| Mạng yếu / MockAPI chậm | Chuyển 4G hotspot, kéo làm mới | "App có timeout 10 giây và nút thử lại." |
| Thông báo không nổ | Kiểm tra quyền + tắt tiết kiệm pin; mở video | "Phần này cần bản build, em có video minh hoạ." |
| App trắng / lỗi bundle | Tắt app mở lại; nhấn `r` ở terminal | "Metro vừa reload, em mở lại." |
| Dữ liệu demo bị người khác sửa (MockAPI công khai) | Tạo tài khoản mới ngay tại chỗ, thêm 2 cây | "Dữ liệu demo dùng server công khai nên em tạo tài khoản mới." |
| Quên mất thao tác | Mở file này ở mục 2 | — |

---

## 6. Checklist 15 phút trước giờ G

- [ ] `npx expo start` chạy, điện thoại đã mở app ít nhất 1 lần (bundle đã cache).
- [ ] Đăng nhập thử `a@demo.com` / `123456`, thấy 3 cây.
- [ ] 2 ảnh lá đã nằm trong thư viện ảnh, mở thử Chẩn đoán 1 lần.
- [ ] Đã bấm "Gửi thử thông báo (5 giây)" thành công 1 lần (nếu demo bản build).
- [ ] Tắt im lặng, âm lượng 50%, tắt thông báo ứng dụng khác.
- [ ] Pin > 50%, mang theo cáp sạc.
- [ ] Ảnh chụp màn hình kết quả AI + % thống kê để dự phòng.
- [ ] Mở sẵn `NOTES.md` nếu bị hỏi số liệu (10 ảnh test, bảng lỗi).
