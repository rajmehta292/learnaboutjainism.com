import { StyleSheet, Text, View } from "react-native";
import { useThemedStyles, spacing, type AppPalette } from "../lib/theme";
import Eyebrow from "./Eyebrow";

export default function SectionHeading({ title, eyebrow }: { title: string; eyebrow?: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.wrap}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
    </View>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    wrap: { marginTop: spacing.section, marginBottom: 14 },
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 24, lineHeight: 31 },
  });
}
