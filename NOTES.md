# PlantDoc — Ghi chú tuần 1

Tài liệu này ghi lại cách dự án hoạt động sau khi hoàn thành tuần 1: kiến trúc, luồng dữ liệu, và đặc biệt là cách dùng **Axios instance**, **useQuery**, **useMutation**, **invalidateQueries**.

---

## 1. Tổng quan

- **Stack**: Expo SDK 58, React Native 0.88, React 19, Expo Router, TanStack React Query v5, Axios.
- **Backend**: MockAPI (`EXPO_PUBLIC_API_URL`), lưu ảnh trên Cloudinary.
- **Ngôn ngữ UI**: tiếng Việt.
- **Điểm vào**: `src/app/_layout.tsx` (bọc `QueryClientProvider` + `AuthProvider` + `Stack`).

### Cấu trúc thư mục

```
src/
├─ app/            # Route (mỗi file là 1 màn hình, _layout.tsx là navigator)
├─ api/            # Gọi HTTP thuần (plants, species, cloudinary)
├─ hooks/          # React Query hooks + hook tiện ích
├─ components/     # UI dùng lại (PlantForm, PlantCard, FilterChips, ...)
├─ context/        # AuthContext (phiên đăng nhập)
├─ constants/      # Hằng số (tình trạng cây)
├─ data/           # Dữ liệu mẫu loại cây (fallback)
└─ lib/            # Hạ tầng: axios instance, storage, confirm, error message
```

**Nguyên tắc tách lớp**: `api/` chỉ lo gọi HTTP, `hooks/` lo cache/trạng thái, `app/` lo hiển thị. Màn hình không gọi Axios trực tiếp.

---

## 2. Axios instance (`src/lib/api.ts`)

```ts
export const http = create({
  baseURL: process.env.EXPO_PUBLIC_API_URL ?? "",
  timeout: 10000,
});
```

**Vì sao dùng instance thay vì `axios` gốc?**

1. **Cấu hình một chỗ**: mọi request tới MockAPI chỉ cần viết đường dẫn tương đối (`/plants`, `/users`), không lặp lại domain.
2. **Timeout thống nhất**: 10 giây, tránh treo UI khi mạng lỗi.
3. **Dễ mở rộng**: sau này muốn thêm header, token, interceptor log lỗi… chỉ sửa một nơi.

**Helper `getList`** — dùng chung cho các API dạng danh sách:

```ts
export async function getList<T>(path, params?): Promise<T[]> {
  try {
    const { data } = await http.get<T[]>(path, { params });
    return Array.isArray(data) ? data : [];
  } catch (e) {
    // MockAPI trả 404 khi lọc không có kết quả => coi là danh sách rỗng
    if (isAxiosError(e) && e.response?.status === 404) return [];
    throw e;
  }
}
```

**Helper `errorMessage(e)`** — chuyển lỗi kỹ thuật thành câu tiếng Việt:

- Thiếu `EXPO_PUBLIC_API_URL` → nhắc cấu hình `.env`.
- Lỗi mạng (`isAxiosError` nhưng không có `response`) → "Không kết nối được máy chủ…".
- Còn lại → `error.message`.

**Lưu ý Cloudinary** (`src/api/cloudinary.ts`): upload ảnh dùng `axios` gốc, **không** dùng `http`, vì baseURL của `http` trỏ tới MockAPI. Đây là lý do tách instance là cần thiết.

---

## 3. `useQuery` — đọc dữ liệu & cache

`useQuery` dùng để **lấy dữ liệu** và tự quản lý cache, loading, lỗi, refetch.

### 3.1. Danh sách cây — `usePlants`

```ts
export function usePlants() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["plants", user?.id],       // key gắn với user
    queryFn: () => fetchPlants(user!.id), // gọi API
    enabled: !!user,                      // chưa đăng nhập thì không gọi
  });
}
```

- **`queryKey`**: định danh cache. Vì có `user.id`, mỗi tài khoản có cache riêng.
- **`enabled`**: tránh gọi API khi chưa có user (tránh lỗi và request thừa).
- **`isPending`**: lần đầu chưa có dữ liệu → hiện spinner.
- **`isError` / `error`**: hiện thông báo + nút "Thử lại".
- **`refetch` / `isRefetching`**: kéo để làm mới (pull-to-refresh).

### 3.2. Chi tiết cây — `usePlant`

```ts
return useQuery({
  queryKey: ["plant", id],
  queryFn: () => fetchPlant(id as string),
  enabled: !!id && !!user,
  // Có sẵn trong danh sách thì hiện ngay, rồi tải lại ở nền
  initialData: () =>
    queryClient
      .getQueryData<Plant[]>(["plants", user?.id])
      ?.find((p) => String(p.id) === id),
});
```

- **`initialData`**: lấy cây từ cache danh sách để màn chi tiết hiện **ngay lập tức**, không phải chờ mạng. Sau đó React Query vẫn gọi API để cập nhật ở nền.
- `fetchPlant` coi 404 là `null` (không tìm thấy) thay vì ném lỗi.

### 3.3. Loại cây — `useSpecies`

```ts
return useQuery({
  queryKey: ["species"],
  queryFn: fetchSpecies,
  staleTime: 1000 * 60 * 10, // dữ liệu ít đổi, giữ "tươi" 10 phút
});
```

- **`staleTime`**: trong 10 phút, mở lại màn Thư viện sẽ dùng cache, không gọi API lại.
- `fetchSpecies` ưu tiên `/species`; nếu server chưa có (404 → `[]`) thì trả dữ liệu mẫu `SPECIES_SEED`.

### 3.4. Trạng thái `useQuery` dùng trong UI

| Trường | Ý nghĩa |
|---|---|
| `isPending` | Chưa có dữ liệu lần đầu |
| `isError` / `error` | Request lỗi |
| `data` | Dữ liệu đã cache |
| `refetch` | Gọi lại thủ công |
| `isRefetching` | Đang tải lại (dùng cho pull-to-refresh) |

---

## 4. `useMutation` — ghi dữ liệu (thêm/sửa/xóa)

`useMutation` dùng cho hành động **làm thay đổi dữ liệu**. Nó không tự cache kết quả như `useQuery`.

### 4.1. Tạo cây — `useCreatePlant`

```ts
return useMutation({
  mutationFn: async (input: NewPlantInput) => {
    if (!user) throw new Error("Bạn chưa đăng nhập");
    // 1) upload ảnh (nếu có) -> URL
    const imageUrl = input.image ? await uploadImage(input.image) : "";
    // 2) tạo cây với URL đó
    return createPlant({ ...input, userId: String(user.id), imageUrl });
  },
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["plants"] }),
});
```

- **`mutationFn`** có thể `async` và làm nhiều bước (upload ảnh → tạo cây).
- **`isPending`** dùng để disable nút và hiện "Đang tải ảnh và lưu cây…".
- **`mutate(values, { onSuccess })`** ở màn hình dùng để điều hướng sau khi xong.

### 4.2. Sửa cây — `useUpdatePlant`

```ts
mutationFn: async ({ plant, values }) => {
  const imageUrl = values.image
    ? await uploadImage(values.image)
    : (plant.imageUrl ?? ""); // không chọn ảnh mới -> giữ ảnh cũ
  return updatePlant({ ...plant, ...values, imageUrl });
},
onSuccess: async (updated) => {
  queryClient.setQueryData(["plant", String(updated.id)], updated);
  await queryClient.invalidateQueries({ queryKey: ["plants"] });
},
```

### 4.3. Xóa cây — `useDeletePlant`

```ts
mutationFn: (id) => deletePlant(id),
onSuccess: async (_data, id) => {
  queryClient.removeQueries({ queryKey: ["plant", String(id)] });
  await queryClient.invalidateQueries({ queryKey: ["plants"] });
},
```

---

## 5. `invalidateQueries` — đồng bộ cache sau khi ghi

Đây là mắt xích nối `useMutation` với `useQuery`.

### 5.1. Khớp theo **tiền tố** (prefix)

```ts
queryClient.invalidateQueries({ queryKey: ["plants"] });
```

React Query so khớp **phần đầu** của key, nên lệnh trên làm mới **mọi** query bắt đầu bằng `["plants", ...]`, ví dụ `["plants", "1"]`, `["plants", "2"]`. Nhờ vậy không cần biết `userId` hiện tại.

### 5.2. `setQueryData` — cập nhật cache ngay, không chờ mạng

```ts
queryClient.setQueryData(["plant", String(updated.id)], updated);
```

Sau khi sửa, ghi thẳng dữ liệu mới vào cache chi tiết để màn hình đổi ngay, rồi mới invalidate danh sách để tải lại ở nền.

### 5.3. `removeQueries` — xóa cache

```ts
queryClient.removeQueries({ queryKey: ["plant", String(id)] });
```

Sau khi xóa cây, gỡ cache chi tiết để màn hình không nháy "Không tìm thấy cây này" trước khi điều hướng về.

### 5.4. Luồng sau mỗi thao tác

| Thao tác | Cache chi tiết | Cache danh sách |
|---|---|---|
| Tạo cây | — | `invalidateQueries(["plants"])` → tải lại |
| Sửa cây | `setQueryData(["plant", id])` | `invalidateQueries(["plants"])` |
| Xóa cây | `removeQueries(["plant", id])` | `invalidateQueries(["plants"])` |

`invalidateQueries` trả về Promise nên `onSuccess` `await` được → đảm bảo danh sách tải xong trước khi điều hướng.

---

## 6. Xác thực & lưu phiên (`src/context/AuthContext.tsx`)

- Đăng nhập: `findUserByCredentials` (GET `/users?email=...` rồi so khớp chính xác).
- Lưu phiên: `storage` — `expo-secure-store` trên mobile, `localStorage` trên web.
- **Không lưu mật khẩu**: `toSafeUser` chỉ giữ `id`, `name`, `email`.
- `_layout.tsx` dùng `Stack.Protected`:
  - `guard={!!user}` → các màn hình trong app.
  - `guard={!user}` → `login`, `register`.
- Khi đăng xuất, `user = null` → guard tự đẩy về màn đăng nhập.

---

## 7. Màn hình & chức năng tuần 1

### 8 màn hình

| # | Route | Màn hình |
|---|---|---|
| 1 | `/login` | Đăng nhập |
| 2 | `/register` | Đăng ký |
| 3 | `/` | Vườn của tôi (danh sách + tìm kiếm + lọc) |
| 4 | `/add-plant` | Thêm cây |
| 5 | `/plant/[id]` | Chi tiết cây |
| 6 | `/edit-plant/[id]` | Sửa cây |
| 7 | `/library` | Thư viện loại cây |
| 8 | `/species/[id]` | Chi tiết loại cây |

### 4 chức năng

1. **Xác thực**: đăng ký, đăng nhập, lưu phiên, đăng xuất.
2. **Quản lý cây**: thêm / xem / sửa / xóa, upload ảnh Cloudinary.
3. **Thư viện loại cây**: danh sách từ `species`, tìm kiếm debounce, lọc ánh sáng & nhu cầu nước, chi tiết + "Thêm vào vườn của tôi" điền sẵn form.
4. **Tìm kiếm & lọc vườn**: tìm theo tên/loại/vị trí/ghi chú (debounce), lọc theo vị trí và tình trạng.

---

## 8. Quy ước code & style

- **Indent 2 dấu cách**, dấu nháy kép `"`, có dấu chấm phẩy `;`.
- Import alias `@/` → `src/`.
- Tên file component/screen: `PascalCase` cho component, `kebab-case` cho route không phải component (`add-plant.tsx`).
- Màn hình đặt trong `src/app/`; code không phải route đặt ngoài `src/app/`.
- Màu chủ đạo: xanh `#2e7d32`, nền `#f5f5f5`, cảnh báo `#ef6c00`, lỗi `#d32f2f`.
- Text UI tiếng Việt; comment tiếng Việt ngắn gọn giải thích "vì sao".

---

## 9. Cấu hình & chạy

Tạo `.env` (xem `.env.example`):

```
EXPO_PUBLIC_API_URL=https://<project>.mockapi.io
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=<cloud_name>
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=<unsigned_preset>
```

Chạy:

```bash
npm install
npx expo start          # chọn a / i / w, hoặc quét QR bằng Expo Go
npx tsc --noEmit        # typecheck
npx expo lint           # lint
```

Tài khoản demo: `a@demo.com` / `123456`.

---

## 10. Đã dọn dẹp trong Ngày 7

Đã xóa các file template Expo không còn dùng:

- `components/animated-icon.{tsx,web.tsx,module.css}`
- `components/external-link.tsx`
- `components/hint-row.tsx`
- `components/themed-text.tsx`
- `components/themed-view.tsx`
- `components/web-badge.tsx`
- `components/ui/collapsible.tsx`
- `hooks/use-theme.ts`, `hooks/use-color-scheme{,.web}.ts`
- `constants/theme.ts`
- `global.css`
- `lib/pickImage.ts` (PlantForm tự xử lý chọn ảnh)

Đồng thời chuẩn hóa format `AuthContext.tsx`, `PlantForm.tsx`, `lib/notifications.ts`.

---

## 11. Kiểm tra

- `npx tsc --noEmit` → không lỗi.
- `npx eslint src --ext .ts,.tsx` → 0 lỗi, 0 warning.
- Web: đăng nhập → Vườn → Thư viện → Chi tiết loại cây → điền sẵn form → lưu cây.
- **Điện thoại thật**: chưa xác minh trong môi trường này (cần Expo Go/development build trên máy thật). Cần kiểm tra thêm: quyền thư viện ảnh, upload Cloudinary, layout SafeArea.

---

## 12. Git

Repo hiện **chưa được khởi tạo** và máy chưa cài `git`. Khi có git, chạy:

```bash
git init
git add .
git commit -m "week1: auth, plant CRUD, plant library, search & filters"
git tag week1
```

Lưu ý: `.env` đã được thêm vào `.gitignore`; dùng `.env.example` để chia sẻ cấu hình.

---

## 13. Hạn chế & việc tiếp theo

- `lib/notifications.ts` đã có đủ hàm nhắc tưới cục bộ (xem mục 16); `registerForPush` (push token) vẫn chưa dùng vì app chỉ cần local notification.
- MockAPI chưa có resource `/species`; app đang dùng dữ liệu mẫu. Khi tạo resource với các field `id, name, scientificName, emoji, light, water, wateringDays, location, description`, app tự dùng API.
- MockAPI chưa có resource `/logs`; nhật ký đang lưu tạm trên máy. Khi tạo resource với các field `id, plantId, userId, type, note, imageUrl, createdAt`, app tự ghi lên server (xem mục 14).
- Fallback nhật ký dùng `SecureStore` (giới hạn ~2KB/key trên Android). Vài chục log kèm URL ảnh vẫn ổn, nhưng nếu lưu quá nhiều nên tạo resource `/logs` trên MockAPI để lưu server.
- Mật khẩu đang lưu dạng thô trên MockAPI (chỉ phù hợp đồ án/demo, không dùng cho production).
- Chưa có phân trang; danh sách cây/lọai cây tải toàn bộ.
- Chưa có test tự động.

---

## 14. Ngày 8 — Nhật ký chăm sóc

### 14.1. API & fallback (`src/api/logs.ts`)

```ts
export type CareLog = {
  id: string;
  plantId: string;
  userId?: string;
  type: "watered" | "note";
  note?: string;
  imageUrl?: string;
  createdAt: string;
};
```

- `fetchLogs(plantId)`: GET `/logs?plantId=...`, lọc lại chính xác `plantId` (MockAPI lọc theo chuỗi con), sắp mới nhất trước bằng `toTime`.
- `createLog(body)`: POST `/logs`.
- **Vì sao có fallback**: MockAPI hiện **chưa có** resource `/logs` (GET → 404, POST → 400 "Invalid request"). Hai mã này được coi là "resource chưa tồn tại":
  - `fetchLogs` → đọc từ `storage` với key `care_logs:<plantId>`.
  - `createLog` → sinh log `local-...`, ghi vào `storage`.
- Khi bạn tạo resource `logs` trên MockAPI, cả hai hàm tự dùng server, không cần sửa code.
- `storage` dùng `expo-secure-store` (mobile) / `localStorage` (web), giống phần lưu phiên đăng nhập.

### 14.2. Hooks (`src/hooks/useLogs.ts`)

| Hook | Việc làm |
|---|---|
| `useLogs(plantId)` | `useQuery(["logs", plantId])`, chỉ chạy khi có `plantId` |
| `useCreateLog()` | upload ảnh (nếu có) → `createLog(type: "note")` → invalidate `["logs", plantId]` |
| `useWaterPlant()` | tạo log `type: "watered"` → `updatePlant({ ...plant, lastWatered })` → `setQueryData(["plant", id])` + invalidate `["plants"]`, `["logs", id]` |

`Plant` có thêm field `lastWatered?: string` (ISO) để hiển thị "Tưới lần cuối" ở chi tiết cây.

### 14.3. Màn hình Nhật ký (`src/app/logs/[id].tsx`)

- Route param `id` = **plantId** (khác `plant/[id]` để tránh nhầm).
- Dùng `SectionList` nhóm theo ngày:
  - `Hôm nay`, `Hôm qua`, hoặc `dd/mm/yyyy`.
  - Mỗi dòng: giờ `HH:mm`, icon 💧 (tưới) / 📝 (ghi chú), nội dung, ảnh kèm (nếu có).
- Phần đầu màn hình là form thêm ghi chú: `TextInput` nhiều dòng, chọn ảnh từ thư viện (`lib/pickImage.ts`), xem trước, "Lưu ghi chú".
- Kéo để làm mới (pull-to-refresh) gọi `refetch`.
- Chỉ xem nhật ký của cây thuộc user đang đăng nhập.

### 14.4. Chi tiết cây (`src/app/plant/[id].tsx`)

- Nút **"Đã tưới nước"** → `useWaterPlant` → tạo log + cập nhật `lastWatered`.
- Dòng **"Tưới lần cuối"** hiển thị thời gian hoặc "Chưa tưới lần nào".
- Nút **"Nhật ký chăm sóc"** → `/logs/[id]`.
- Thông báo "Đã ghi nhận tưới nước vào nhật ký." sau khi thành công.

### 14.5. Kiểm tra Ngày 8

- `npx tsc --noEmit` → không lỗi.
- `npx eslint src --ext .ts,.tsx` → 0 lỗi, 0 warning.
- Web (đã chạy thực tế):
  1. Chi tiết cây → bấm "Đã tưới nước" → `Tưới lần cuối` cập nhật, hiện thông báo thành công.
  2. Mở "Nhật ký chăm sóc" → timeline có mục **Hôm nay → 💧 → "Đã tưới nước"**. ✅ Đúng mốc hoàn thành.
  3. Thêm ghi chú chữ → log 📝 xuất hiện ngay, form được xóa.
  4. Thêm ghi chú kèm ảnh → ảnh upload Cloudinary thành công và hiện trong timeline.
- Console có log 400/404 của MockAPI `/logs`: **đây là dự kiến** (cơ chế dò resource rồi fallback), không phải lỗi app.

---

## 15. Ngày 9 — Lịch chăm sóc

### 15.1. Tính ngày tưới (`src/lib/schedule.ts`)

```ts
nextWateringDate(plant) = startOfDay(lastWatered ?? createdAt) + wateringDays
```

- Chưa từng tưới → tính từ `createdAt` (ngày thêm cây), nên cây mới thêm vẫn có lịch.
- Chỉ tính ngày (bỏ giờ) để so sánh nhóm ổn định theo múi giờ máy.
- `getPlantSchedule(plant, now)` trả về:

```ts
{
  plant,
  due: Date,        // 00:00 ngày đến hạn
  dueTime: number,  // để sort
  bucket: "overdue" | "today" | "upcoming",
  daysDiff: number, // <0 quá hạn, 0 hôm nay, >0 sắp tới
}
```

- Cây có `wateringDays < 1` hoặc không có ngày gốc → trả `null` (không đưa vào lịch).

### 15.2. Màn Lịch (`src/app/schedule.tsx`)

- Vào từ nút **"Lịch chăm sóc"** ở màn Vườn; route đăng ký trong `src/app/_layout.tsx`.
- Dùng `SectionList`, thứ tự nhóm cố định **Quá hạn → Hôm nay → Sắp tới**; nhóm rỗng bị ẩn.
- Trong mỗi nhóm, cây sort theo `dueTime` tăng dần (cây quá hạn lâu nhất lên trước).
- Mỗi dòng: ảnh, tên, vị trí, nhãn hạn ("Quá hạn 3 ngày" / "Đến hạn hôm nay" / "Còn 2 ngày"), ngày tưới + chu kỳ, nút **"Tưới ngay"**.
- Phần đầu màn hình có ô tổng kết `🔴 n cây quá hạn · n cây hôm nay`.
- Bấm vào dòng → mở chi tiết cây; kéo để làm mới.
- Nút **"Tưới ngay"** gọi `useWaterPlant` → tạo log + cập nhật `lastWatered` → cây tự chuyển sang nhóm **Sắp tới** ngay (nhờ `setQueriesData(["plants"])` trong hook, không phải chờ refetch).

### 15.3. Kiểm tra Ngày 9

- `npx tsc --noEmit` → không lỗi.
- `npx eslint src --ext .ts,.tsx` → 0 lỗi, 0 warning.
- Web (đã chạy thực tế):
  1. Đặt `lastWatered` của cây 7 lùi 5 ngày, chu kỳ 2 ngày → cây hiện **đầu tiên** trong nhóm **Quá hạn (1)** với nhãn "Quá hạn 3 ngày". ✅ Đúng mốc hoàn thành.
  2. Bấm **"Tưới ngay"** → thông báo "Đã tưới … Cây đã chuyển sang lịch mới", cây rời nhóm Quá hạn và sang **Sắp tới** với "Còn 2 ngày". ✅

---

## 16. Ngày 10 — Thông báo nhắc nhở

### 16.1. Thư viện (`src/lib/notifications.ts`)

| Hàm | Việc làm |
|---|---|
| `wateringNotificationId(plantId)` | ID cố định `watering-<plantId>` để hủy/đặt lại đúng thông báo |
| `ensureNotificationPermission()` | Tạo kênh Android → xin quyền thông báo → xin quyền báo thức chính xác (Android 12+) |
| `hasNotificationPermission()` | Chỉ kiểm tra, **không** bật hộp thoại |
| `cancelWateringReminder(plantId)` | Hủy thông báo của một cây |
| `syncWateringReminders(plants)` | Hủy toàn bộ lịch `watering-*` rồi đặt lại theo danh sách cây hiện tại |
| `sendTestWateringNotification()` | Đặt thông báo sau **5 giây** để nghiệm thu trên APK |

Chi tiết:

- **Kênh Android** `watering` ("Nhắc tưới cây"): `importance: HIGH`, rung, đèn xanh `#2e7d32`, âm thanh mặc định.
- **Giờ nhắc**: 09:00 sáng ngày đến hạn. Nếu 09:00 ngày đó đã qua (cây quá hạn, hoặc đến hạn mà đã muộn) → nhắc 09:00 sáng hôm sau.
- **Nội dung**: "Nhắc tưới cây 🌿" + tên cây và lý do ("cần được tưới hôm nay", "đã quá hạn tưới 3 ngày", "sẽ đến lịch tưới vào dd/mm/yyyy").
- **`data`**: `{ plantId, url: "/plant/<id>" }` để bấm thông báo mở đúng cây.
- **Hàng đợi `syncQueue`**: các lần đồng bộ chạy tuần tự, tránh lần sau hủy lịch lần trước vừa đặt.
- Web trả về sớm (trình duyệt không hỗ trợ), nên app vẫn chạy bình thường trên web.

### 16.2. Hook đồng bộ (`src/hooks/useWateringReminders.ts`)

- Mount một lần trong `RootNavigator` (`src/app/_layout.tsx`).
- Theo dõi `usePlants()`; mỗi khi mảng cây đổi → **hủy và đặt lại toàn bộ** thông báo.
- Vì thêm / sửa / xóa / tưới đều cập nhật cache `["plants"]`, chỉ cần một chỗ này là phủ hết các yêu cầu "hủy và đặt lại lịch khi cây được tưới, sửa hoặc xóa".
- Không tự bật hộp thoại xin quyền; chỉ đồng bộ khi người dùng đã cấp quyền (tránh hỏi quyền đột ngột khi mở app).

### 16.3. Bấm thông báo mở đúng cây

- `useNotificationObserver()` trong `_layout.tsx`:
  - Đọc `getLastNotificationResponse()` khi app mở nguội từ thông báo.
  - Nghe `addNotificationResponseReceivedListener` khi app đang chạy.
  - Điều hướng `/plant/[id]` theo `data.plantId`, rồi `clearLastNotificationResponse()`.

### 16.4. UI xin quyền (`src/app/schedule.tsx`)

- Thẻ **"Nhắc nhở tưới cây"** ở đầu màn Lịch:
  - Chưa có quyền → nút **"Bật nhắc nhở"** (xin quyền + đồng bộ ngay).
  - Đã có quyền → "Đang bật. Nhắc lúc 9:00 ngày tưới kế tiếp." + nút **"Gửi thử thông báo (5 giây)"**.
  - Web → ghi rõ trình duyệt không hỗ trợ, cần kiểm tra trên điện thoại/APK.
- Xóa cây → `useDeletePlant` gọi `cancelWateringReminder(id)` trước khi invalidate danh sách.

### 16.5. Cấu hình native (`app.json`)

- Thêm `android.permissions: ["SCHEDULE_EXACT_ALARM"]` để Android 12+ cho phép báo thức chính xác.
- Plugin `expo-notifications` đã có sẵn (màu `#2e7d32`).
- Đã xác nhận bằng `npx expo config --type public`:

```
android.permissions = ['android.permission.SCHEDULE_EXACT_ALARM', ...]
```

> **Quan trọng**: thay đổi `app.json` là thay đổi native → **phải build lại APK / development build**. Expo Go không có cấu hình này và không xác minh được báo thức chính xác.

### 16.6. Kiểm tra Ngày 10

- `npx tsc --noEmit` → không lỗi.
- `npx eslint src --ext .ts,.tsx` → 0 lỗi, 0 warning.
- `npx expo config --type public` → có `SCHEDULE_EXACT_ALARM`.
- **Chưa xác minh được việc nhận thông báo thật** trong môi trường này: không có `adb`/máy ảo, chưa có `eas.json`, web không hỗ trợ notification. Cần chạy trên điện thoại thật (xem mục 16.7).

### 16.7. Cách nghiệm thu thông báo trên điện thoại

Chuẩn bị build (một lần):

```bash
npm i -g eas-cli        # hoặc dùng: npx eas-cli@latest
eas login
eas build:configure     # tạo eas.json
```

Build APK thử (profile `preview` mặc định ra APK):

```bash
eas build -p android --profile preview
```

Hoặc build local nếu đã cài Android Studio:

```bash
npx expo run:android
```

Trên điện thoại, sau khi cài APK:

1. Đăng nhập → **Lịch chăm sóc** → **Bật nhắc nhở** → cấp quyền thông báo.
2. Android 12+ có thể hỏi thêm **"Báo thức và nhắc nhở"** → bật *Allow*.
3. Bấm **"Gửi thử thông báo (5 giây)"** → khóa màn hình, chờ ~5 giây → thông báo phải nổi lên. ✅ Đây là bước xác nhận kênh + quyền.
4. Đặt chu kỳ tưới 1 ngày cho một cây, tưới nó, rồi kiểm tra thông báo xuất hiện lúc **09:00 ngày hôm sau** (hoặc đổi giờ máy để thử nhanh).
5. Bấm vào thông báo → app mở đúng màn chi tiết cây.
6. Tưới cây trước giờ hẹn → thông báo cũ phải bị hủy/đặt lại (không nhận thông báo sai).

Mẹo kiểm tra nhanh danh sách đã đặt:

```bash
adb shell dumpsys notification --noredact | findstr watering
```

Nếu máy chặn báo thức chính xác, thông báo vẫn tới nhưng có thể trễ vài phút (cơ chế nhắc gần đúng của Android).

---

## 17. Ngày 11 — AI chẩn đoán (phần 1: gọi API)

### 17.1. Kiến trúc

```
Ảnh (camera/thư viện)
  └─ lib/pickImage.ts          → PickedImage {uri}
       └─ api/gemini.ts
            ├─ compressLeafImage()   expo-image-manipulator: cạnh dài ≤ 1024px, JPEG 0.8 → base64
            ├─ DIAGNOSIS_PROMPT      api/diagnosisJson.ts (yêu cầu trả đúng JSON)
            ├─ callGemini()          POST REST /v1beta/models/<model>:generateContent, key qua header
            └─ parseDiagnosis()      bỏ ```json fence + kiểm tra khóa -> Diagnosis
                 └─ app/doctor.tsx   hiển thị kết quả, lưu vào nhật ký (type "diagnosis")
```

- **`src/api/gemini.ts`** — điểm gọi AI:
  - `diagnoseLeaf(imageUri)`: nén ảnh → base64 → gửi kèm prompt chẩn đoán, `generationConfig.responseMimeType = "application/json"` để model trả JSON thuần.
  - `askPlantExpert(history, plantInfo)`: chat hỏi đáp, có `systemInstruction` (chuyên gia cây + ngữ cảnh cây đang chọn).
  - `callGemini()`: lo chung conn — timeout 60s (AbortController), lỗi mạng, lỗi HTTP → dịch sang tiếng Việt.
  - `compressLeafImage()`: dùng `ImageManipulator.manipulate` (API mới của SDK 58), `maxWidth/maxHeight 1024` khi decode để ảnh quá lớn không ăn RAM; nếu nền tảng vẫn cho ảnh > 1024 thì `reset().resize()` đúng tỉ lệ; `saveAsync` JPEG compress 0.8 + `base64: true`.
- **`src/api/diagnosisJson.ts`** — prompt + parser (pure, không phụ thuộc Expo):
  - `DIAGNOSIS_PROMPT`: yêu cầu JSON gồm đúng khóa `disease, confidence (0..1), cause, treatment[], severity (low|medium|high)`; ghi rõ **"Chỉ trả JSON, không thêm chữ khác"**; hướng dẫn điền đủ khóa kể cả khi không chắc.
  - `stripJsonFence()`: bỏ ```` ```json ```` / ```` ``` ```` hai đầu (AI hay tự bọc).
  - `parseDiagnosis()`: normalize — `confidence` >1 coi là %, `severity` nhận cả tiếng Việt ("cao/trung bình/thấp"), mọi khóa thiếu → `GeminiError("bad-json")` kèm lời tiếng Việt.
- **`src/api/geminiModel.ts`** — model mặc định `gemini-3.6-flash` (ổn định, hỗ trợ ảnh; `gemini-2.5-flash` bị Google hạn chế); override bằng `EXPO_PUBLIC_GEMINI_MODEL`.
- **`.env`** cần: `EXPO_PUBLIC_GEMINI_API_KEY=...` (lấy miễn phí tại aistudio.google.com/apikey). Có thể override endpoint `EXPO_PUBLIC_GEMINI_BASE_URL` chỉ để test mock cục bộ.

### 17.2. Bảng lỗi được xử lý

| Tình huống | Thông báo người dùng thấy |
|---|---|
| Thiếu `EXPO_PUBLIC_GEMINI_API_KEY` | "Chưa cấu hình ... trong file .env." |
| Key sai (API trả 400) | "API key Gemini không hợp lệ..." |
| Mạng lỗi / quá 60s | "Không kết nối được dịch vụ AI..." / "Gọi AI lâu quá không có phản hồi..." |
| Model không tồn tại (404) | "Model AI ... không tồn tại... Đổi EXPO_PUBLIC_GEMINI_MODEL." |
| Quá tải Google (5xx/503) | "Dịch vụ AI đang quá tải hoặc lỗi tạm thời. Thử lại ít phút sau." |
| Vượt quota (429) | "Gọi AI quá nhiều lần trong lúc ngắn..." |
| Trả về không phải JSON / thiếu khóa | "Phản hồi không phải JSON..." / "JSON thiếu ..." |
| Ảnh không phải lá (bị chặn) | "AI không chẩn đoán được ảnh này (...)"; không chắc → "Chưa xác định được bệnh", confidence thấp |

### 17.3. Kết quả test với 10 ảnh lá khác nhau (harness: `scripts/dev-diagnosis-check.ts`)

Cách chạy:

```bash
npx tsx scripts/dev-diagnosis-check.ts            # 1 ảnh đầu (+ unit test parse)
npx tsx scripts/dev-diagnosis-check.ts --all      # đủ 10 ảnh
npx tsx scripts/dev-diagnosis-check.ts 12-coleroa # chạy 1 ảnh theo tên
```

10 ảnh lá thật tải từ Wikimedia Commons (cà chua, cao lương, trầu cau/plumeria, banksia, du dẻ gai, hoa sữa, dẻ gai biển, nấm đốm lá...):

| # | Ảnh | Bệnh AI đoán | Confidence | Severity | Bước điều trị | Thời gian |
|---|---|---|---|---|---|---|
| 1 | 01 tomato septoria | Bệnh đốm vi khuẩn trên cà chua | 85% | medium | 4 | ~52s |
| 2 | 04 sorghum/jowar | Sâu keo mùa thu hại ngô | 92% | high | 4 | ~19s |
| 3 | 05 plumeria scan | Bệnh thán thư | 85% | high | 4 | ~25s |
| 4 | 06 banksia | Bệnh u sần lá | 85% | medium | 4 | ~9s |
| 5 | 07 arno fungal | Bệnh đốm đen lá cây Du | 92% | high | 4 | ~17s |
| 6 | 08 leaf disease 1 | Bệnh u nốt lá (rầy tạo gall lá hoa sữa) | 92% | medium | 4 | ~44s |
| 7 | 09 leaf disease 2 | Bệnh bướu lá hoa sữa | 95% | medium | 3 | ~23s |
| 8 | 10 beach leaf (du dẻ gai biển) | Bệnh xoăn lá dẻ gai | 65% | medium | 4 | ~17s |
| 9 | 11 grey necrosis | Bệnh rệp sáp | 65% | medium | 4 | ~20s |
| 10 | 12 coleroa | Bệnh đốm đen do nấm | 80% | medium | 4 | ~14s |

- **8/10 ảnh thành công ngay khi chạy đầu**, 2 ảnh gặp **503 quá tải từ Google** (lỗi phía dịch vụ) — chạy lại sau ~2 phút đều thành công → 10/10 JSON parse được.
- Unit test parse (script in trần): OK cho JSON thuần, JSON bọc ```json, confidence dạng 85% (`80→0.8`), severity tiếng Việt; ERR đúng ý cho chữ thường không JSON và JSON thiếu khóa.
- Nhận xét chất lượng: AI trả lời ngắn gọn, đủ khóa, severity hợp lý (sâu keo/cao lương = high). Có sai lệch chủ loai (ảnh 1 đúng là **septoria nấm** mà AI đoán đốm vi khuẩn/virus tùy lần chạy, temperature 0.4) → confidence chỉ là ước lượng, khuyến nghị ghi chú "chỉ mang tính tham khảo" khi làm UI cuối (Ngày 12).

### 17.4. Test trên giao diện web (dev server 8091)

- **Hỏi AI** (`/chat?plantId=...`): gửi "Cây của tôi cách mấy ngày tưới nước một lần..." → Gemini trả lời thật hiện trong bong bóng chat, href context đúng cây. ✅
- **Chẩn đoán** (`/doctor`): chọn ảnh → preview hiện ngay → bấm Chẩn đoán → khi Google trả 503/429 (đang giãn tải thật lúc test) app hiện đúng câu tiếng Việt "Dịch vụ AI đang quá tải..." / "Gọi AI quá nhiều lần..." và **không crash**; có thể bấm lại. ✅
- Do quota free-tier của Gemini bị giới hạn mỗi phút nên luồng "hiện kết quả chẩn đoán trực tiếp trên UI" cần thử lại vài phút sau (kết quả parse thật đã xác minh qua script ở 17.3 với đúng định dạng request của app).

### 17.5. Tiêu chí hoàn thành Ngày 11

| Tiêu chí | Trạng thái |
|---|---|
| Gửi ảnh, nhận JSON parse được | ✅ (10/10 ảnh: nén → base64 → prompt → JSON) |
| Xử lý được lỗi mạng | ✅ (timeout, không kết nối được, message tiếng Việt) |
| Xử lý được JSON hỏng | ✅ (fence/foreign text/thiếu khóa đều trả GeminiError có thông báo) |
| Test 5-10 ảnh lá, ghi lại kết quả | ✅ (bảng 17.3) |
