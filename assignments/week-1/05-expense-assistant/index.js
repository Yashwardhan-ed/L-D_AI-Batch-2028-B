import { expenses, monthlyBudget } from "./data.js";
import { define, str, key } from "../shared/tools.js";
import { z } from "zod";
const amount = z
  .number()
  .positive()
  .max(Number.MAX_SAFE_INTEGER / 100)
  .refine((n) => Number(n.toFixed(2)) === n);
export const addition = z.object({ category: str, amount });
export function breakdown(rows = expenses) {
  const totals = new Map();
  for (const { category, amount } of rows)
    totals.set(
      category,
      (totals.get(category) ?? 0) + Math.round(amount * 100),
    );
  return Object.fromEntries([...totals].map(([k, v]) => [k, v / 100]));
}
export function budget(proposedAmount = 0, rows = expenses) {
  const total =
    rows.reduce((sum, x) => sum + Math.round(x.amount * 100), 0) / 100;
  const remaining = Number((monthlyBudget - total).toFixed(2));
  return {
    monthlyBudget,
    total,
    remaining,
    afterPurchase: Number((remaining - proposedAmount).toFixed(2)),
  };
}
export const tools = [
  define("get_total_expenses", "Total spent in INR", {}, () => budget().total),
  define(
    "get_category_expenses",
    "Total INR for one category",
    { category: str },
    ({ category }) =>
      Object.entries(breakdown()).find(([k]) => k === key(category))?.[1] ??
      "No recorded category",
  ),
  define(
    "get_expense_breakdown",
    "All category totals in INR for ranking or advice",
    {},
    () => breakdown(),
  ),
  define(
    "get_budget_status",
    "Budget and balance. Supply proposedAmount for purchase questions. Negative afterPurchase means over budget.",
    { proposedAmount: amount.optional() },
    ({ proposedAmount }) => budget(proposedAmount),
  ),
  define(
    "add_expense",
    "Record one explicitly authorized expense",
    addition.shape,
    ({ category, amount }, state) => {
      if (
        !state?.approval ||
        key(state.approval.category) !== key(category) ||
        state.approval.amount !== amount
      )
        return "Denied: explicit matching approval required";
      state.approval = null;
      expenses.push({
        id: expenses.length + 1,
        category: key(category),
        amount,
      });
      return "Recorded in memory until restart";
    },
  ),
];
export const instructions =
  "Use the relevant tools for every spending fact and calculation in INR. For ranking or advice get the breakdown. Use get_total_expenses before quoting the total and never compute percentages yourself. For combined questions call all relevant tools. For affordability always pass proposedAmount to budget status. Only call add_expense for explicit recording requests. Report denial accurately.";
