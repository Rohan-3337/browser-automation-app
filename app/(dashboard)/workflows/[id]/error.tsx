'use client'

import { AlertCircle } from "lucide-react"
import { useEffect } from "react"
import * as Sentry from "@sentry/nextjs"

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Button } from "@/components/ui/button"

export default function WorkflowError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
      <Empty className="border-0">
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-xl sm:size-14"
          >
            <AlertCircle className="size-5 sm:size-6" />
          </EmptyMedia>
          <EmptyTitle className="text-xl font-semibold sm:text-2xl">
            Failed to load workflow
          </EmptyTitle>
          <EmptyDescription className="max-w-md text-sm sm:text-base">
            Something went wrong while loading this workflow. Please try again.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="lg" onClick={reset} className="w-full gap-2 px-5 text-base sm:w-auto">
            Try again
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
