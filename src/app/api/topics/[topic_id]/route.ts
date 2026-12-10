import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import ontology from "@/data/ontology.json";
import { isCatalogTopicId } from "@/lib/catalog-id-contract.mjs";
import { hasCompleteEditorialReview, sanitizeReaderFacingTopic } from "@/lib/editorial-review";

type TopicIndexRecord = {
  topic_id: string;
  title: string;
  domain: string;
};

const topicsDirectory = path.join(process.cwd(), "src", "data", "topics");
const topicIndex = new Map<string, TopicIndexRecord>(
  ontology.domains.flatMap((domain) =>
    domain.topics.map((topic) => [topic.topic_id, { ...topic, domain: domain.domain }] as const),
  ),
);

export const dynamic = "force-static";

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
  if (!isCatalogTopicId(topicId)) {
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
      editorial_review?: unknown;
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
      content: sanitizeReaderFacingTopic(content, reviewed),
      editorialStatus: reviewed ? "reviewed" : "draft",
      editorialNote: "This topic is a starting point. Explore reliable sources and the perspectives of different Jain communities as you continue learning.",
    });
  } catch {
    return NextResponse.json({ success: false, error: "Topic content could not be read." }, { status: 500 });
  }
}
