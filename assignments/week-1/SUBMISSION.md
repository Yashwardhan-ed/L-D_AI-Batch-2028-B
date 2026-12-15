# Week 1 submission

[Original briefs and marking rubric](README.md) · [Postman collection](week-1.postman_collection.json) · [HTTP records](logs/) · [Screenshots](screenshots/) · [Tool executions](logs/tools.log)

## Run locally

Use Node.js 22 or newer. From the repository root run the following commands.

```sh
cd assignments/week-1
npm ci
# Only if you don't already have assignments/.env
cp -n .env.example ../.env
```

Set `GEMINI_API_KEY`, `GEMINI_MODEL` (a model supporting tool calls) and `TAVILY_API_KEY` in `assignments/.env`. Set `PORT` if needed. Shell values take priority, followed by `week-1/.env` and then `assignments/.env`. Keep both files out of Git.

```sh
npm start
```

The shared Express server listens on 127.0.0.1, port 3000 by default. Import the collection into Postman and adjust its `baseUrl` if needed. Alternatively, try this request in another terminal.

```sh
curl -s http://127.0.0.1:3000/helpdesk/chat \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"When are exams and fees due?"}'
```

## API

All routes use POST with JSON. Strings must contain non-whitespace characters. Successful requests return HTTP 200 with a single nonempty `response` string. Invalid bodies return 400 before inference. Failed AI calls, empty replies and unverified links return 502. Errors contain an `error` string. If search fails, the agent discloses the evidence gap.

| Implementation | Path | Required JSON fields | Optional fields |
|---|---|---|---|
| [Support](01-customer-support/) | `/support/reply` | customerName, complaint, tone (professional, friendly or apologetic) | |
| [Interview](02-interview-evaluator/) | `/interview/evaluate` | topic, difficulty, question, candidateAnswer | referenceAnswer |
| [Career](03-career-research/) | `/career/analyze` | targetRole, currentSkills (string array, may be empty), experienceLevel, location | weeksAvailable (integer 1–52, default 4) |
| [University](04-university-helpdesk/) | `/helpdesk/chat` | prompt | |
| [Expenses](05-expense-assistant/) | `/expenses/chat` | prompt | approval (object) |
| [Shopping](06-shopping-advisor/) | `/shopping/chat` | prompt | |

The [service factory](shared/services.js) creates one native Gemini client, a reusable LangChain model and four agents. Each agent chooses tools automatically. The server keeps call records, retrieved URLs and write approval separate for each request. University policies, spending and inventory come from the supplied fictional data. Web research is limited to career and shopping. Retrieved links can expire or require sign-in. Check the model and configuration before comparing real offers.

### Expense changes

To explicitly authorize one in-memory addition, send the following JSON to `/expenses/chat`.

```json
{"prompt":"Record INR 125 for food.","approval":{"category":"food","amount":125}}
```

The tool checks the category and positive amount (up to two decimal places) against the approval and consumes that approval once. A prompt alone cannot authorize a write. All clients share the same simulated month until restart. Restart before repeating the baseline tests. This local exercise has no user authentication.

## Verify

```sh
npm test
npm run live
node tests/search-failure.js
npx playwright install firefox
npm run screenshots
npm run verify
```

- Offline tests need no credentials. They check validation, upstream errors, source checks, tool arguments, arithmetic, authorization and inventory.
- Live tests use the configured providers and consume quota. They run a private local server on a temporary port. Run a subset with `npm run live -- 4-4 6-5`. Keep cases 5-9, 5-10 and 5-11 together to verify the change in balance. Retry affected cases after the quota window if rate limited.
- The outage test runs Gemini against a simulated Tavily failure. The ordinary live suite uses real Tavily.
- Case IDs match filenames, e.g. [4-4 request and response](logs/4-4.json) and [screenshot](screenshots/4-4.png). Firefox renders the saved HTTP exchanges for screenshots. The terminal log contains actual tool callbacks from synthetic test requests. Request numbers restart with each server process. Normal server logs omit tool arguments.
