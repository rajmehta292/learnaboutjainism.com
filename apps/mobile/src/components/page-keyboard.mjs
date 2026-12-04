/**
 * @param {boolean} enabled
 * @param {string} platform
 * @returns {{ automaticallyAdjustKeyboardInsets: boolean, keyboardDismissMode: "none" | "interactive" | "on-drag" }}
 */
export function pageKeyboardSettings(enabled, platform) {
  if (!enabled) {
    return { automaticallyAdjustKeyboardInsets: false, keyboardDismissMode: "none" };
  }

  if (platform === "ios") {
    return { automaticallyAdjustKeyboardInsets: true, keyboardDismissMode: "interactive" };
  }

  if (platform === "android") {
    return { automaticallyAdjustKeyboardInsets: false, keyboardDismissMode: "on-drag" };
  }

  return { automaticallyAdjustKeyboardInsets: false, keyboardDismissMode: "none" };
}
