import { siteLocales } from "./locale";

export const routing = {
  locales: siteLocales,
  publishedLocales: siteLocales,
  defaultLocale: 'en',
} as const;

export type { SiteLocale } from "./locale";

export { LocalizedLink as Link } from './LocalizedLink';
