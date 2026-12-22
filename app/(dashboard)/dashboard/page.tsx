import Link from "next/link"
import { ArrowUpRight, Workflow } from "lucide-react"

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
      <Empty className="border-0">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-12 rounded-xl sm:size-14">
            <Workflow className="size-5 sm:size-6" />
          </EmptyMedia>
          <EmptyTitle className="text-xl font-semibold sm:text-2xl">Your workflow workspace</EmptyTitle>
          <EmptyDescription className="max-w-md text-sm sm:text-base">
            Create your first workflow from the sidebar, or return to the product overview to see how browser automation turns into useful output.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="flex-col sm:flex-row">
          <Button asChild variant="outline" size="lg" className="w-full gap-2 px-5 text-base sm:w-auto">
            <Link href="/"><ArrowUpRight />Product overview</Link>
          </Button>
          <Button asChild size="lg" className="w-full gap-2 px-5 text-base sm:w-auto">
            <Link href="/dashboard"><ArrowUpRight />Open the workflow dashboard</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
