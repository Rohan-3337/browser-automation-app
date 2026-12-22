<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ReactFlow — don't trust training data

This project uses ReactFlow (React Flow / `@xyflow/react`) for the canvas. Its
APIs, components, hooks, and props change across versions and may differ from
your training data. Before writing or changing any ReactFlow code, fetch and
consult the official LLM docs index at https://reactflow.dev/llms.txt and follow
the linked pages relevant to what you're building. Do not rely on memory for
component names, props, hook signatures, or usage patterns.

# JSX text escaping

Escape apostrophes and quotes in JSX text content — raw `'` and `"` trip the
`react/no-unescaped-entities` lint rule. Use `&apos;` for apostrophes and
`&quot;` for quotes (e.g. `you&apos;re`, `doesn&apos;t`). This applies only to
literal text between JSX tags, not to string attribute values or JS strings.

# Database types

Derive database types from the Drizzle schema — never hand-write custom or partial
shapes for table rows. Export `typeof table.$inferSelect` (and `$inferInsert` when
needed) from `lib/schema.ts` and import it. When a consumer needs only some
columns, narrow with `Pick<Row, ...>` / `Omit<Row, ...>` rather than redeclaring a
literal type. Don't add an insert type where `db.insert(...).values()` already
enforces the shape.

<!-- TRIGGER.DEV SKILLS START -->

## Trigger.dev agent skills

This project has Trigger.dev agent skills installed in `.agents/skills/`. Before writing or changing Trigger.dev code (background tasks, scheduled tasks, realtime, or chat.agent AI agents), load the most relevant skill: `trigger-authoring-chat-agent`, `trigger-authoring-tasks`, `trigger-chat-agent-advanced`, `trigger-cost-savings`, `trigger-getting-started`, `trigger-realtime-and-frontend`.
<!-- TRIGGER.DEV SKILLS END -->




# Stagehand Project

This project uses Stagehand v3, with AI-powered `act`, `extract`, `observe`, and autonomous `agent` methods. Use the v3 constructor/init lifecycle and `stagehand.context`; Stagehand v4's `create()` and `{ data, metadata }` return wrappers are not used.

The main class can be imported as `Stagehand` from `@browserbasehq/stagehand`.

**Key Classes:**

- `Stagehand`: Main orchestrator initialized with `new Stagehand(options)` and `await stagehand.init()`
- `stagehand.context`: A `V3Context` object that manages pages and browser contexts
- `page`: Individual pages accessed via `stagehand.context.pages()` or created with `stagehand.context.newPage()`

## Initialize

```typescript
import { Stagehand } from "@browserbasehq/stagehand";

const stagehand = new Stagehand({
  env: "BROWSERBASE",
  apiKey: process.env.BROWSERBASE_API_KEY,
  model: "google/gemini-2.5-flash", 
  browserbaseSessionCreateParams: {
    browserSettings: { recordSession: true },
  },
  disablePino: true,
});
await stagehand.init();

const page = stagehand.context.pages()[0];
```

For local browser sessions use `env: "LOCAL"` and configure `localBrowserLaunchOptions`.
Stagehand V3 accepts `apiKey`, `projectId`, `model`, and optional
`browserbaseSessionCreateParams` on its constructor; it does not auto-read API keys.
Set `disablePino: true` in Trigger.dev bundles to avoid Pino worker resolution issues.

## Act

Actions are called on the `stagehand` instance (not the page). `act` takes either a string instruction or an `Action` from `observe`. Use atomic, specific instructions:

```typescript
// Act on the current active page
await stagehand.act("click the sign in button");

// Act on a specific page (when you need to target a page that isn't currently active)
await stagehand.act("click the sign in button", { page: page2 });
```

**Important:** Act instructions should be atomic and specific:

- Good: "Click the sign in button" or "Type 'hello' into the search input"
- Bad: "Order me pizza" or "Type in the search bar and hit enter" (multi-step)

Use `variables` for secrets. Values are substituted locally and never sent to the model:

```typescript
await stagehand.act("type %password% into the password field", {
  variables: { password: process.env.USER_PASSWORD },
});
```

### Observe Then Act Pattern (Recommended)

`observe` returns candidate actions directly. Pass an observed action back to `act` for deterministic replay:

```typescript
const [action] = await stagehand.observe("Click the sign in button");
if (action) await stagehand.act(action);
```

To target a specific page, pass `{ page }` to the V3 methods.

## Extract

Extract data from pages using natural language instructions. `extract` accepts an instruction by itself for a text result, or an instruction plus a Zod schema for structured results.

In Stagehand v3, methods return their results directly (not the v4 `{ data, metadata }` wrapper).

### Simple Extraction

Without a schema, extraction returns an object with an `extraction` string:

```typescript
const { extraction } = await stagehand.extract("extract the sign in button text");
```

### Structured Extraction

Stagehand v3 supports Zod schemas for structured extraction:

```typescript
const { price } = await stagehand.extract(
  "extract the product price",
  z.object({ price: z.string() }),
);
```

Pass `{ page }` in the options to target a specific page.

## Observe

Plan actions before executing them. `observe` returns candidate actions directly:

```typescript
const [action] = await stagehand.observe("Click the sign in button");
if (action) {
  console.log(action.selector, action.method, action.arguments);
  await stagehand.act(action);
}
```

Pass `{ page }` to `observe` and `act` when targeting a specific page.

## Advanced Features

### Locators

Use `page.locator(selector)` for deterministic, non-AI interactions. Selectors returned by `observe` are XPath strings prefixed with `xpath=`:

```typescript
await page.locator("xpath=/html/body/div[2]/button").click();
await page.locator("#email").fill("user@example.com");
const count = await page.locator("li.result").count();
```

### Multi-Page Workflows

```typescript
const page1 = await stagehand.context.newPage("https://example.com");

const page2 = await stagehand.context.newPage("https://example2.com");

// Act/extract/observe operate on the active page by default.
// Pass { page } to target a specific page.
await stagehand.act("click button", { page: page1 });
const { extraction } = await stagehand.extract("get the page title", { page: page2 });
```

## Cleanup

Close Stagehand when the workflow finishes, including error paths:

```typescript
const stagehand = new Stagehand({ env: "BROWSERBASE", apiKey, model });
try {
  await stagehand.init();
  // ...
} finally {
  await stagehand.close();
}
```

## Agent

Use `stagehand.agent({ mode: "dom" }).execute({ instruction, maxSteps, signal })` for autonomous multi-step tasks. `mode: "dom"` performs browser navigation and interaction, not a JavaScript DOM-backed model. The result includes `success`, `message`, and `completed`.

## Project Structure Best Practices

- Pass Browserbase credentials explicitly to `new Stagehand({ env: "BROWSERBASE", apiKey, model })`
- Call `await stagehand.init()` before using Stagehand methods or its context
- Use `async`/`await` consistently; `init`, `act`, `extract`, `observe`, `agent.execute`, and `close` return promises
- Wrap each workflow in `try`/`finally` so `stagehand.close()` runs on errors and timeouts
- Prefer narrow, atomic instructions for `act`; use `agent.execute` for multi-step tasks

## Security Notes

- Never hard-code API keys. Read them from `process.env` and pass them explicitly; Stagehand reads no environment variables for you
- Pass secrets through `variables` so they are substituted locally and never sent to the model provider
- Set `verbose: 0` when handling sensitive data so nothing sensitive reaches your logs
- Avoid broad `act` instructions; use `agent.execute` for multi-step tasks

## Resources/References

- TypeScript SDK: `@browserbasehq/stagehand` on npm
- Stagehand documentation: https://docs.stagehand.dev
- Stagehand Docs MCP (Mintlify): https://docs.stagehand.dev/mcp
- Context7 MCP (Upstash): https://github.com/upstash/context7
- DeepWiki MCP: https://mcp.deepwiki.com/





# Adding a workflow node

Three edits, all under `features/workflows/nodes/`:

1. the impl file (e.g. `open-url.ts`) — the node's executor logic,
2. register it in `node-executors.ts` — the `satisfies` contract makes a missing
   executor a compile error for action nodes,
3. add its manifest entry in `node-registry.ts` — kind, label, icon, accent, its
   input `fields`, and the `outputs` downstream nodes can reference.

The run task and the canvas step node are registry-driven — never touch them to add
a node.



## Browserbase observability

Session recordings, replays, live view, and logs come from the core Browserbase SDK
(`@browserbasehq/sdk`) — not Stagehand. Before building any observability feature, consult
Browserbase's observability docs:
https://docs.browserbase.com/platform/browser/observability

Session replay specifically — retrieving a session's recording as an HLS playlist — is
documented here:
https://docs.browserbase.com/platform/browser/observability/session-replay
The retrieval needs the secret API key, so it must be proxied server-side.