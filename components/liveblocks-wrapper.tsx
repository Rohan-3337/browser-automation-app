"use client"

import { LiveblocksProvider } from "@liveblocks/react"

export function LiveblocksWrapper({ children }: { children: React.ReactNode }) {
  return (
    <LiveblocksProvider
      authEndpoint="/api/liveblocks-auth"
      authTimeout={15000}
      resolveUsers={async ({ userIds }) => {
        try {
          const response = await fetch('/api/liveblocks/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userIds }),
          });

          if (!response.ok) {
            return undefined;
          }

          return await response.json();
        } catch {
          return undefined;
        }
      }}
    >
      {children}
    </LiveblocksProvider>
  )
}
