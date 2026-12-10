export const CATALOG_TOPIC_COUNT: number;
export const CATALOG_PATH_COUNT: number;

export function isCatalogTopicId(value: unknown): value is string;
export function isCatalogPathId(value: unknown): value is string;
export function normalizeReadingPathId(value: unknown): string | null;
