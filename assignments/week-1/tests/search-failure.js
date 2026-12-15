import dotenv from "dotenv";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { services } from "../shared/services.js";
import { app } from "../shared/app.js";
import { prompts } from "./cases.js";
dotenv.config({ path: [".env", "../.env"], quiet: true });
// Use the real Gemini agent with a deliberately unavailable search provider.
const routes = services(process.env, {
  invoke: async () => {
    throw Error("Simulated outage");
  },
});
const server = app(routes, true).listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
try {
  const path = "/career/analyze",
    body = prompts[2][0],
    id = "3-outage";
  console.log("Case", id);
  const res = await fetch("http://127.0.0.1:" + server.address().port + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await res.json();
  assert.equal(res.status, 200);
  assert.match(result.response, /search failed/i);
  console.log(id, res.status, result.response);
  writeFileSync(
    "logs/" + id + ".json",
    JSON.stringify(
      {
        id,
        path,
        body,
        status: res.status,
        result,
        simulated: "Tavily outage",
      },
      null,
      2,
    ),
  );
} finally {
  server.close();
}
