function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidDateOnly(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function isReviewedSource(value) {
  if (!isRecord(value)) return false;
  if (!isNonEmptyString(value.title) || !isNonEmptyString(value.source_type) || !isNonEmptyString(value.locator)) return false;
  if (!isNonEmptyString(value.url)) return false;
  try {
    return new URL(value.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function hasCompleteEditorialReview(value) {
  return Boolean(
    isRecord(value) &&
      value.status === "reviewed" &&
      isNonEmptyString(value.reviewed_by) &&
      isNonEmptyString(value.reviewer_qualification) &&
      isValidDateOnly(value.reviewed_on) &&
      Array.isArray(value.sources) &&
      value.sources.length > 0 &&
      value.sources.every(isReviewedSource),
  );
}

function projectSource(source) {
  const fields = [
    "title", "url", "source_type", "tradition", "edition", "translator",
    "locator", "author", "transliteration", "translation", "notes",
  ];
  return Object.fromEntries(fields
    .filter((field) => typeof source[field] === "string")
    .map((field) => [field, source[field]]));
}

export function sanitizeReaderFacingTopic(value, includeReview = true) {
  if (!isRecord(value)) return {};
  const safe = {};
  if (typeof value.title === "string") safe.title = value.title;
  if (typeof value.overview === "string") safe.overview = value.overview;

  if (includeReview && hasCompleteEditorialReview(value.editorial_review)) {
    const review = value.editorial_review;
    safe.editorial_review = {
      status: "reviewed",
      reviewed_by: review.reviewed_by,
      reviewer_qualification: review.reviewer_qualification,
      reviewed_on: review.reviewed_on,
      sources: review.sources.map(projectSource),
    };
    if (Array.isArray(value.misconceptions) && value.misconceptions.every((item) =>
      isRecord(item) && typeof item.myth === "string" && typeof item.reality === "string",
    )) {
      safe.misconceptions = value.misconceptions.map(({ myth, reality }) => ({ myth, reality }));
    }
  }

  return safe;
}
