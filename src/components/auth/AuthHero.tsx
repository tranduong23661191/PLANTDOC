import { Image } from "expo-image";

const HEADER = require("../../../assets/images/login-header.png");

type Props = {
  height: number;
};

// Dải cây watercolor + logo PLANTDOC (asset có sẵn, không vẽ lại bằng code).
// contentFit="cover" + neo đỉnh để phần nền mint phía trên luôn khớp status bar.
export function AuthHero({ height }: Props) {
  return (
    <Image
      source={HEADER}
      style={{ width: "100%", height }}
      contentFit="cover"
      contentPosition="top"
      accessibilityLabel="PlantDoc"
      pointerEvents="none"
    />
  );
}
