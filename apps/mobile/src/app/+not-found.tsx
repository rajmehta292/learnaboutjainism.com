import { Link } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import Page from "../components/Page";
import { MIN_TOUCH_TARGET_SIZE } from "../components/touch-target.mjs";
import { useThemedStyles, type AppPalette } from "../lib/theme";

export default function NotFoundScreen() {
  const styles = useThemedStyles(createStyles);
  return (
    <Page>
      <Text accessibilityRole="header" style={styles.title}>Page not found</Text>
      <Text style={styles.body}>That page is not part of the learning library.</Text>
      <Link href="/(tabs)" asChild>
        <Pressable accessibilityRole="link" style={styles.link}><Text style={styles.linkText}>Return to study</Text></Pressable>
      </Link>
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 30 },
    body: { color: palette.textSecondary, fontSize: 15, marginTop: 10 },
    link: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", marginTop: 20 },
    linkText: { color: palette.accent, fontWeight: "700" },
  });
}
