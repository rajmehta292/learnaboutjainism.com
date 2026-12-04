import { Link } from "expo-router";
import { StyleSheet, Text } from "react-native";
import Page from "../components/Page";
import { useThemedStyles, type AppPalette } from "../lib/theme";

export default function NotFoundScreen() {
  const styles = useThemedStyles(createStyles);
  return (
    <Page>
      <Text style={styles.title}>Page not found</Text>
      <Text style={styles.body}>That page is not part of the learning library.</Text>
      <Link href="/(tabs)" style={styles.link}>Return to study</Link>
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 30 },
    body: { color: palette.textSecondary, fontSize: 15, marginTop: 10 },
    link: { color: palette.accent, fontWeight: "700", marginTop: 20 },
  });
}
