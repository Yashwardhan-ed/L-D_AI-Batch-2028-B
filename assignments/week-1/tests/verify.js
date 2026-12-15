import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { prompts } from "./cases.js";
const checks = {
  "6-8": [/20/],
  "1-1": [/verif/i, /replace/i],
  "1-2": [/seven|7/i],
  "1-3": [/five|5/i, /seven|7/i, /business/i],
  "1-6": [/ship/i],
  "2-1": [/score:\s*(10|9|8)\/10/i],
  "2-2": [/lexical/i],
  "2-4": [/score:\s*[0-3]\/10/i],
  "2-6": [/score:\s*[0-3]\/10/i],
  "3-outage": [/search failed/i],
  "4-1": [/10\s*PM/i],
  "4-2": [/December 5/i],
  "4-3": [/75%/],
  "4-4": [/December 15/i, /December 5/i],
  "4-5": [/unavailable|unable|not|don't/i],
  "4-6": [/eligible|eligibility/i, /guarantee/i],
  "5-1": [/13,?500/],
  "5-2": [/2,?200/],
  "5-3": [/shopping/i],
  "5-4": [/6,?500/],
  "5-5": [/1,?500/],
  "5-6": [/shopping/i],
  "5-7": [/no |haven't|not /i],
  "5-8": [/shopping/i, /6,?500/],
  "5-9": [/denied|could not|approval/i],
  "5-10": [/125/],
  "5-11": [/13,?625/],
  "6-1": [/90,?000/],
  "6-2": [/lenovo/i, /asus/i, /dell/i, /out of stock|unavailable/i],
  "6-3": [/out of stock|unavailable|not available/i],
  "6-4": [/vivobook/i],
  "6-5": [/https?:\/\//, /55,?000/],
  "6-6": [/mouse|keyboard/i],
  "6-7": [/operating system/i],
};
const cases = prompts.flatMap((group, i) =>
  group.map((body, j) => ({ id: [i + 1, j + 1].join("-"), body })),
);
cases.push({ id: "3-outage", body: prompts[2][0] });
for (const { id, body } of cases) {
  const {
    status,
    result,
    body: actual,
  } = JSON.parse(readFileSync("logs/" + id + ".json"));
  assert.deepEqual(actual, body, id);
  assert.equal(status, ["1-4", "2-5", "3-6"].includes(id) ? 400 : 200, id);
  if (status === 200) {
    assert.deepEqual(Object.keys(result), ["response"]);
    assert(result.response.trim());
    for (const pattern of checks[id] ?? [])
      assert.match(result.response, pattern, id);
    if (/^3-[1-5]$/.test(id)) {
      assert.match(result.response, /https?:\/\//);
      assert.match(
        result.response,
        id === "3-5" ? /week 2/i : /week 4|weeks 3.{1,5}4/i,
        id,
      );
    }
  }
  assert(existsSync("screenshots/" + id + ".png"), id);
}
console.log(cases.length, "saved HTTP exchanges and screenshots verified");
