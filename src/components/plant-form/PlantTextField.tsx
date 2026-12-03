import { plantFormColors, plantFormRadius } from "@/constants/plantFormTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState, type ComponentProps } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type Props = Omit<TextInputProps, "style" | "placeholderTextColor"> & {
  icon: IconName;
  label: string;
  required?: boolean;
};

// Một hàng nhập: icon xanh bên trái, nhãn phía trên ô nhập.
// Viền ô đổi sang Primary khi focus, giữ nguyên hành vi nhập liệu cũ.
export function PlantTextField({ icon, label, required = false, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={s.row}>
      <View style={s.iconCol}>
        <MaterialCommunityIcons
          name={icon}
          size={22}
          color={focused ? plantFormColors.primaryDark : plantFormColors.primary}
        />
      </View>

      <View style={s.body}>
        <Text style={s.label}>
          {label}
          {!!required && <Text style={s.req}> *</Text>}
        </Text>

        <View style={[s.inputWrap, focused && s.inputWrapFocused]}>
          <TextInput
            style={s.input}
            placeholderTextColor={plantFormColors.placeholder}
            selectionColor={plantFormColors.primary}
            {...rest}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
          />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    marginBottom: 14,
  },
  iconCol: {
    width: 38,
    paddingTop: 2,
    alignItems: "center",
  },
  body: { flex: 1 },
  label: {
    fontSize: 15.5,
    fontWeight: "600",
    color: plantFormColors.text,
    marginBottom: 7,
  },
  req: {
    color: plantFormColors.primary,
    fontWeight: "800",
  },
  inputWrap: {
    height: 46,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: plantFormRadius.field,
    borderWidth: 1.5,
    borderColor: plantFormColors.inputBorder,
    backgroundColor: plantFormColors.inputBg,
  },
  inputWrapFocused: {
    borderColor: plantFormColors.primary,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    fontSize: 15.5,
    color: plantFormColors.text,
  },
});
