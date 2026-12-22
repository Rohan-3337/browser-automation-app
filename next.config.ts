import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  /* config options here */
  
};

export default withSentryConfig(nextConfig, {
  org: "rohan-x9",
  project: "browser-automation",
  silent: !process.env.CI,
  telemetry: false,
  // Source uploads and release publishing require separate deployment approval.
  sourcemaps: { upload: false },
  release: {
    name: process.env.SENTRY_RELEASE,
    create: false,
    finalize: false,
  },
});
