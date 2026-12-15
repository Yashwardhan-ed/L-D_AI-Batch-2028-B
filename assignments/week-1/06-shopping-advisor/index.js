import { products } from "./data.js";
import { define, str, key } from "../shared/tools.js";
import { z } from "zod";
export const find = (name) => products.find((p) => key(p.name) === key(name));
export function filter({ category, maxPrice = Infinity, minRamGB = 0 }) {
  return products.filter(
    (p) =>
      p.category === key(category) &&
      p.price <= maxPrice &&
      (parseInt(p.ram) || 0) >= minRamGB,
  );
}
const price = z.number().nonnegative();
export function bundle({ items, maxPrice }) {
  const quantities = new Map();
  for (const { productName, quantity } of items) {
    const p = find(productName);
    if (!p) return "Unknown product";
    quantities.set(p, (quantities.get(p) || 0) + quantity);
  }
  let total = 0,
    available = true;
  for (const [p, n] of quantities) {
    total += p.price * n;
    available &&= n <= p.stock;
  }
  return { total, available, withinBudget: total <= maxPrice };
}
export const tools = [
  define(
    "search_product",
    "Look up one exact store product by name",
    { productName: str },
    (a) => find(a.productName) ?? "Unknown product",
  ),
  define(
    "filter_products",
    "List matching store items including stock. Use laptop or accessories.",
    {
      category: str,
      maxPrice: price.optional(),
      minRamGB: z.number().positive().optional(),
    },
    filter,
  ),
  define(
    "check_stock",
    "Check exact product availability",
    { productName: str },
    ({ productName }) => ({
      stock: find(productName)?.stock ?? "Unknown product",
    }),
  ),
  define(
    "check_bundle",
    "Verify combined INR cost and availability before suggesting a bundle",
    {
      items: z
        .array(
          z.object({
            productName: str,
            quantity: z.int().positive().max(10000),
          }),
        )
        .min(1),
      maxPrice: price,
    },
    bundle,
  ),
];
export const instructions =
  "Answer general knowledge directly. For stock questions call check_stock. For store questions use internal tools, quote INR and stock, list all matches including unavailable items but recommend only available items. For bundles filter each category then verify with check_bundle. Only search web for explicit external comparisons or market research. For comparisons also look up store product, distinguish external offers, explain missing exact model/configuration and cite retrieved links.";
