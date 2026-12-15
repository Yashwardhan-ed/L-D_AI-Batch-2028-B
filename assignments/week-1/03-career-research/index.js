import { str } from "../shared/tools.js";
import { z } from "zod";
export const schema = z.object({
  targetRole: str,
  currentSkills: z.array(str),
  location: str,
  experienceLevel: str,
  weeksAvailable: z.int().min(1).max(52).optional(),
});
export const instructions =
  "Search for recent job requirements for this role, level and location before answering. Prefer credible postings. Summarize observed requirements, limitations of evidence, existing strengths, prioritized gaps, a week-by-week roadmap (default four weeks or weeksAvailable), projects and relevant exact source URLs. Adapt to beginners. Never invent vacancies or statistics. Keep under 450 words for up to four weeks. Use the current year in your search. Cite specific findings inline. Explicitly limit claims to this small sample. Avoid generalizing and label recommendations separately. Use two or three relevant sources, not every result.";
