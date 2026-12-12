import { Browserbase } from "@browserbasehq/sdk";

if (!process.env.BROWSERBASE_API_KEY) {
  throw new Error("BROWSERBASE_API_KEY is not set in environment variables");
}

export const browserbase = new Browserbase({
  apiKey: process.env.BROWSERBASE_API_KEY,
});

/**
 * Fetch a webpage with optional proxies
 */
export async function fetchPage(url: string, options?: { proxies?: boolean }) {
  const response = await browserbase.fetchAPI.create({
    url,
    allowRedirects: true,
    ...options,
  });
  return response;
}

/**
 * Search the web and return results
 */
export async function searchWeb(query: string, numResults: number = 5) {
  const results = await browserbase.searchAPI.search({
    query,
    numResults,
  });
  return results;
}

/**
 * Create a browser session for automation
 */
export async function createSession(options?: {
  projectId?: string;
  browserSettings?: {
    fingerprint?: { devices?: string[] };
  };
}) {
  const session = await browserbase.sessions.create(options || {});
  return session;
}

/**
 * Get session details
 */
export async function getSession(sessionId: string) {
  const session = await browserbase.sessions.retrieve(sessionId);
  return session;
}

/**
 * List all sessions
 */
export async function listSessions() {
  const sessions = await browserbase.sessions.list();
  return sessions;
}
