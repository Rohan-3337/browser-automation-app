This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Workflow data tools

### CSV Export

Connect **Extract → Result** to **CSV Export → Extracted data**. Extraction may be
an array of records or a single object; plain text becomes a one-column `value` CSV.
Set **Column order** to an optional comma-separated list such as `name, email, company`.
The run output previews the RFC-style escaped CSV and offers copy/download controls.
Exports above 160 KB fail with a message so a large payload does not overflow run
metadata.

### Email Draft

Connect an upstream extraction or agent result to **Email Draft → Extracted context**.
Write a prompt with the audience, purpose, tone, key details, and desired next step.
Gemini returns a structured subject and plain-text body. The run output shows separate
copy controls and makes clear that the draft was not sent. Add `GEMINI_API_KEY` to
your local environment and the Trigger.dev environment used for runs to enable drafts.
Google AI Studio may offer a free API tier subject to model, region, quota, and rate
limits. The key and extracted data stay server-side; the draft step does not send
email. A separately connected Send Email node will send when the workflow reaches it.

## Sentry

Sentry captures errors and traces in the browser, Node.js server, and Edge runtime.
Initialization lives in `instrumentation-client.ts`, `instrumentation.ts`, and the
`sentry.*.config.ts` files, with shared settings in `lib/sentry-options.ts`.
The public DSN is configured there; `NEXT_PUBLIC_SENTRY_DSN` can override it.
Tracing samples 100% of requests in development and 10% in production.

Structured logs use `Sentry.logger.info(...)`, `warn(...)`, or `error(...)` from
`@sentry/nextjs`. The installed v11 SDK enables these without an `enableLogs` option.
Existing console output is deliberately not forwarded as logs or breadcrumbs because
it can contain workflow data. Do not put secrets or user content in log messages,
attributes, or exception messages. Automatic collection of user info, cookies, HTTP
headers/bodies, query values, AI content, database query data, and local variables is
disabled. Session Replay is not enabled.

### Before deploying

The integration has been verified locally; production deployment and source-map
uploads are not configured yet.

1. Set `NEXT_PUBLIC_SENTRY_ENVIRONMENT` (for example, `production` or `staging`) at
   build time. It otherwise defaults to `NODE_ENV`.
2. Set `SENTRY_RELEASE` to the deployment's commit SHA at build time. The Sentry build
   wrapper injects it into the SDK bundles; do not hard-code a separate SDK release.
3. Once source uploads are approved, add a secret `SENTRY_AUTH_TOKEN` in CI, pass it
   to `withSentryConfig`, enable `sourcemaps.upload`, and set `sourcemaps.delete: true`
   so client maps are removed from the deployed output. Never use a `NEXT_PUBLIC_`
   variable for the token. Uploads currently remain disabled in `next.config.ts`.
4. Deploy with approval, then verify a fresh error from that build in Sentry and
   check that its stack frames map to the original source. Release publishing and
   commit/deploy association are separate follow-up configuration.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
