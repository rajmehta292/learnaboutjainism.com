import { Stack } from "expo-router";
import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { ReadingStateProvider } from "../lib/reading-state";
import { colors } from "../lib/theme";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function ReflectionNotificationRoute() {
  const router = useRouter();
  const response = Notifications.useLastNotificationResponse();
  const lastHandled = useRef("");

  useEffect(() => {
    if (Platform.OS === "web" || !response) return;
    const notification = response.notification;
    const key = notification.request.identifier + ":" + notification.date;
    if (key === lastHandled.current) return;
    if (
      response.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER
      && notification.request.content.data?.screen === "reflect"
    ) {
      lastHandled.current = key;
      router.push("/(tabs)/reflect");
      void Notifications.clearLastNotificationResponseAsync();
    }
  }, [response, router]);

  return null;
}

export default function RootLayout() {
  return (
    <ReadingStateProvider>
      <ReflectionNotificationRoute />
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="journal" />
        <Stack.Screen name="path/[pathId]" />
        <Stack.Screen name="topic/[topicId]" />
      </Stack>
    </ReadingStateProvider>
  );
}
