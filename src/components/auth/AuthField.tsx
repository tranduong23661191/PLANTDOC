import { authColors, authRadius } from "@/constants/authTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState, type ComponentProps, type ComponentRef, type Ref } from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from "react-native";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type Props = Omit<TextInputProps, "style"> & {
  icon: IconName;
  /** Chỉ truyền khi ô mật khẩu: trạng thái đang hiện mật khẩu */
  secureVisible?: boolean;
  onToggleSecure?: () => void;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

// Ô nhập dùng chung cho Đăng nhập / Đăng ký: icon trái, viền đổi màu khi focus,
// icon mắt bên phải cho ô mật khẩu.
export function AuthField({
  icon,
  secureVisible,
  onToggleSecure,
  ref,
  onFocus,
  onBlur,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[s.wrap, focused && s.wrapFocused]}>
      <MaterialCommunityIcons
        name={icon}
        size={19}
        color={focused ? authColors.primary : authColors.secondary}
      />
      <TextInput
        ref={ref}
        style={s.input}
        placeholderTextColor={authColors.placeholder}
        selectionColor={authColors.primary}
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
      {!!onToggleSecure && (
        <Pressable
          onPress={onToggleSecure}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={secureVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          style={({ pressed }) => pressed && s.pressed}
        >
          <MaterialCommunityIcons
            name={secureVisible ? "eye-off-outline" : "eye-outline"}
            size={20}
            color={authColors.secondary}
          />
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: authRadius.field,
    borderWidth: 1.5,
    borderColor: authColors.border,
    backgroundColor: authColors.surface,
  },
  wrapFocused: { borderColor: authColors.primary },
  input: {
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    fontSize: 16,
    color: authColors.text,
  },
  pressed: { opacity: 0.6 },
});
