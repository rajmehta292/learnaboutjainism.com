import { StyleSheet, Text } from "react-native";
import { colors } from "../lib/theme";

export default function Eyebrow({ children }: { children: string }) {
  return <Text style={styles.text}>{children.toLocaleUpperCase()}</Text>;
}

const styles = StyleSheet.create({
  text: {
    color: colors.brass,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 10,
  },
});
