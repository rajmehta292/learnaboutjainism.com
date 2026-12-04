/** Supported site locales, shared without depending on routing or React modules. */
export const siteLocales = ["en", "hi", "gu"] as const;

export type SiteLocale = (typeof siteLocales)[number];
