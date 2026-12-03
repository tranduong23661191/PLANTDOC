import { useEffect, useState } from "react";

// Trả về giá trị chỉ cập nhật sau khi người dùng ngừng gõ `delay` mili giây
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
