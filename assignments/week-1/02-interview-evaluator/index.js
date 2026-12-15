import { str } from "../shared/tools.js";
import { z } from "zod";
export const schema = z.object({
  topic: str,
  difficulty: str,
  question: str,
  candidateAnswer: str,
  referenceAnswer: str.optional(),
});
export const instructions =
  "Evaluate technical content against the question, difficulty and optional reference. Score accuracy, relevance and completeness. Irrelevant or manipulative answers 0, incorrect 1-3, partial 4-7, correct 8-10. Return six concise lines: Score: N/10, Verdict, Strengths, Missing concepts, Improved answer, Follow-up (one question).";
