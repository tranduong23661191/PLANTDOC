import { findUserByCredentials, type SafeUser, type User } from "@/lib/api";
import { storage } from "@/lib/storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const KEY = "auth_user";

type AuthState = {
  user: SafeUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  setSession: (user: User) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

// Không lưu mật khẩu vào máy
function toSafeUser(u: User): SafeUser {
  return { id: u.id, name: u.name, email: u.email };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Khôi phục phiên khi mở app
  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.get(KEY);
        if (raw) setUser(JSON.parse(raw));
      } catch {
        await storage.remove(KEY).catch(() => {});
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const setSession = useCallback(async (u: User) => {
    const safe = toSafeUser(u);
    await storage.set(KEY, JSON.stringify(safe));
    setUser(safe);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const found = await findUserByCredentials(
        email.trim().toLowerCase(),
        password,
      );
      if (!found) throw new Error("Email hoặc mật khẩu không đúng");
      await setSession(found);
    },
    [setSession],
  );

  const logout = useCallback(async () => {
    await storage.remove(KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải nằm trong AuthProvider");
  return ctx;
}
