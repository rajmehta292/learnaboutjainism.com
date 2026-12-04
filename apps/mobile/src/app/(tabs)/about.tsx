import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import { useThemedStyles, spacing, type AppPalette } from "../../lib/theme";

const links = [
  { label: "Visit the website", url: "https://learnaboutjainism.com/en" },
  { label: "Read the privacy policy", url: "https://learnaboutjainism.com/en/privacy" },
  { label: "About the library", url: "https://learnaboutjainism.com/en/about-this-library" },
  { label: "Suggest a correction or accessibility fix", url: "https://github.com/rajmehta292/learnaboutjainism.com/issues/new?template=reader-feedback.yml" },
];

export default function AboutScreen() {
  const styles = useThemedStyles(createStyles);
  return (
    <Page>
      <Eyebrow>About Learn About Jainism</Eyebrow>
      <Text accessibilityRole="header" style={styles.title}>A careful guide to a living tradition</Text>
      <Text style={styles.body}>
        Learn About Jainism is a learning library for exploring Jain ideas, texts, communities, and practices. It makes room for the many traditions and voices found across Jain communities.
      </Text>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Explore with care</Text>
        <Text style={styles.noticeText}>
          Articles vary in depth, and Jain communities carry many perspectives. Explore more than one source and learn from teachers within your community.
        </Text>
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>How references are checked</Text>
        <Text style={styles.noticeText}>
          We show references after a reviewer records their background and review date and confirms the text, edition, and exact passage. A topic marked “A starting point” has not completed that process. A source review helps you follow the material; it does not mean every Jain community shares one interpretation.
        </Text>
      </View>

      <Text accessibilityRole="header" style={styles.sectionTitle}>Learn more</Text>
      <View style={styles.links}>
        {links.map((link) => (
          <Pressable key={link.url} accessibilityRole="link" onPress={() => { void Linking.openURL(link.url); }} style={({ pressed }) => [styles.link, pressed && styles.linkPressed]}>
            <Text style={styles.linkText}>{link.label}</Text>
            <Text style={styles.arrow}>↗</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Your app data and website account are separate</Text>
        <Text style={styles.noticeText}>
          Saved topics, reading progress, the article cache, journal entries, reflection choices, and reminders are kept by this app on this device. The app does not sign in to or sync with a website account. Using the same email for your phone and the website does not connect them; phone backup settings are separate.
        </Text>
        <Text style={styles.localData}>
          Device backups are controlled by your phone settings. Journal export creates a temporary file for the share menu; a place you choose may keep a copy. See the privacy policy for details about online article requests and backups.
        </Text>
      </View>
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 31, lineHeight: 39, marginBottom: 12 },
    body: { color: palette.textSecondary, fontSize: 16, lineHeight: 25 },
    notice: { backgroundColor: palette.surfaceMuted, borderRadius: 14, padding: 17, marginTop: spacing.section },
    noticeTitle: { color: palette.textPrimary, fontSize: 16, fontWeight: "700", marginBottom: 7 },
    noticeText: { color: palette.textSecondary, fontSize: 14, lineHeight: 21 },
    sectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 23, marginTop: spacing.section, marginBottom: 12 },
    links: { borderTopWidth: 1, borderTopColor: palette.divider },
    link: { minHeight: 56, borderBottomWidth: 1, borderBottomColor: palette.divider, alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
    linkPressed: { opacity: 0.65 },
    linkText: { color: palette.accent, fontSize: 15, fontWeight: "600" },
    arrow: { color: palette.accentWarm, fontSize: 17 },
    localData: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 10 },
  });
}
