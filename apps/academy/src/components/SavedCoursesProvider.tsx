"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { parseSavedCourseSlugs, SAVED_COURSES_STORAGE_KEY } from "@/lib/saved-course-storage";

export type SavedCoursesContextValue = {
  savedCourseSlugs: string[];
  savedCount: number;
  ready: boolean;
  isSaved: (slug: string) => boolean;
  toggleSaved: (slug: string) => void;
  clearSaved: () => void;
};

const SavedCoursesContext = createContext<SavedCoursesContextValue | null>(null);

export function SavedCoursesProvider({ children }: { children: ReactNode }) {
  const [savedCourseSlugs, setSavedCourseSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setSavedCourseSlugs(
        parseSavedCourseSlugs(
          window.localStorage.getItem(SAVED_COURSES_STORAGE_KEY),
        ),
      );
    } catch {
      setSavedCourseSlugs([]);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(
        SAVED_COURSES_STORAGE_KEY,
        JSON.stringify(savedCourseSlugs),
      );
    } catch {
      // Saving remains a local convenience; a private-mode storage failure must not break the site.
    }
  }, [ready, savedCourseSlugs]);

  const toggleSaved = useCallback((slug: string) => {
    setSavedCourseSlugs((current) =>
      current.includes(slug)
        ? current.filter((savedSlug) => savedSlug !== slug)
        : [...current, slug],
    );
  }, []);

  const clearSaved = useCallback(() => setSavedCourseSlugs([]), []);
  const isSaved = useCallback(
    (slug: string) => savedCourseSlugs.includes(slug),
    [savedCourseSlugs],
  );

  const value = useMemo(
    () => ({
      savedCourseSlugs,
      savedCount: savedCourseSlugs.length,
      ready,
      isSaved,
      toggleSaved,
      clearSaved,
    }),
    [savedCourseSlugs, ready, isSaved, toggleSaved, clearSaved],
  );

  return (
    <SavedCoursesContext.Provider value={value}>
      {children}
    </SavedCoursesContext.Provider>
  );
}

export function useSavedCourses() {
  const context = useContext(SavedCoursesContext);
  if (!context) {
    throw new Error("useSavedCourses must be used inside SavedCoursesProvider");
  }
  return context;
}
