import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ReadingStateProvider } from "../lib/reading-state";
import { colors } from "../lib/theme";

export default function RootLayout() {
  return (
    <ReadingStateProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="path/[pathId]" />
        <Stack.Screen name="topic/[topicId]" />
      </Stack>
    </ReadingStateProvider>
  );
}
