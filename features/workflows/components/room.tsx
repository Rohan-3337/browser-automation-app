"use client";

import { ReactNode, Suspense } from "react";
import { RoomProvider } from "@liveblocks/react";

export function Room({
  roomId,
  children,
}: {
  roomId: string
  children: ReactNode
}) {
  return (
    <RoomProvider id={roomId} initialPresence={{}}>
      <Suspense fallback={<div>Loading…</div>}>
        {children}
      </Suspense>
    </RoomProvider>
  );
}