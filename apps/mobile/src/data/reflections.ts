export type ReflectionThemeId = "ahimsa" | "anekantavada" | "aparigraha" | "compassion" | "careful-speech";

export type DailyReflection = {
  id: string;
  theme: ReflectionThemeId;
  title: string;
  prompt: string;
  context: string;
  topicId: string;
  topicLabel: string;
};

export const reflectionThemes: { id: ReflectionThemeId; label: string; description: string }[] = [
  { id: "ahimsa", label: "Ahimsa", description: "Care toward living beings" },
  { id: "anekantavada", label: "Anekantavada", description: "Make room for many perspectives" },
  { id: "aparigraha", label: "Aparigraha", description: "Hold possessions and expectations lightly" },
  { id: "compassion", label: "Compassion", description: "Notice where kindness may help" },
  { id: "careful-speech", label: "Careful speech", description: "Speak with care and humility" },
];

// These are invitations to reflect, not religious instructions or universal observance rules.
// They link to the library topic that gives each idea fuller context and community perspectives.
export const dailyReflections: DailyReflection[] = [
  {
    id: "care-for-living-beings",
    theme: "ahimsa",
    title: "Care for living beings",
    prompt: "Where might one choice today reduce harm or offer care to a living being?",
    context: "Ahimsa is a central Jain ethical principle. How people understand and practice it can vary across communities and circumstances.",
    topicId: "D13.T002",
    topicLabel: "Explore Ahimsa",
  },
  {
    id: "another-perspective",
    theme: "anekantavada",
    title: "Make room for another perspective",
    prompt: "What part of a situation might look different from another person's point of view?",
    context: "Anekantavada invites attention to the many aspects of reality. This brief prompt is an introduction, not a full account of Jain philosophy or logic.",
    topicId: "D09.T001",
    topicLabel: "Explore Anekantavada",
  },
  {
    id: "hold-lightly",
    theme: "aparigraha",
    title: "Hold something lightly",
    prompt: "Is there a possession, expectation, or habit you would like to hold more lightly today?",
    context: "Jain explanations of aparigraha include restraint and non-possessiveness. Commitments differ, so this is only an optional personal reflection.",
    topicId: "D13.T007",
    topicLabel: "Explore Aparigraha",
  },
  {
    id: "offer-kindness",
    theme: "compassion",
    title: "Offer kindness",
    prompt: "Who might benefit from a little more patience, attention, or practical help today?",
    context: "Compassion can be expressed in many ways. This prompt is an invitation, not a measure of anyone's Jain practice.",
    topicId: "D13.T023",
    topicLabel: "Explore compassion",
  },
  {
    id: "speak-with-care",
    theme: "careful-speech",
    title: "Speak with care",
    prompt: "Before speaking, could you share what you know clearly while leaving room for what you may not know?",
    context: "This prompt connects careful speech with humility and awareness of perspective. It is one way to reflect, not a rule shared in the same form by every Jain community.",
    topicId: "D09.T019",
    topicLabel: "Explore Anekanta and speech",
  },
];

export function reflectionForToday(themes: ReflectionThemeId[] = reflectionThemes.map((theme) => theme.id)) {
  const available = dailyReflections.filter((reflection) => themes.includes(reflection.theme));
  const pool = available.length ? available : dailyReflections;
  const now = new Date();
  const dayKey = now.getFullYear() * 10_000 + (now.getMonth() + 1) * 100 + now.getDate();
  return pool[dayKey % pool.length];
}
