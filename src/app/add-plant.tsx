import { PlantForm } from "@/components/PlantForm";
import { useCreatePlant } from "@/hooks/useCreatePlant";
import { errorMessage } from "@/lib/api";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function AddPlant() {
  const router = useRouter();
  const mutation = useCreatePlant();
  const params = useLocalSearchParams<{
    name?: string;
    species?: string;
    location?: string;
    wateringDays?: string;
  }>();

  // Dữ liệu điền sẵn khi bấm "Thêm vào vườn của tôi" ở màn chi tiết loại cây
  const initialValues = {
    name: params.name,
    species: params.species,
    location: params.location,
    wateringDays: params.wateringDays ? Number(params.wateringDays) : undefined,
  };

  return (
    <PlantForm
      title="Thêm cây"
      initialValues={initialValues}
      submitLabel="Lưu cây"
      busy={mutation.isPending}
      error={mutation.isError ? errorMessage(mutation.error) : ""}
      onSubmit={(values) =>
        mutation.mutate(values, {
          onSuccess: () => (router.canGoBack() ? router.back() : router.replace("/")),
        })
      }
    />
  );
}
