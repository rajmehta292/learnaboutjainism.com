import { useEffect, useState } from "react";
import { AppState, Platform } from "react-native";

/** Keep journal text off the app's visible screen after it moves to the background. */
export function useJournalForeground() {
  const [foreground, setForeground] = useState(() =>
    Platform.OS === "web" || AppState.currentState === null || AppState.currentState === "active",
  );

  useEffect(() => {
    if (Platform.OS === "web") return;
    const subscription = AppState.addEventListener("change", (state) => {
      setForeground(state === "active");
    });
    return () => subscription.remove();
  }, []);

  return foreground;
}
