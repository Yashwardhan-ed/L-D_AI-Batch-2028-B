import test from "node:test";
import assert from "node:assert/strict";
import { app } from "../shared/app.js";
import { services, searchTool } from "../shared/services.js";
import { context, str } from "../shared/tools.js";
import { z } from "zod";
import {
  tools as university,
  lookup,
} from "../04-university-helpdesk/index.js";
import {
  tools as expenses,
  budget,
  breakdown,
} from "../05-expense-assistant/index.js";
import {
  tools as store,
  filter,
  find,
  bundle,
} from "../06-shopping-advisor/index.js";
import { prompts } from "./cases.js";
const routes = services({
  GEMINI_API_KEY: "dummy",
  GEMINI_MODEL: "test",
  TAVILY_API_KEY: "dummy",
});
test("All six request schemas reject missing and blank inputs before invocation", async (t) => {
  let calls = 0;
  const post = await start(
    t,
    routes.map(([path, schema]) => [path, schema, () => calls++]),
  );
  for (const [i, [path, schema]] of routes.entries()) {
    assert(schema.safeParse(prompts[i][0]).success);
    for (const body of [{}, { prompt: "   " }, null])
      assert.equal((await post(path, body)).status, 400);
  }
  assert.equal(calls, 0);
});
async function start(t, handlers) {
  const server = app(handlers).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  return (path, body) =>
    fetch("http://127.0.0.1:" + server.address().port + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
}
test("HTTP contract masks upstream failures and empty answers", async (t) => {
  const post = await start(t, [
    [
      "/test",
      z.object({ prompt: str }),
      ({ prompt }) => {
        if (prompt === "fail") throw Error("private");
        return prompt === "empty" ? " " : " OK ";
      },
    ],
  ]);
  for (const prompt of ["fail", "empty"]) {
    const r = await post("/test", { prompt });
    assert.equal(r.status, 502);
    assert.doesNotMatch(await r.text(), /private/);
  }
  const r = await post("/test", { prompt: "ok" });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { response: "OK" });
});
test("Field constraints and optional parameters", () => {
  for (const [i, patch] of [
    [0, { tone: "angry" }],
    [0, { complaint: " " }],
    [1, { candidateAnswer: 5 }],
    [1, { referenceAnswer: "" }],
    [2, { weeksAvailable: 0 }],
    [2, { currentSkills: [2] }],
    [4, { approval: { amount: -1, category: "food" } }],
  ]) {
    assert(!routes[i][1].safeParse({ ...prompts[i][0], ...patch }).success);
  }
  assert(routes[2][1].safeParse(prompts[2][2]).success);
});
test("Search failure is disclosed without fabricated evidence", async () => {
  for (const invoke of [
    async () => {
      throw Error("offline");
    },
    async () => ({ results: [] }),
  ]) {
    const state = { calls: [], urls: new Set() };
    const output = await context.run(state, () =>
      searchTool({ invoke }).invoke({ query: "example" }),
    );
    assert.match(output, /unavailable/);
    assert(state.failed);
    assert.equal(state.urls.size, 0);
  }
});
test("University lookup and schema", async () => {
  assert.match(lookup("  Attendance "), /75%/);
  assert.match(await university[0].invoke({ topic: "wifi" }), /unavailable/);
  await assert.rejects(university[0].invoke({ topic: 5 }));
});
test("All category totals, empty and overspent months, and hypothetical purchases", async () => {
  assert.deepEqual(breakdown(), {
    food: 2200,
    travel: 1800,
    shopping: 5500,
    utilities: 1800,
    entertainment: 2200,
  });
  assert.deepEqual(budget(8000), {
    total: 13500,
    remaining: 6500,
    monthlyBudget: 20000,
    afterPurchase: -1500,
  });
  assert.equal(budget(0, []).total, 0);
  assert.equal(budget(0, [{ amount: 23000 }]).remaining, -3000);
  assert.match(await expenses[1].invoke({ category: "rent" }), /No recorded/);
});
test("Expense changes require matching one-use authorization", async () => {
  const args = { category: "Food", amount: 10 };
  const state = { calls: [], approval: args };
  await context.run(state, async () => {
    await assert.rejects(expenses[4].invoke({ ...args, amount: 0 }));
    assert.match(await expenses[4].invoke({ ...args, amount: 5 }), /Denied/);
    assert.match(await expenses[4].invoke(args), /Recorded/);
    assert.match(await expenses[4].invoke(args), /Denied/);
    assert.equal(budget().total, 13510);
  });
});
test("Inclusive budgets, RAM, stock and bundle quantities", async () => {
  assert.equal(find(" macbook AIR ").price, 90000);
  assert.equal(find("unknown"), undefined);
  assert.deepEqual(
    filter({ category: "laptop", maxPrice: 60000, minRamGB: 16 }).map(
      (x) => x.stock,
    ),
    [5, 0],
  );
  assert.deepEqual(filter({ category: "laptop", minRamGB: 32 }), []);
  await assert.rejects(store[1].invoke({ category: "laptop", maxPrice: -1 }));
  assert.match(
    await store[2].invoke({ productName: "Dell Inspiron" }),
    /"stock":0/,
  );
  const item = { productName: "ASUS Vivobook", quantity: 3 };
  assert.deepEqual(bundle({ items: [item, item], maxPrice: 60000 }), {
    available: false,
    withinBudget: false,
    total: 330000,
  });
});
import { withSources } from "../shared/evidence.js";
test("Sources come from this request, including Markdown links", () => {
  const urls = new Set(["https://example.org/job"]);
  const text = "Read [posting](https://example.org/job).";
  assert.equal(withSources(text, urls), text);
  assert.match(withSources("Findings", urls), /https:\/\/example.org\/job/);
  assert.throws(() => withSources("https://example.org/job-fake", urls));
  assert.throws(() => withSources(text, new Set()));
  assert.equal(withSources("", urls), "");
});
