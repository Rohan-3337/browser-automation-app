"use client"

import dynamic from "next/dynamic"

const CanvasClient = dynamic(
  () => import("./canvas-client"),
  {
    ssr: false,
    loading: () => (
      <div className="size-full flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading canvas...</p>
      </div>
    )
  }
)

export function Canvas() {
  return <CanvasClient />
}
