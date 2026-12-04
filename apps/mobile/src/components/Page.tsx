import type { PropsWithChildren, ReactNode, RefObject } from "react";
import { Platform, ScrollView, StyleSheet, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PAGE_CONTENT_FRAME } from "./page-layout.mjs";
import { pageKeyboardSettings } from "./page-keyboard.mjs";
import { useAppPalette, spacing } from "../lib/theme";

export default function Page({
  children,
  footer,
  contentStyle,
  keyboardAware = false,
  scrollViewRef,
  onScroll,
  onContentFrameLayout,
}: PropsWithChildren<{
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  keyboardAware?: boolean;
  scrollViewRef?: RefObject<ScrollViewInstance | null>;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onContentFrameLayout?: (event: LayoutChangeEvent) => void;
}>) {
  const keyboardSettings = pageKeyboardSettings(keyboardAware, Platform.OS);
  const palette = useAppPalette();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]} edges={["top", "left", "right"]}>
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={[styles.content, contentStyle]}
        onScroll={onScroll}
        scrollEventThrottle={onScroll ? 16 : undefined}
        keyboardShouldPersistTaps="handled"
        {...keyboardSettings}
      >
        <View style={PAGE_CONTENT_FRAME} onLayout={onContentFrameLayout}>
          {children}
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: spacing.page, paddingTop: 16, paddingBottom: 40 },
  footer: { marginTop: spacing.section },
});
