import { tool } from "langchain";
import { z } from "zod";
import { AsyncLocalStorage } from "node:async_hooks";
export const context = new AsyncLocalStorage();
export const str = z.string().trim().min(1);
export const key = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");
export function define(name, description, shape, run) {
  return tool(
    async (args) => {
      const state = context.getStore();
      const result = await run(args, state);
      state?.calls.push(name);
      console.log(
        JSON.stringify({
          request: state?.id,
          tool: name,
          ...(state?.demo && { args }),
        }),
      );
      return JSON.stringify(result);
    },
    { name, description, schema: z.object(shape) },
  );
}
