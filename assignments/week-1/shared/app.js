import express from "express";
import { context } from "./tools.js";
export function app(routes, demo = false) {
  const server = express();
  server.use(express.json());
  let id = 0;
  for (const [path, schema, run] of routes)
    server.post(path, async (req, res) => {
      const parsed = schema.safeParse(req.body);
      if (!parsed.success)
        return res.status(400).json({
          error: "Invalid request",
          fields: parsed.error.issues.map((i) => i.path.join(".")),
        });
      const state = {
        id: ++id,
        demo,
        calls: [],
        urls: new Set(),
        approval: parsed.data.approval,
      };
      try {
        const response = await context.run(state, () => run(parsed.data));
        if (typeof response !== "string" || !response.trim())
          throw Error("Empty answer");
        res.json({ response: response.trim() });
      } catch (e) {
        console.error(
          "Request failed",
          state.id,
          e.name,
          e.status ?? "",
          e.message?.startsWith("Unverified link") ? "unverified source" : "",
        );
        res
          .status(502)
          .json({ error: "Unable to obtain a verified AI response." });
      }
    });
  server.use((err, req, res, next) =>
    res.status(400).json({ error: "Invalid request body" }),
  );
  return server;
}
