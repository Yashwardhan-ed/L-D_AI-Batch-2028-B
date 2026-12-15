import dotenv from "dotenv";
import { writeFileSync } from "node:fs";
import { services } from "../shared/services.js";
import { app } from "../shared/app.js";
import { prompts } from "./cases.js";
dotenv.config({ path: [".env", "../.env"], quiet: true });
const routes = services(process.env);
const server = app(routes, true).listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
const cases = prompts.flatMap((group, i) =>
  group.map((body, j) => ({
    id: [i + 1, j + 1].join("-"),
    path: routes[i][0],
    body,
  })),
);
writeFileSync(
  "week-1.postman_collection.json",
  JSON.stringify(
    {
      info: {
        name: "Week 1",
        schema:
          "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
      },
      variable: [{ key: "baseUrl", value: "http://127.0.0.1:3000" }],
      item: cases.map(({ id, path, body }) => ({
        name: id + " " + path,
        request: {
          method: "POST",
          url: "{{baseUrl}}" + path,
          header: [{ key: "Content-Type", value: "application/json" }],
          body: { mode: "raw", raw: JSON.stringify(body, null, 2) },
        },
      })),
    },
    null,
    2,
  ),
);
const queue = cases.filter(
  (c) => process.argv.length === 2 || process.argv.includes(c.id),
);
async function worker() {
  while (queue.length) {
    const c = queue.shift();
    console.log("Case", c.id);
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + c.path,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(c.body),
      },
    );
    const result = await res.json();
    console.log(c.id, res.status, result.response?.slice(0, 65));
    writeFileSync(
      "logs/" + c.id + ".json",
      JSON.stringify({ ...c, status: res.status, result }, null, 2),
    );
    if (res.status !== (["1-4", "2-5", "3-6"].includes(c.id) ? 400 : 200))
      process.exitCode = 1;
    if (queue.length && res.status !== 400)
      await new Promise((resolve) => setTimeout(resolve, 6500));
  }
}
try {
  await worker();
} finally {
  server.close();
}
