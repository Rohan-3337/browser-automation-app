import { Plus, Workflow } from "lucide-react"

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
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-xl sm:size-14"
          >
            <Workflow className="size-5 sm:size-6" />
          </EmptyMedia>
          <EmptyTitle className="text-xl font-semibold sm:text-2xl">
            No workflow selected
          </EmptyTitle>
          <EmptyDescription className="max-w-md text-sm sm:text-base">
            Select a workflow from the sidebar or create a new one to get
            started.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="lg" className="w-full gap-2 px-5 text-base sm:w-auto">
            <Plus />
            New workflow
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
