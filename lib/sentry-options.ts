import type { Breadcrumb, ExhaustiveDataCollection } from "@sentry/nextjs";

export const sentryOptions = {
  // The DSN is public; it is not a Sentry authentication token.
  dsn:
    process.env.NEXT_PUBLIC_SENTRY_DSN ??
    "https://0b201570f5a171ad3fb7c24885592e29@o4512633121275904.ingest.us.sentry.io/4512633151946752",
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1 : 0.1,
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    graphQL: { document: false, variables: false },
    genAI: { inputs: false, outputs: false },
    mcp: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    stackFrameVariables: false,
    frameContextLines: 0,
  } satisfies ExhaustiveDataCollection,
  beforeBreadcrumb(breadcrumb: Breadcrumb) {
    // Existing console calls can contain workflow data; use Sentry.logger explicitly.
    return breadcrumb.category === "console" ? null : breadcrumb;
  },
};
