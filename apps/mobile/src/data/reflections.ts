import { reflectionChoicesForThemes } from "../lib/reflection-choice-model.mjs";

export type ReflectionThemeId = "ahimsa" | "anekantavada" | "aparigraha" | "compassion" | "careful-speech";

export type DailyReflection = {
  id: string;
  theme: ReflectionThemeId;
  title: string;
  prompt: string;
  context: string;
  topicId: string;
  topicLabel: string;
  sourceTitle: string;
  sourceUrl: string;
};

export const reflectionThemes: { id: ReflectionThemeId; label: string; description: string }[] = [
  { id: "ahimsa", label: "Ahimsa", description: "Care toward living beings" },
  { id: "anekantavada", label: "Anekāntavāda", description: "Consider the many aspects of a question" },
  { id: "aparigraha", label: "Aparigraha", description: "Notice attachment without judgment" },
  { id: "compassion", label: "Compassion", description: "Notice where kindness may help" },
  { id: "careful-speech", label: "Careful speech", description: "Attend to truth, context, and impact" },
];

// These are invitations to reflect, not religious instructions or universal observance rules.
// The source links are reading aids; each daily prompt is a contemporary reflection, not a quotation.
export const dailyReflections: DailyReflection[] = [
  {
    id: "care-for-living-beings",
    theme: "ahimsa",
    title: "Care for living beings",
    prompt: "Where might one choice today reduce harm or offer care to a living being?",
    context: "The Ācārāṅga Sūtra reflects on living beings' experience of pain and attachment to life. This optional question is a modern reflection on careful action, not a complete account of Jain ahiṃsā or a rule for every situation.",
    topicId: "D13.T002",
    topicLabel: "Explore Ahimsa",
    sourceTitle: "Ācārāṅga Sūtra I.2.3.4 · Jacobi, 1884 translation",
    sourceUrl: "https://jainworld.jainworld.com/JWEnglish/WG922-1884%20-The%20Sacred%20Books%20of%20East%20-%20Vol%2022%20of%2050%20-%20Jain%20Sutras%20-%20Part%201%20Of%202.pdf#page=122",
  },
  {
    id: "another-perspective",
    theme: "anekantavada",
    title: "Look for a missing aspect",
    prompt: "What facts or standpoints might you not yet have considered in this situation?",
    context: "Anekāntavāda concerns the many-sided nature of reality and the limits of one-sided claims. Listening to another person can be a reflection inspired by this teaching; it does not mean every opinion is equally accurate.",
    topicId: "D09.T001",
    topicLabel: "Explore Anekantavada",
    sourceTitle: "Jeffery D. Long, “Diversity as the Nature of Reality,” pp. 18–20",
    sourceUrl: "https://iccr.gov.in/sites/default/files/2023-01/9789351501749_Web.pdf#page=42",
  },
  {
    id: "hold-lightly",
    theme: "aparigraha",
    title: "Notice attachment",
    prompt: "Is there one attachment you would like to notice without judging yourself or making an immediate change?",
    context: "The Tattvārtha Sūtra includes non-possessiveness among its five vows. This optional question is a modern reflection; it is not an instruction to discard belongings or take a formal vow.",
    topicId: "D13.T007",
    topicLabel: "Explore Aparigraha",
    sourceTitle: "Tattvārtha Sūtra 7.1–7.2 · Nathmal Tatia translation",
    sourceUrl: "https://www.briannedonaldson.com/uploads/9/5/3/6/9536181/tattva%CC%84rtha-su%CC%84tra_ch7.pdf",
  },
  {
    id: "offer-kindness",
    theme: "compassion",
    title: "Offer kindness",
    prompt: "Who might benefit from a little more patience, attention, or practical help today?",
    context: "A Tattvārtha Sūtra chapter 7 passage discusses friendliness, compassion, and equanimity. Verse numbering differs across the commentary versions; this prompt is a small modern reflection, not a complete account.",
    topicId: "D13.T023",
    topicLabel: "Explore compassion",
    sourceTitle: "Tattvārtha Sūtra 7.6 / SS 7.11 · Nathmal Tatia translation",
    sourceUrl: "https://www.briannedonaldson.com/uploads/9/5/3/6/9536181/tattva%CC%84rtha-su%CC%84tra_ch7.pdf",
  },
  {
    id: "speak-with-care",
    theme: "careful-speech",
    title: "Speak with care",
    prompt: "Before speaking, could you share what you know clearly while leaving room for what you may not know?",
    context: "The Tattvārtha Sūtra lists truthfulness among its vows, and a commentary discusses thoughtful speech. This prompt is a modern exercise in accuracy and humility, not a quotation or a rule for every situation.",
    topicId: "D09.T019",
    topicLabel: "Explore Anekanta and speech",
    sourceTitle: "Tattvārtha Sūtra 7.1 and chapter 7 commentaries · Nathmal Tatia translation",
    sourceUrl: "https://www.briannedonaldson.com/uploads/9/5/3/6/9536181/tattva%CC%84rtha-su%CC%84tra_ch7.pdf",
  },
];

export function reflectionsForThemes(themes: ReflectionThemeId[] = reflectionThemes.map((theme) => theme.id)) {
  return reflectionChoicesForThemes(dailyReflections, themes);
}

export function reflectionForToday(themes: ReflectionThemeId[] = reflectionThemes.map((theme) => theme.id)) {
  const pool = reflectionsForThemes(themes);
  const now = new Date();
  const dayKey = now.getFullYear() * 10_000 + (now.getMonth() + 1) * 100 + now.getDate();
  return pool[dayKey % pool.length];
}
