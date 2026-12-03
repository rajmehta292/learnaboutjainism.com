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
      "The Learn About Jainism mobile app stores saved topics, reading progress, and copies of opened articles on your device. This information is not synced to an account. When you open or refresh an article, your device connects securely to learnaboutjainism.com. Our website hosting provider, Cloudflare, receives the IP address used for the connection and request details such as the article address, approximate country, time, and response status. Cloudflare samples some website requests and keeps available records for at least 31 days. Sampling may omit requests, and the fields and retention period depend on the hosting plan. Cloudflare also makes live service logs available to help us troubleshoot; these live logs are not stored. This connection information helps deliver and protect the website and investigate service problems. The article address can indicate which topic you opened. The iPhone app currently offers optional reflection reminders. If you enable them, the schedule and selected themes stay on your device. Notification permission is requested only after you save a schedule, and the general notification does not include your selected themes or journal content. The app has no reader account, advertising, or analytics software and does not ask for your location, camera, microphone, or contacts. Reading progress and saved article copies stay on your device. Journaling is not currently available in the iPhone app. For a privacy question or request about website connection records, contact raj.dmehta292@gmail.com. Please do not include passwords or other private information in a public feedback report.",
    ]);
    sections.push([
      "Delete mobile app data",
      "Saved topics, completed reading, opened article copies, and reminder settings are stored on your device. To remove them, delete Learn About Jainism from your iPhone. When the Android app becomes available, you can clear its app storage in Android Settings; menu names vary by device. You can turn off reflection reminders from the Reflect screen at any time. The app has no reader account or server-side reading history to delete. Cloudflare may keep sampled website connection records that include an IP address and requested article address for at least 31 days, based on its plan-specific retention schedule. We cannot find or remove an individual sampled record from the hosting dashboard. To ask us about a privacy request, email raj.dmehta292@gmail.com with the subject “Mobile data deletion request.” We will review what information is available and explain the next step. Please do not send passwords or unnecessary sensitive information.",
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
