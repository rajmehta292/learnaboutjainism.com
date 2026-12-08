import { StyleSheet, Text, View } from "react-native";
import Eyebrow from "../Eyebrow";
import Page from "../Page";
import { useThemedStyles, type AppPalette } from "../../lib/theme";

export default function JournalHiddenView() {
  const styles = useThemedStyles(createStyles);
  return (
    <Page>
      <View style={styles.wrap}>
        <Eyebrow>Journal privacy</Eyebrow>
        <Text accessibilityRole="header" style={styles.title}>Your journal is hidden</Text>
        <Text style={styles.body}>Return to the app to continue. Your writing stays saved on this device.</Text>
      </View>
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    wrap: { minHeight: 280, justifyContent: "center" },
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 30, lineHeight: 38, marginBottom: 8 },
    body: { color: palette.textSecondary, fontSize: 15, lineHeight: 23 },
  });
}
