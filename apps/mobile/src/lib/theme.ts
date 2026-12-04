import { LIGHT_PALETTE } from "./color-palette.mjs";

export { DARK_PALETTE, LIGHT_PALETTE, contrastRatio, paletteForScheme } from "./color-palette.mjs";

// Legacy light-mode names stay available until every screen adopts the semantic tokens.
export const colors = {
  canvas: LIGHT_PALETTE.canvas,
  paper: LIGHT_PALETTE.surface,
  stone: LIGHT_PALETTE.surfaceMuted,
  line: LIGHT_PALETTE.divider,
  ink: LIGHT_PALETTE.textPrimary,
  quiet: LIGHT_PALETTE.textSecondary,
  brass: LIGHT_PALETTE.accentWarm,
  leaf: LIGHT_PALETTE.accent,
  white: LIGHT_PALETTE.accentText,
  draft: LIGHT_PALETTE.statusDraft,
};

export const spacing = {
  page: 22,
  card: 18,
  section: 30,
};
