import { Search } from "lucide-react"
import Link from "next/link"

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "cn"

export default function WorkflowNotFound() {
  return (
    <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
      <Empty className="border-0">
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-xl sm:size-14"
          >
            <Search className="size-5 sm:size-6" />
          </EmptyMedia>
          <EmptyTitle className="text-xl font-semibold sm:text-2xl">
            Workflow not found
          </EmptyTitle>
          <EmptyDescription className="max-w-md text-sm sm:text-base">
            The workflow you&apos;re looking for doesn&apos;t exist or has been deleted.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link
            href="/"
            className={cn(
              buttonVariants({ size: "lg" }),
              "w-full gap-2 px-5 text-base sm:w-auto"
            )}
          >
            Back to dashboard
          </Link>
        </EmptyContent>
      </Empty>
    </div>
  )
}
