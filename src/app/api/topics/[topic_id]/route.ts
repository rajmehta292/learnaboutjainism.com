import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import ontology from "@/data/ontology.json";

type TopicIndexRecord = {
  topic_id: string;
  title: string;
  domain: string;
};

type ReviewedSource = {
  title?: string;
  url?: string;
  source_type?: string;
  locator?: string;
};

type EditorialReview = {
  status?: string;
  reviewed_by?: string;
  reviewer_qualification?: string;
  reviewed_on?: string;
  sources?: ReviewedSource[];
};

const topicsDirectory = path.join(process.cwd(), "src", "data", "topics");
const topicIndex = new Map<string, TopicIndexRecord>(
  ontology.domains.flatMap((domain) =>
    domain.topics.map((topic) => [topic.topic_id, { ...topic, domain: domain.domain }] as const),
  ),
);

export const dynamic = "force-static";

function hasCompleteEditorialReview(review?: EditorialReview) {
  const validDate = Boolean(
    review?.reviewed_on &&
      /^\d{4}-\d{2}-\d{2}$/.test(review.reviewed_on) &&
      !Number.isNaN(Date.parse(`${review.reviewed_on}T00:00:00Z`)),
  );
  const validSources = Array.isArray(review?.sources) && review.sources.length > 0 && review.sources.every((source) => {
    try {
      return Boolean(
        source.title?.trim() &&
          new URL(source.url ?? "").protocol === "https:" &&
          source.source_type?.trim() &&
          source.locator?.trim(),
      );
    } catch {
      return false;
    }
  });

  return Boolean(
    review?.status === "reviewed" &&
      review.reviewed_by?.trim() &&
      review.reviewer_qualification?.trim() &&
      validDate &&
      validSources,
  );
}

export function generateStaticParams() {
  return [...topicIndex.keys()]
    .filter((topicId) => fs.existsSync(path.join(topicsDirectory, `${topicId}.json`)))
    .map((topic_id) => ({ topic_id }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ topic_id: string }> },
) {
  const { topic_id: topicId } = await params;
  if (!/^D\d{2}\.T\d{3}$/.test(topicId)) {
    return NextResponse.json({ success: false, error: "Topic not found." }, { status: 404 });
  }

  const indexedTopic = topicIndex.get(topicId);
  const filePath = path.join(topicsDirectory, `${topicId}.json`);
  if (!indexedTopic || !fs.existsSync(filePath)) {
    return NextResponse.json({ success: false, error: "Topic not found." }, { status: 404 });
  }

  try {
    const content = JSON.parse(fs.readFileSync(filePath, "utf8")) as {
      title?: string;
      editorial_review?: EditorialReview;
      [key: string]: unknown;
    };
    const reviewed = hasCompleteEditorialReview(content.editorial_review);

    return NextResponse.json({
      success: true,
      topic: {
        id: topicId,
        title: content.title?.trim() || indexedTopic.title,
        domain: indexedTopic.domain,
      },
      content,
      editorialStatus: reviewed ? "reviewed" : "draft",
      editorialNote: "This topic is a starting point. Explore reliable sources and the perspectives of different Jain communities as you continue learning.",
    });
  } catch {
    return NextResponse.json({ success: false, error: "Topic content could not be read." }, { status: 500 });
  }
}
