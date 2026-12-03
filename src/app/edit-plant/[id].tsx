import { CenterMessage } from "@/components/CenterMessage";
import { PlantForm } from "@/components/PlantForm";
import { useAuth } from "@/context/AuthContext";
import { useUpdatePlant } from "@/hooks/usePlantMutations";
import { usePlant } from "@/hooks/usePlants";
import { errorMessage } from "@/lib/api";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function EditPlant() {
  const router = useRouter();
  const { user } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending, isError, error, refetch } = usePlant(id);
  const update = useUpdatePlant();

  const plant = data && String(data.userId) === String(user?.id) ? data : null;
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  if (isPending) return <CenterMessage loading text="Đang tải..." />;
  if (isError && !plant) {
    return (
      <CenterMessage isError text={errorMessage(error)} actionTitle="Thử lại" onAction={() => refetch()} />
    );
  }
  if (!plant) {
    return <CenterMessage text="Không tìm thấy cây này." actionTitle="Về vườn" onAction={goBack} />;
  }

  return (
    <PlantForm
      key={String(plant.id)}
      title="Sửa cây"
      initial={plant}
      submitLabel="Lưu thay đổi"
      busy={update.isPending}
      error={update.isError ? errorMessage(update.error) : ""}
      onSubmit={(values) => update.mutate({ plant, values }, { onSuccess: goBack })}
    />
  );
}