"use client";

import { create } from "zustand";
import type { Theme } from "@/constants";

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  initTheme: () => void;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  theme: "coffee",
  setTheme: (theme) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("chat-theme", theme);
    }
    set({ theme });
  },
  initTheme: () => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("chat-theme") as Theme | null;
      if (saved) {
        set({ theme: saved });
      }
    }
  },
}));
