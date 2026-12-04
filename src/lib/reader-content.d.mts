export type ReaderTopicSource = {
  title: string;
  url: string;
  source_type: string;
  locator: string;
  tradition?: string;
  edition?: string;
  translator?: string;
  author?: string;
  transliteration?: string;
  translation?: string;
  notes?: string;
};

export type ReaderTopicContent = {
  title?: string;
  overview?: string;
  editorial_review?: {
    status: "reviewed";
    reviewed_by: string;
    reviewer_qualification: string;
    reviewed_on: string;
    sources: ReaderTopicSource[];
  };
  misconceptions?: Array<{ myth: string; reality: string }>;
};

export function hasCompleteEditorialReview(value: unknown): boolean;
export function sanitizeReaderFacingTopic(value: unknown, includeReview?: boolean): ReaderTopicContent;
