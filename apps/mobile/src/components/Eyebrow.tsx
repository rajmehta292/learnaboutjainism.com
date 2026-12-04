import { StyleSheet, Text } from "react-native";
import { useThemedStyles, type AppPalette } from "../lib/theme";

export default function Eyebrow({ children }: { children: string }) {
  const styles = useThemedStyles(createStyles);
  return <Text style={styles.text}>{children.toLocaleUpperCase()}</Text>;
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    text: {
      color: palette.accentWarm,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1.5,
      marginBottom: 10,
    },
  });
}
