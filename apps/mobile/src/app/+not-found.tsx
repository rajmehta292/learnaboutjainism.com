import { Link } from "expo-router";
import { StyleSheet, Text } from "react-native";
import Page from "../components/Page";
import { colors } from "../lib/theme";

export default function NotFoundScreen() {
  return (
    <Page>
      <Text style={styles.title}>Page not found</Text>
      <Text style={styles.body}>That page is not part of the learning library.</Text>
      <Link href="/(tabs)" style={styles.link}>Return to study</Link>
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.ink, fontFamily: "serif", fontSize: 30 },
  body: { color: colors.quiet, fontSize: 15, marginTop: 10 },
  link: { color: colors.leaf, fontWeight: "700", marginTop: 20 },
});
