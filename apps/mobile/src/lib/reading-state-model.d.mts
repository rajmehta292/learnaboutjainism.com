export type ReadingState = {
  saved: string[];
  completed: string[];
};

export type ReadingStateAction = "toggleSaved" | "markCompleted" | "clearCompleted";

export class ReadingStateFormatError extends Error {}

export function emptyReadingState(): ReadingState;
export function parseReadingState(raw: string | null, validTopicIds: ReadonlySet<string>): ReadingState;
export function updateReadingState(
  current: ReadingState,
  action: ReadingStateAction,
  topicId: string,
  validTopicIds: ReadonlySet<string>,
): ReadingState;

export function createSerializedStateWriter(options: {
  initialState: ReadingState;
  persist: (state: ReadingState) => Promise<void>;
  onCommit?: (state: ReadingState) => void;
  onError?: (error: unknown | null) => void;
}): {
  initialize: (state: ReadingState) => void;
  suspend: () => void;
  isAvailable: () => boolean;
  getState: () => ReadingState;
  update: (change: (state: ReadingState) => ReadingState) => Promise<boolean>;
};
