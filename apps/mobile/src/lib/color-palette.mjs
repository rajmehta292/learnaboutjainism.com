export const LIGHT_PALETTE = Object.freeze({
  canvas: "#F6F3EC",
  surface: "#FCFAF5",
  surfaceMuted: "#E9E3D8",
  surfaceDanger: "#F7E8E2",
  divider: "#D5CCBD",
  outline: "#897D6C",
  textPrimary: "#2E2C28",
  textSecondary: "#625D55",
  accent: "#59644F",
  accentText: "#FFFFFF",
  accentWarm: "#77552F",
  destructive: "#8A3D32",
  statusDraft: "#725D47",
});

export const DARK_PALETTE = Object.freeze({
  canvas: "#171813",
  surface: "#22231D",
  surfaceMuted: "#2E2F28",
  surfaceDanger: "#3A2723",
  divider: "#4A4B42",
  outline: "#77786D",
  textPrimary: "#F1EEE4",
  textSecondary: "#C4BFAD",
  accent: "#B6C69B",
  accentText: "#20221B",
  accentWarm: "#E3BB79",
  destructive: "#F29C8F",
  statusDraft: "#D7B997",
});

export function paletteForScheme(scheme) {
  return scheme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
}

function relativeLuminance(color) {
  const channels = color.slice(1).match(/.{2}/g);
  if (color.length !== 7 || !channels) throw new TypeError(`Expected a six-digit hex color; received ${color}`);
  const [red, green, blue] = channels.map((channel) => {
    const value = Number.parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(firstColor, secondColor) {
  const firstLuminance = relativeLuminance(firstColor);
  const secondLuminance = relativeLuminance(secondColor);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}
