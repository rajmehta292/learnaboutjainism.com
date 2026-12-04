import type { PropsWithChildren, ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PAGE_CONTENT_FRAME } from "./page-layout.mjs";
import { pageKeyboardSettings } from "./page-keyboard.mjs";
import { colors, spacing } from "../lib/theme";

export default function Page({
  children,
  footer,
  contentStyle,
  keyboardAware = false,
}: PropsWithChildren<{ footer?: ReactNode; contentStyle?: StyleProp<ViewStyle>; keyboardAware?: boolean }>) {
  const keyboardSettings = pageKeyboardSettings(keyboardAware, Platform.OS);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={[styles.content, contentStyle]}
        keyboardShouldPersistTaps="handled"
        {...keyboardSettings}
      >
        <View style={PAGE_CONTENT_FRAME}>
          {children}
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: spacing.page, paddingTop: 16, paddingBottom: 40 },
  footer: { marginTop: spacing.section },
});
