"use client"

import prettyMs from "pretty-ms"
import { cn } from "@/lib/utils"
import { Film } from "lucide-react"
import type { RunStep } from "../tasks/run-workflow"
import type { NodeType } from "../nodes/node-registry"
import { NodeIcon } from "./node-icon"
import { useWorkflowRuns } from "./workflow-runs-provider"

export type WorkflowConsoleSelection =
  | { type: "step"; runId: string; nodeId: string }
  | { type: "replay"; runId: string }
  | null

export function LogsPanel({
  selection,
  onSelect,
}: {
  selection: WorkflowConsoleSelection
  onSelect: (selection: WorkflowConsoleSelection) => void
}) {
  const runs = useWorkflowRuns()

  return (
    <div className="size-full overflow-y-auto p-3 text-sm">
      {runs.length === 0 ? (
        <p className="text-muted-foreground">No workflow runs yet</p>
      ) : (
        <div className="flex flex-col gap-3">
          {runs.map((run) => (
            <section key={run.id} className="flex flex-col gap-1">
              <h3 className="font-medium">Run {run.id}</h3>
              {run.steps?.length ? (
                <div className="flex flex-col">
                  {run.steps.map((step: RunStep) => {
                    const selected = selection?.type === "step" && selection.runId === run.id && selection.nodeId === step.nodeId
                    return (
                      <button
                        key={step.nodeId}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelect(selected ? null : { type: "step", runId: run.id, nodeId: step.nodeId })}
                        className={cn(
                          "flex min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-accent",
                          selected && "bg-accent",
                          step.status === "pending" && "text-muted-foreground",
                          step.status === "failed" && "text-destructive"
                        )}
                      >
                        <NodeIcon type={step.nodeType as NodeType} className="size-5" running={step.status === "running"} />
                        <span className="min-w-0 flex-1 truncate">{step.title}</span>
                        {step.durationMs !== undefined && (
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {prettyMs(step.durationMs)}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="px-2 py-1 text-xs text-muted-foreground">Waiting for steps</p>
              )}
              {run.browserbaseSessionId && !run.isLive && (
                <button
                  type="button"
                  aria-pressed={selection?.type === "replay" && selection.runId === run.id}
                  onClick={() =>
                    onSelect(
                      selection?.type === "replay" && selection.runId === run.id
                        ? null
                        : { type: "replay", runId: run.id },
                    )
                  }
                  className={cn(
                    "flex min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-accent",
                    selection?.type === "replay" && selection.runId === run.id && "bg-accent",
                  )}
                >
                  <Film className="size-5 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">Replay</span>
                </button>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

