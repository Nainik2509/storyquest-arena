"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toLibraryItem, type LibraryItem } from "@/lib/library";

interface LearningState {
  saved: LibraryItem[];
  history: LibraryItem[];
  toggleSaved: (item: LibraryItem) => void;
  removeSaved: (id: string) => void;
  recordView: (item: LibraryItem) => void;
  clearHistory: () => void;
}

const HISTORY_LIMIT = 50;

/** Guest library, persisted in `localStorage`. */
export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      saved: [],
      history: [],

      toggleSaved: (item) =>
        set((state) => {
          const exists = state.saved.some((e) => e.id === item.id);
          if (exists) return { saved: state.saved.filter((e) => e.id !== item.id) };
          return { saved: [toLibraryItem(item), ...state.saved] };
        }),

      removeSaved: (id) => set((state) => ({ saved: state.saved.filter((e) => e.id !== id) })),

      recordView: (item) =>
        set((state) => {
          const others = state.history.filter((e) => e.id !== item.id);
          return { history: [toLibraryItem(item), ...others].slice(0, HISTORY_LIMIT) };
        }),

      clearHistory: () => set({ history: [] }),
    }),
    { name: "sq-library" },
  ),
);
