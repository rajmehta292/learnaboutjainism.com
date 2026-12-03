import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n/messages";
import { routing, type SiteLocale } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.publishedLocales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: SiteLocale }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!routing.locales.includes(locale)) return {};
  return {
    title: getMessages(locale).Privacy.title,
    alternates: { canonical: `/${locale}/privacy` },
    robots: { index: true, follow: true },
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: SiteLocale }> }) {
  const { locale } = await params;
  if (!routing.locales.includes(locale)) notFound();
  const copy = getMessages(locale).Privacy;
  const sections: [string, string, string?][] = [
    [copy.signinTitle, copy.signin],
    [copy.readingTitle, copy.reading],
    [copy.notesTitle, copy.notes],
    [copy.storageTitle, copy.storage],
    [copy.manageTitle, copy.manage],
    [copy.staffTitle, copy.staff],
    [copy.googleTitle, copy.google],
  ];
  if (locale === "en") {
    sections.push([
      "Mobile app",
      "The Learn About Jainism mobile app stores saved topics, reading progress, and cached article copies on your device. This information is not synced to a reader account. When you open or refresh an article, the app sends an HTTPS request to learnaboutjainism.com. Cloudflare, our hosting and network provider, receives the connection IP address and request details such as the article path, country, time, and response status. The domain's sampled HTTP request analytics can be viewed in the site owner's dashboard and are retained for at least 31 days; sampling may omit requests, and available fields and exact retention depend on the plan. Separately, Cloudflare Pages Function logs are available as a live stream and are not stored. The request data helps deliver and protect the site and investigate service problems. The article path can show which topic was requested. Some beta versions of the app offer optional local reflection reminders. If you choose to enable them, the schedule and selected themes stay on your device; permission is requested only after you save your choices, and the notification uses a general message rather than the selected theme or journal text. The app does not include advertising or analytics SDKs, does not create a reader account, and does not request access to your device location, camera, microphone, or contacts. Reading progress and cached articles stay on your device. Journaling is not currently available in the app. For a privacy question or request about hosting request data, contact raj.dmehta292@gmail.com; please do not include passwords or other private information in a public feedback report.",
    ]);
    sections.push([
      "Delete mobile app data",
      "Saved topics, completed reading, and cached articles are stored only on your device. To remove them, delete Learn About Jainism from an iPhone or clear the app's storage in Android Settings; menu names vary by device. The app has no reader account or server-side reading history to delete. In a later release, if you turn on local reflection reminders, you can turn them off from the Reflect screen; their schedule is stored on your device. Cloudflare may retain sampled network request records that include an IP address and requested article path for at least 31 days. Those records are held by our network provider under its plan-specific retention schedule, and we cannot find or remove an individual sampled event from the site dashboard. To ask us about a privacy request, email raj.dmehta292@gmail.com with the subject “Mobile data deletion request.” We will review what information is available to us and explain the next step. Please do not send passwords or unnecessary sensitive information.",
      "delete-mobile-data",
    ]);
  }

  return (
    <main className="editorial-page" id="main-content">
      <div className="site-container">
        <article className="editorial-copy">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.intro}</p>
          {sections.map(([heading, body, id]) => (
            <section key={heading} id={id}>
              <h2>{heading}</h2>
              <p>{body}</p>
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
