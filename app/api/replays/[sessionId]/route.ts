import { auth } from "@clerk/nextjs/server";
import { Browserbase, NotFoundError } from "@browserbasehq/sdk";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> },
) {
  const { userId, orgId } = await auth();
  if (!userId || !orgId) return new NextResponse("Unauthorized", { status: 401 });

  const { sessionId } = await params;
  const apiKey = process.env.BROWSERBASE_API_KEY;
  if (!apiKey) {
    console.error("[replays] BROWSERBASE_API_KEY is not configured");
    return new NextResponse("Replay service unavailable", { status: 500 });
  }

  const browserbase = new Browserbase({ apiKey });

  try {
    const session = await browserbase.sessions.retrieve(sessionId);
    if (session.userMetadata?.orgId !== orgId) {
      return new NextResponse("Replay not found", { status: 404 });
    }

    // Browserbase returns no pages while the recording is still processing.
    const replay = await browserbase.sessions.replays.retrieve(sessionId);
    const firstPage = replay.pages[0];
    if (!firstPage) return new NextResponse(null, { status: 202 });

    const playlist = await browserbase.sessions.replays.retrievePage(sessionId, firstPage.pageId);
    return new NextResponse(await playlist.text(), {
      headers: {
        "Content-Type": "application/vnd.apple.mpegurl",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return new NextResponse(null, { status: 202 });
    }

    console.error("[replays] Failed to retrieve replay", error);
    return new NextResponse("Replay error", { status: 500 });
  }
}
