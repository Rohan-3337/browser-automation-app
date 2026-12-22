"use client";

import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";

export function SessionReplay({
  sessionId,
  pageId,
}: {
  sessionId: string;
  pageId?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "unsupported">("loading");

  const [renderedSessionId, setRenderedSessionId] = useState(sessionId);
  if (sessionId !== renderedSessionId) {
    setRenderedSessionId(sessionId);
    setStatus("loading");
  }

  useEffect(() => {
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let hls: Hls | undefined;
    const controller = new AbortController();
    const video = videoRef.current;

    const loadPlaylist = async () => {
      const query = pageId ? `?pageId=${encodeURIComponent(pageId)}` : "";
      try {
        const response = await fetch(`/api/replays/${encodeURIComponent(sessionId)}${query}`, {
          signal: controller.signal,
        });

        if (response.status === 202) {
          if (!cancelled) timeout = setTimeout(loadPlaylist, 2000);
          return;
        }
        if (!response.ok) {
          if (!cancelled) setStatus("error");
          return;
        }

        if (!video || cancelled) return;
        const playlistUrl = `/api/replays/${encodeURIComponent(sessionId)}${query}`;

        if (Hls.isSupported()) {
          hls = new Hls();
          hls.loadSource(playlistUrl);
          hls.attachMedia(video);
          setStatus("ready");
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = playlistUrl;
          setStatus("ready");
        } else {
          setStatus("unsupported");
        }
      } catch (error) {
        if (cancelled || (error instanceof DOMException && error.name === "AbortError")) return;
        setStatus("error");
      }
    };

    void loadPlaylist();

    return () => {
      cancelled = true;
      controller.abort();
      if (timeout) clearTimeout(timeout);
      hls?.destroy();
      video?.removeAttribute("src");
    };
  }, [sessionId, pageId]);

  return (
    <div className="relative flex size-full items-center justify-center bg-black">
      <video
        ref={videoRef}
        controls
        className="size-full"
        style={{ display: status === "ready" ? "block" : "none" }}
        aria-label="Browser session replay"
      />
      {status === "loading" && (
        <p className="absolute inset-0 flex items-center justify-center p-3 text-center text-xs text-muted-foreground" role="status">
          Preparing recording…
        </p>
      )}
      {status === "error" && (
        <p className="absolute inset-0 flex items-center justify-center p-3 text-center text-xs text-muted-foreground" role="alert">
          This recording couldn&apos;t be loaded.
        </p>
      )}
      {status === "unsupported" && (
        <p className="absolute inset-0 flex items-center justify-center p-3 text-center text-xs text-muted-foreground" role="alert">
          This browser can&apos;t play the recording.
        </p>
      )}
    </div>
  );
}
