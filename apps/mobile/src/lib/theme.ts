import { useMemo } from "react";
import { useColorScheme } from "react-native";
import { paletteForScheme } from "./color-palette.mjs";

export { DARK_PALETTE, LIGHT_PALETTE, contrastRatio, paletteForScheme } from "./color-palette.mjs";

export type AppPalette = Readonly<{
  canvas: string;
  surface: string;
  surfaceMuted: string;
  surfaceDanger: string;
  divider: string;
  outline: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentText: string;
  accentWarm: string;
  destructive: string;
  statusDraft: string;
}>;

export function useAppPalette(): AppPalette {
  return paletteForScheme(useColorScheme()) as AppPalette;
}

export function useThemedStyles<T>(createStyles: (palette: AppPalette) => T): T {
  const palette = useAppPalette();
  const styles = useMemo(() => createStyles(palette), [createStyles, palette]);
  return styles;
}

export const spacing = {
  page: 22,
  card: 18,
  section: 30,
};
