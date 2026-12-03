export type Species = {
  id: string;
  name: string;
  scientificName?: string;
  emoji?: string;
  light: string;
  water: string;
  wateringDays: number;
  location?: string;
  description?: string;
};

// Giá trị dùng cho bộ lọc ở màn Thư viện
export const LIGHT_OPTIONS = ["Nắng trực tiếp", "Sáng gián tiếp", "Bóng râm"];
export const WATER_OPTIONS = ["Ít", "Trung bình", "Nhiều"];

// Dữ liệu mẫu dùng khi MockAPI chưa có resource /species
export const SPECIES_SEED: Species[] = [
  {
    id: "seed-1",
    name: "Xương rồng tai thỏ",
    scientificName: "Opuntia microdasys",
    emoji: "🌵",
    light: "Nắng trực tiếp",
    water: "Ít",
    wateringDays: 14,
    location: "Ban công",
    description:
      "Loại xương rồng nhỏ, ưa nắng và chịu hạn rất tốt. Chỉ tưới khi đất đã khô hoàn toàn để tránh thối rễ.",
  },
  {
    id: "seed-2",
    name: "Lưỡi hổ",
    scientificName: "Sansevieria trifasciata",
    emoji: "🐍",
    light: "Bóng râm",
    water: "Ít",
    wateringDays: 14,
    location: "Phòng ngủ",
    description:
      "Cây lọc không khí tốt, sống được trong bóng râm. Tưới ít, đất khô hẳn mới tưới lại.",
  },
  {
    id: "seed-3",
    name: "Kim tiền",
    scientificName: "Zamioculcas zamiifolia",
    emoji: "💰",
    light: "Bóng râm",
    water: "Ít",
    wateringDays: 12,
    location: "Phòng khách",
    description:
      "Cây phong thủy may mắn, chịu bóng tốt và rất dễ chăm. Tránh tưới quá nhiều nước.",
  },
  {
    id: "seed-4",
    name: "Trầu bà",
    scientificName: "Epipremnum aureum",
    emoji: "🍃",
    light: "Sáng gián tiếp",
    water: "Trung bình",
    wateringDays: 7,
    location: "Phòng khách",
    description:
      "Dây leo dễ trồng, ưa ánh sáng gián tiếp. Tưới khi lớp đất mặt bắt đầu khô.",
  },
  {
    id: "seed-5",
    name: "Lan ý",
    scientificName: "Spathiphyllum wallisii",
    emoji: "🌼",
    light: "Sáng gián tiếp",
    water: "Nhiều",
    wateringDays: 5,
    location: "Phòng khách",
    description:
      "Cây có hoa trắng thanh lịch, ưa ẩm. Khi lá rủ xuống là dấu hiệu cây đang thiếu nước.",
  },
  {
    id: "seed-6",
    name: "Nha đam",
    scientificName: "Aloe vera",
    emoji: "🌱",
    light: "Nắng trực tiếp",
    water: "Ít",
    wateringDays: 14,
    location: "Ban công",
    description:
      "Cây mọng nước, ưa nắng và chịu hạn. Đất phải thoát nước tốt để tránh úng.",
  },
  {
    id: "seed-7",
    name: "Dây nhện",
    scientificName: "Chlorophytum comosum",
    emoji: "🕷️",
    light: "Sáng gián tiếp",
    water: "Trung bình",
    wateringDays: 7,
    location: "Cửa sổ",
    description:
      "Cây treo dễ chăm, sinh sản nhanh bằng cây con. Thích hợp đặt gần cửa sổ có ánh sáng nhẹ.",
  },
  {
    id: "seed-8",
    name: "Trầu bà lá xẻ",
    scientificName: "Monstera deliciosa",
    emoji: "🌿",
    light: "Sáng gián tiếp",
    water: "Trung bình",
    wateringDays: 7,
    location: "Phòng khách",
    description:
      "Lá to, đẹp, tạo điểm nhấn cho không gian. Ưa ánh sáng tán xạ và độ ẩm vừa phải.",
  },
  {
    id: "seed-9",
    name: "Bàng Singapore",
    scientificName: "Ficus lyrata",
    emoji: "🌳",
    light: "Sáng gián tiếp",
    water: "Trung bình",
    wateringDays: 7,
    location: "Phòng khách",
    description:
      "Cây thân gỗ trong nhà với lá lớn. Cần ánh sáng tốt và tưới đều, tránh để úng nước.",
  },
  {
    id: "seed-10",
    name: "Hồng môn",
    scientificName: "Anthurium andraeanum",
    emoji: "❤️",
    light: "Sáng gián tiếp",
    water: "Trung bình",
    wateringDays: 5,
    location: "Phòng khách",
    description:
      "Hoa đỏ nổi bật, ưa ẩm và ánh sáng gián tiếp. Tưới khi đất se mặt.",
  },
  {
    id: "seed-11",
    name: "Sen đá",
    scientificName: "Echeveria elegans",
    emoji: "🪷",
    light: "Nắng trực tiếp",
    water: "Ít",
    wateringDays: 14,
    location: "Ban công",
    description:
      "Cây mọng nước xếp thành hoa thị, cần nhiều nắng. Tưới ít và tránh nước đọng trên lá.",
  },
  {
    id: "seed-12",
    name: "Cẩm cù",
    scientificName: "Hoya carnosa",
    emoji: "🌸",
    light: "Sáng gián tiếp",
    water: "Ít",
    wateringDays: 10,
    location: "Cửa sổ",
    description:
      "Dây leo có hoa hình sao thơm nhẹ. Ưa sáng gián tiếp, tưới vừa phải.",
  },
  {
    id: "seed-13",
    name: "Dương xỉ",
    scientificName: "Nephrolepis exaltata",
    emoji: "🌾",
    light: "Bóng râm",
    water: "Nhiều",
    wateringDays: 3,
    location: "Phòng tắm",
    description:
      "Ưa ẩm cao và bóng râm, rất hợp với phòng tắm. Giữ đất luôn ẩm nhưng không úng.",
  },
  {
    id: "seed-14",
    name: "Trúc may mắn",
    scientificName: "Dracaena sanderiana",
    emoji: "🎍",
    light: "Bóng râm",
    water: "Trung bình",
    wateringDays: 7,
    location: "Bàn làm việc",
    description:
      "Cây phong thủy nhỏ gọn, có thể trồng trong nước. Ưa bóng râm và ánh sáng nhẹ.",
  },
];
