import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import { colors, spacing } from "../../lib/theme";

const links = [
  { label: "Visit the website", url: "https://learnaboutjainism.com/en" },
  { label: "Read the privacy policy", url: "https://learnaboutjainism.com/en/privacy" },
  { label: "How this library is reviewed", url: "https://learnaboutjainism.com/en/about-this-library" },
  { label: "Send feedback", url: "https://learnaboutjainism.com/en/feedback" },
];

export default function AboutScreen() {
  return (
    <Page>
      <Eyebrow>About the project</Eyebrow>
      <Text style={styles.title}>A careful guide to a living tradition</Text>
      <Text style={styles.body}>
        Learn About Jainism is a learning library for exploring Jain ideas, texts, communities, and practices. It aims to make room for different Jain traditions and to show where the library’s content is still being reviewed.
      </Text>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Editorial status</Text>
        <Text style={styles.noticeText}>
          The catalogue is broader than its reviewed content. Many topics remain drafts. Read them as a starting point for study, and consult qualified teachers and reliable sources for religious practice.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Project links</Text>
      <View style={styles.links}>
        {links.map((link) => (
          <Pressable key={link.url} accessibilityRole="link" onPress={() => { void Linking.openURL(link.url); }} style={({ pressed }) => [styles.link, pressed && styles.linkPressed]}>
            <Text style={styles.linkText}>{link.label}</Text>
            <Text style={styles.arrow}>↗</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.localData}>
        Saved topics, completed reading, and cached articles are kept on this device. The app does not ask for location, camera, microphone, contact, or notification access.
      </Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.ink, fontFamily: "serif", fontSize: 31, lineHeight: 39, marginBottom: 12 },
  body: { color: colors.quiet, fontSize: 16, lineHeight: 25 },
  notice: { backgroundColor: colors.stone, borderRadius: 14, padding: 17, marginTop: spacing.section },
  noticeTitle: { color: colors.ink, fontSize: 16, fontWeight: "700", marginBottom: 7 },
  noticeText: { color: colors.quiet, fontSize: 14, lineHeight: 21 },
  sectionTitle: { color: colors.ink, fontFamily: "serif", fontSize: 23, marginTop: spacing.section, marginBottom: 12 },
  links: { borderTopWidth: 1, borderTopColor: colors.line },
  link: { minHeight: 56, borderBottomWidth: 1, borderBottomColor: colors.line, alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  linkPressed: { opacity: 0.65 },
  linkText: { color: colors.leaf, fontSize: 15, fontWeight: "600" },
  arrow: { color: colors.brass, fontSize: 17 },
  localData: { color: colors.quiet, fontSize: 12, lineHeight: 18, marginTop: spacing.section },
});
