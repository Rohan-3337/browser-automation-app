import { defineConfig } from "@trigger.dev/sdk";

export default defineConfig({
  project: "proj_ataebertqmljkjmfbmjr",
  dirs: ["features"],
  maxDuration: 300,
  legacyDevProcessCwdBehaviour: false,
  build: {
    external: ["@browserbasehq/stagehand"],
  },
});