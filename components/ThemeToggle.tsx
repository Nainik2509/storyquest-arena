"use client";

import { useSyncExternalStore } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { THEME_STORAGE_KEY, type ThemePreference } from "@/lib/theme";

const OPTIONS: Record<ThemePreference, { label: string; icon: IconName; next: ThemePreference }> = {
  system: { label: "System theme", icon: "monitor", next: "light" },
  light: { label: "Light theme", icon: "sun", next: "dark" },
  dark: { label: "Dark theme", icon: "moon", next: "system" },
};

const listeners = new Set<() => void>();

function readPreference(): ThemePreference {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "light" || stored === "dark" ? stored : "system";
}

function applyPreference(preference: ThemePreference): void {
  const dark =
    preference === "dark" || (preference === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = () => applyPreference(readPreference());
  listeners.add(onChange);
  media.addEventListener("change", onSystemChange);
  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onSystemChange);
  };
}

function setPreference(preference: ThemePreference): void {
  localStorage.setItem(THEME_STORAGE_KEY, preference);
  applyPreference(preference);
  listeners.forEach((notify) => notify());
}

export function ThemeToggle() {
  const preference = useSyncExternalStore(subscribe, readPreference, (): ThemePreference => "system");
  const { label, icon, next } = OPTIONS[preference];

  return (
    <button
      type="button"
      onClick={() => setPreference(next)}
      aria-label={`${label}. Click to switch theme.`}
      title={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Icon name={icon} size={18} />
    </button>
  );
}
