import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "./lib/sentry-options";

Sentry.init({
  ...sentryOptions,
  includeServerName: false,
  includeLocalVariables: false,
  // Do not send trace headers to third-party APIs.
  tracePropagationTargets: [],
});
