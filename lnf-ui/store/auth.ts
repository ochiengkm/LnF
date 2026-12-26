import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "@/types";

interface AuthState {
  user: { username: string; role: Role } | null;
  setUser: (username: string, role: Role, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (username, role, token) => {
        document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Strict`;
        set({ user: { username, role } });
      },
      logout: () => {
        document.cookie = "token=; path=/; max-age=0";
        set({ user: null });
      },
    }),
    { name: "lnf-auth", partialize: (s) => ({ user: s.user }) }
  )
);
