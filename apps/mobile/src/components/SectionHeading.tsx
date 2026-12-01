import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../lib/theme";
import Eyebrow from "./Eyebrow";

export default function SectionHeading({ title, eyebrow }: { title: string; eyebrow?: string }) {
  return (
    <View style={styles.wrap}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.section, marginBottom: 14 },
  title: { color: colors.ink, fontFamily: "serif", fontSize: 24, lineHeight: 31 },
});
