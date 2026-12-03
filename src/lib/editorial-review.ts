type ReviewSource = {
  title?: unknown;
  url?: unknown;
  source_type?: unknown;
  locator?: unknown;
};

type ReviewRecord = {
  status?: unknown;
  reviewed_by?: unknown;
  reviewer_qualification?: unknown;
  reviewed_on?: unknown;
  sources?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidDateOnly(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function isReviewedSource(value: unknown): value is ReviewSource {
  if (!isRecord(value)) return false;
  if (!isNonEmptyString(value.title) || !isNonEmptyString(value.source_type) || !isNonEmptyString(value.locator)) return false;
  if (!isNonEmptyString(value.url)) return false;

  try {
    return new URL(value.url).protocol === "https:";
  } catch {
    return false;
  }
}

/** Return true only when an article has a complete, date-valid review record and sourced locators. */
export function hasCompleteEditorialReview(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const review = value as ReviewRecord;

  return Boolean(
    review.status === "reviewed" &&
      isNonEmptyString(review.reviewed_by) &&
      isNonEmptyString(review.reviewer_qualification) &&
      isValidDateOnly(review.reviewed_on) &&
      Array.isArray(review.sources) &&
      review.sources.length > 0 &&
      review.sources.every(isReviewedSource),
  );
}
