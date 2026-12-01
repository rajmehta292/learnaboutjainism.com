import Storage from "expo-sqlite/kv-store";
import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";

const STORAGE_KEY = "learn-about-jainism:reading-state:v1";

export type ReadingState = {
  saved: string[];
  completed: string[];
};

type ReadingStateContextValue = ReadingState & {
  ready: boolean;
  toggleSaved: (topicId: string) => void;
  markCompleted: (topicId: string) => void;
  clearCompleted: (topicId: string) => void;
};

const emptyState: ReadingState = { saved: [], completed: [] };
const ReadingStateContext = createContext<ReadingStateContextValue | null>(null);

function readState(raw: string | null): ReadingState {
  if (!raw) return emptyState;
  try {
    const value = JSON.parse(raw) as Partial<ReadingState>;
    return {
      saved: Array.isArray(value.saved) ? value.saved.filter((id): id is string => typeof id === "string") : [],
      completed: Array.isArray(value.completed) ? value.completed.filter((id): id is string => typeof id === "string") : [],
    };
  } catch {
    return emptyState;
  }
}

export function ReadingStateProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState(emptyState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    Storage.getItem(STORAGE_KEY)
      .then((value) => {
        if (active) setState(readState(value));
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true);
      });
    return () => { active = false; };
  }, []);

  function update(change: (current: ReadingState) => ReadingState) {
    setState((current) => {
      const next = change(current);
      void Storage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }

  const value = useMemo<ReadingStateContextValue>(() => ({
    ...state,
    ready,
    toggleSaved: (topicId) => update((current) => ({
      ...current,
      saved: current.saved.includes(topicId)
        ? current.saved.filter((id) => id !== topicId)
        : [topicId, ...current.saved],
    })),
    markCompleted: (topicId) => update((current) => ({
      ...current,
      completed: current.completed.includes(topicId) ? current.completed : [topicId, ...current.completed],
    })),
    clearCompleted: (topicId) => update((current) => ({
      ...current,
      completed: current.completed.filter((id) => id !== topicId),
    })),
  }), [ready, state]);

  return <ReadingStateContext.Provider value={value}>{children}</ReadingStateContext.Provider>;
}

export function useReadingState() {
  const value = useContext(ReadingStateContext);
  if (!value) throw new Error("useReadingState must be used inside ReadingStateProvider.");
  return value;
}
