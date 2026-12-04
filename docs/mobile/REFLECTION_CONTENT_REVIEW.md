# Daily reflection source and wording review

**Checked:** December 3, 2026
**Status:** Source map and first copy pass complete; review by Jain readers is still required before these prompts are treated as release-ready.

This page records what the current five optional reflections draw on, what the sources support, and where the app is making a modern application rather than repeating a scripture. The app now links each prompt to a reading. A link is not proof that the wording has been approved by Jain teachers or readers.

From the repository root, run `npm run mobile:reflection:sources:check` to make sure each prompt ID, theme ID, topic ID, in-app source label, and HTTPS reading link still matches this table and the checked-in catalog. This checks identifiers and formatting only. It does not fetch the links, verify that a source supports a claim, or record Jain editorial approval.

## Prompt source map

| Theme | Theme ID | Prompt ID | Topic ID | Source label shown in app | Reading linked in the app | What it supports | What the app must not claim |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ahimsa | `ahimsa` | `care-for-living-beings` | `D13.T002` | Ācārāṅga Sūtra I.2.3.4 · Jacobi, 1884 translation | Ācārāṅga Sūtra, Book I, Lecture 2, Lesson 3, especially section 4; Hermann Jacobi's 1884 English translation, hosted by Jainworld. [Open the passage](https://jainworld.jainworld.com/JWEnglish/WG922-1884%20-The%20Sacred%20Books%20of%20East%20-%20Vol%2022%20of%2050%20-%20Jain%20Sutras%20-%20Part%201%20Of%202.pdf#page=122). | The translation describes living beings as experiencing pain and holding life dear. This supports a reflection about attention to living beings. | Do not present this one translation as the sole Jain interpretation or turn a short reflection question into a full account of ahiṃsā. Identify this as a Śvetāmbara canonical text and an 1884 translation. |
| Anekāntavāda | `anekantavada` | `another-perspective` | `D09.T001` | Jeffery D. Long, “Diversity as the Nature of Reality,” pp. 18–20 | Jeffery D. Long, “Diversity as the Nature of Reality,” in *On World Religions: Diversity, Not Dissension*, edited by Anindita N. Balslev (SAGE/ICCR, 2014), especially the outline of Jain doctrines of relativity. [Open the essay](https://iccr.gov.in/sites/default/files/2023-01/9789351501749_Web.pdf#page=42). | A Jain-informed scholarly account explains many-sided reality and why statements are qualified by standpoint. It explicitly distinguishes this from the idea that no truth exists. | Do not reduce anekāntavāda to “everyone is right,” generic tolerance, uncertainty, or a conflict-resolution trick. The prompt is a present-day exercise inspired by the teaching, not the doctrine itself. |
| Aparigraha | `aparigraha` | `hold-lightly` | `D13.T007` | Tattvārtha Sūtra 7.1–7.2 · Nathmal Tatia translation | Umāsvāti/Umāsvāmī, *Tattvārtha Sūtra*, chapter 7, translated by Nathmal Tatia with commentaries by Umāsvāti/Umāsvāmī, Pūjyapāda, and Siddhasena gaṇi; Yale University Press 2011 edition of the 1994 translation. [Open chapter 7](https://www.briannedonaldson.com/uploads/9/5/3/6/9536181/tattva%CC%84rtha-su%CC%84tra_ch7.pdf). | Sūtra 7.1 lists non-possessiveness among the vows; 7.2 distinguishes partial and complete observance. | Do not ask readers to discard belongings, take a vow, or judge themselves. Do not equate a householder's commitments with a mendicant's. |
| Compassion | `compassion` | `offer-kindness` | `D13.T023` | Tattvārtha Sūtra 7.6 / SS 7.11 · Nathmal Tatia translation | The same *Tattvārtha Sūtra* chapter 7 translation, which presents friendliness, compassion, and equanimity in a supporting passage. [Open chapter 7](https://www.briannedonaldson.com/uploads/9/5/3/6/9536181/tattva%CC%84rtha-su%CC%84tra_ch7.pdf). | One commentary presentation connects compassion and friendliness with the cultivation of vows. | Do not imply that one prompt defines compassion in every Jain community. The source's numbering differs across its included commentary versions: the passage appears as 7.6 in one table and 7.11 in another. |
| Careful speech | `careful-speech` | `speak-with-care` | `D09.T019` | Tattvārtha Sūtra 7.1 and chapter 7 commentaries · Nathmal Tatia translation | The same *Tattvārtha Sūtra* chapter 7 translation; see the vow list and the chapters' commentary on truthful and thoughtful speech. [Open chapter 7](https://www.briannedonaldson.com/uploads/9/5/3/6/9536181/tattva%CC%84rtha-su%CC%84tra_ch7.pdf). | Truthfulness is among the vows; the combined commentary discusses speech in relation to care and harm. | Do not present the app's sentence as a scriptural quotation, a formal vow, or a complete definition of satya. This is a modern exercise in accuracy and humility. |

For a community-oriented explanation of vow types and their differences, see Jainpedia, [“Vows”](https://jainpedia.org/article/themes/principles/jain-beliefs/vows/). It identifies the Tattvārtha-sūtra source and notes variation in how supplementary vows are arranged and named. This is an educational reference, not a substitute for a person's own teacher or community.

The locator labels visible in the app use these passages: Ācārāṅga Sūtra I.2.3.4; Long, pp. 18–20; Tattvārtha Sūtra 7.1–7.2 for non-possessiveness; 7.6 / Sarvārthasiddhi 7.11 for friendliness and compassion; and 7.1 plus the chapter 7 commentaries for truthfulness and thoughtful speech. These labels point to a reading location; they do not assert that all translations use identical wording or numbering.

## Sāmāyika and reminders

The *Tattvārtha Sūtra* chapter 7 list includes sāmāyika among supplementary lay observances in the cited translation, while descriptions of duration and form vary by text, teacher, and community. A Jain community manual, *Jain Philosophy and Practice 2*, presents one specific 48-minute practice. The mobile app therefore lets a person set a reminder for the practice they already follow and choose their own label; it does not set a duration, teach a ritual, or imply a universal form. See the [reminder design and device checks](REFLECTION_REMINDERS.md).

## Publication decisions

- These five prompts are optional, contemporary reflections. They are not vows, spiritual scores, religious advice, or proof that someone is Jain.
- The prompt's source link is separate from the related library topic. All linked topic articles are still editorial drafts unless they have a complete review record.
- Source links are fixed reading addresses opened in the device browser; they do not contain the person's reminder choices, practice label, or journal text. The public privacy page explains that the destination site may receive ordinary browser connection details.
- Website topic pages and the mobile app must show source lists and “Common questions” only when the article has a complete, valid editorial review record. Draft article copy carries a plain-language notice.
- Source references should name edition and translator where relevant, identify the relevant Jain tradition, and provide an exact locator. Do not copy modern translation text into the app without permission.
- Never create an editorial review record from this research alone. Before expanding or translating the prompts, ask Jain readers from more than one community to review the source mapping, wording, transliteration, and Hindi/Gujarati versions.

## Recheck record

This research checked the available passages and bibliographic notes on December 3, 2026. It did not determine a single authoritative reading across all Jain traditions, independently collate manuscript variants, or obtain community approval. Treat translation, numbering, or sectarian questions as open until a qualified Jain reviewer checks the edition being cited.
