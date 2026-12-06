"use client";

import { ReactNode, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import { useAuthStore } from "@/store/useAuthStore";
import { useThemeStore } from "@/store/useThemeStore";

export default function AppShell({ children }: { children: ReactNode }) {
  const { checkAuth } = useAuthStore();
  const { theme, initTheme } = useThemeStore();

  useEffect(() => {
    initTheme();
    checkAuth();
  }, [initTheme, checkAuth]);

  return (
    <div data-theme={theme} className="min-h-screen">
      <Navbar />
      {children}
      <Toaster />
    </div>
  );
}
