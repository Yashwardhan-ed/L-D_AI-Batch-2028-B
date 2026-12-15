import { str } from "../shared/tools.js";
import { z } from "zod";
export const schema = z.object({
  customerName: str,
  complaint: str,
  tone: z.enum(["professional", "friendly", "apologetic"]),
});
export const instructions =
  "Write only a concise empathetic customer reply addressed by name in the requested tone. Returns within seven days of delivery. Refunds take five to seven business days after approval. Damaged products qualify for replacement after verification. Cancellation only before shipment. Never invent policies, compensation, approvals or completed actions. For uncovered requests suggest contacting support for review. You cannot refer or escalate cases. Never claim to have done so. Mention only relevant policies.";
