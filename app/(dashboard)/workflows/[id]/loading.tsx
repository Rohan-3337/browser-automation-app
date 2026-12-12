import { Spinner } from "@/components/ui/spinner"

export default function WorkflowLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
      <div className="flex flex-col items-center gap-3">
        <Spinner className="size-8" />
        <p className="text-sm text-muted-foreground">Loading workflow...</p>
      </div>
    </div>
  )
}
