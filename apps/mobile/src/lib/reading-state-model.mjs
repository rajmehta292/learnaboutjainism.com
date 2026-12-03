const MAX_READING_STATE_CHARS = 256_000;

export function emptyReadingState() {
  return { saved: [], completed: [] };
}

function normalizeIds(value, validTopicIds) {
  if (!Array.isArray(value)) return [];
  if (value.length > Math.max(validTopicIds.size * 4, 100)) {
    throw new RangeError("Saved reading state contains too many topic IDs.");
  }

  const seen = new Set();
  const result = [];
  for (const topicId of value) {
    if (typeof topicId !== "string" || !validTopicIds.has(topicId) || seen.has(topicId)) continue;
    seen.add(topicId);
    result.push(topicId);
  }
  return result;
}

export function parseReadingState(raw, validTopicIds) {
  if (!raw) return emptyReadingState();
  if (raw.length > MAX_READING_STATE_CHARS) {
    throw new RangeError("Saved reading state is too large to load safely.");
  }

  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    return emptyReadingState();
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return emptyReadingState();
  return {
    saved: normalizeIds(value.saved, validTopicIds),
    completed: normalizeIds(value.completed, validTopicIds),
  };
}

export function updateReadingState(current, action, topicId, validTopicIds) {
  if (!validTopicIds.has(topicId)) return current;

  if (action === "toggleSaved") {
    return {
      ...current,
      saved: current.saved.includes(topicId)
        ? current.saved.filter((savedId) => savedId !== topicId)
        : [topicId, ...current.saved],
    };
  }

  if (action === "markCompleted") {
    return current.completed.includes(topicId)
      ? current
      : { ...current, completed: [topicId, ...current.completed] };
  }

  if (action === "clearCompleted") {
    return current.completed.includes(topicId)
      ? { ...current, completed: current.completed.filter((completedId) => completedId !== topicId) }
      : current;
  }

  return current;
}

export function createSerializedStateWriter({ initialState, persist, onCommit, onError }) {
  let currentState = initialState;
  let available = false;
  let queue = Promise.resolve();

  return {
    initialize(state) {
      currentState = state;
      available = true;
      onCommit?.(state);
    },
    suspend() {
      available = false;
    },
    isAvailable() {
      return available;
    },
    getState() {
      return currentState;
    },
    update(change) {
      const operation = queue.then(async () => {
        if (!available) return false;

        const nextState = change(currentState);
        if (nextState === currentState) return true;

        try {
          await persist(nextState);
        } catch (error) {
          onError?.(error ?? new Error("Reading state could not be saved."));
          return false;
        }

        currentState = nextState;
        onCommit?.(nextState);
        onError?.(null);
        return true;
      });

      queue = operation.then(() => undefined, () => undefined);
      return operation;
    },
  };
}
