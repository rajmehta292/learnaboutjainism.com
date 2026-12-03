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
      "The Learn About Jainism mobile app stores saved topics, reading progress, opened article copies, reminder choices, and journal entries on your device. These are not synced to an account. Journal entries are kept in the app's local database and are not uploaded. Anyone with access to an unlocked device may read them. Device backups may include app data, depending on your platform settings. The app does not provide a separate journal passcode or custom database encryption. If you export an entry using the device share sheet, the destination you choose may retain its own copy. When you open or refresh a library article, your device connects securely to learnaboutjainism.com. Our website hosting provider, Cloudflare, receives the IP address used for the connection and request details such as the article address, approximate country, time, and response status. Cloudflare samples some website requests and keeps available records for at least 31 days. Sampling may omit requests, and the fields and retention period depend on the hosting plan. Cloudflare also makes live service logs available to help us troubleshoot; these live logs are not stored. This connection information helps deliver and protect the website and investigate service problems. The article address can indicate which topic you opened. Reflection reminders are optional; permission is requested only after you save a schedule, and notification text does not include your selected themes or journal content. The app has no reader account, advertising, or analytics software and does not ask for your location, camera, microphone, or contacts. For a privacy question or request about website connection records, contact raj.dmehta292@gmail.com. Please do not include passwords or other private information in a public feedback report.",
    ]);
    sections.push([
      "Links to readings",
      "When you open a reading link in the mobile app, the link is handed to your device's default browser. The destination website may receive basic browser connection details, such as your IP address, under its own privacy policy. The app uses fixed reading links and does not include your selected themes, reminder schedule, practice label, or journal text in those links.",
      "mobile-source-links",
    ]);
    sections.push([
      "Links to readings",
      "When you open a reading link in the mobile app, the link is handed to your device's default browser. The destination website may receive basic browser connection details, such as your IP address, under its own privacy policy. The app uses fixed reading links and does not include your selected themes, reminder schedule, practice label, or journal text in those links.",
      "mobile-source-links",
    ]);
    sections.push([
      "Delete mobile app data",
      "Saved topics, completed reading, opened article copies, reminder settings, and journal entries are stored on your device. Deleting Learn About Jainism removes the app's local copies, including its journal database. It does not remove entries you exported or copies held in a device backup; backup providers apply their own retention and deletion rules. On Android, clear the app's storage in Android Settings; menu names vary by device. You can turn off reflection reminders from the Reflect screen at any time. The app has no reader account or server-side reading history or journal to delete. Cloudflare may keep sampled website connection records that include an IP address and requested article address for at least 31 days, based on its plan-specific retention schedule. We cannot find or remove an individual sampled record from the hosting dashboard. To ask us about a privacy request, email raj.dmehta292@gmail.com with the subject “Mobile data deletion request.” We will review what information is available and explain the next step. Please do not send passwords or unnecessary sensitive information.",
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
