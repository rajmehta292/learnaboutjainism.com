import Storage from "expo-sqlite/kv-store";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from "react";
import { topicById } from "../data/catalog";
import {
  createSerializedStateWriter,
  emptyReadingState,
  parseReadingState,
  updateReadingState,
  type ReadingState,
} from "./reading-state-model.mjs";

const STORAGE_KEY = "learn-about-jainism:reading-state:v1";
const VALID_TOPIC_IDS = new Set(topicById.keys());

type ReadingStateContextValue = ReadingState & {
  ready: boolean;
  canWrite: boolean;
  pending: boolean;
  storageError: string;
  retryLoad: () => void;
  toggleSaved: (topicId: string) => Promise<boolean>;
  markCompleted: (topicId: string) => Promise<boolean>;
  clearCompleted: (topicId: string) => Promise<boolean>;
};

const ReadingStateContext = createContext<ReadingStateContextValue | null>(null);

export function ReadingStateProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<ReadingState>(emptyReadingState);
  const [ready, setReady] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [storageError, setStorageError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const pendingCountRef = useRef(0);
  const [writer] = useState(() => createSerializedStateWriter({
      initialState: emptyReadingState(),
      persist: (next) => Storage.setItem(STORAGE_KEY, JSON.stringify(next)),
      onCommit: setState,
      onError: (error) => {
        setStorageError(error !== null
          ? "Your reading list could not be saved on this device. Please try again."
          : "");
      },
    }));

  useEffect(() => {
    let active = true;
    writer.suspend();

    Storage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        writer.initialize(parseReadingState(raw, VALID_TOPIC_IDS));
        setCanWrite(true);
      })
      .catch(() => {
        if (!active) return;
        writer.suspend();
        setStorageError("Your reading list could not be opened on this device.");
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => { active = false; };
  }, [reloadCount, writer]);

  const retryLoad = useCallback(() => {
    writer.suspend();
    setReady(false);
    setCanWrite(false);
    setStorageError("");
    setReloadCount((count) => count + 1);
  }, [writer]);

  const update = useCallback((change: (current: ReadingState) => ReadingState) => {
    if (!writer.isAvailable()) return Promise.resolve(false);

    pendingCountRef.current += 1;
    setPendingCount(pendingCountRef.current);
    return writer.update(change).finally(() => {
      pendingCountRef.current = Math.max(0, pendingCountRef.current - 1);
      setPendingCount(pendingCountRef.current);
    });
  }, [writer]);

  const value = useMemo<ReadingStateContextValue>(() => ({
    ...state,
    ready,
    canWrite,
    pending: pendingCount > 0,
    storageError,
    retryLoad,
    toggleSaved: (topicId) => update((current) => updateReadingState(current, "toggleSaved", topicId, VALID_TOPIC_IDS)),
    markCompleted: (topicId) => update((current) => updateReadingState(current, "markCompleted", topicId, VALID_TOPIC_IDS)),
    clearCompleted: (topicId) => update((current) => updateReadingState(current, "clearCompleted", topicId, VALID_TOPIC_IDS)),
  }), [canWrite, pendingCount, ready, retryLoad, state, storageError, update]);

  return <ReadingStateContext.Provider value={value}>{children}</ReadingStateContext.Provider>;
}

export function useReadingState() {
  const value = useContext(ReadingStateContext);
  if (!value) throw new Error("useReadingState must be used inside ReadingStateProvider.");
  return value;
}
