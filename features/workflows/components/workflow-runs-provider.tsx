"use client"

import { createContext, useContext, useMemo, type ReactNode } from "react"
import { useRealtimeRunsWithTag } from "@trigger.dev/react-hooks"
import type { RealtimeRun } from "@trigger.dev/core/v3"
import type { RunStep, runWorkflowTask } from "../tasks/run-workflow"

type WorkflowRun = RealtimeRun<typeof runWorkflowTask> & {
  steps: RunStep[] | undefined
  browserbaseSessionId: string | undefined
  isLive: boolean
}

type WorkflowRuns = {
  runs: WorkflowRun[]
  steps: RunStep[] | undefined
  isLive: boolean
}

const WorkflowRunsContext = createContext<WorkflowRuns | undefined>(undefined)

export function WorkflowRunsProvider({
  workflowId,
  publicAccessToken,
  children,
}: {
  workflowId: string
  publicAccessToken: string
  children: ReactNode
}) {
  const { runs } = useRealtimeRunsWithTag<typeof runWorkflowTask>(`workflow:${workflowId}`, {
    accessToken: publicAccessToken,
    skipColumns: ["payload"],
  })

  const workflowRuns = useMemo<WorkflowRuns>(() => {
    const mappedRuns = runs.map((run) => {
      const outputSteps = run.output?.steps
      const browserbaseSessionId = run.output?.browserbaseSessionId
      const metadataSteps = run.metadata?.steps as RunStep[] | undefined
      const isLive = run.isQueued || run.isExecuting
      const steps: RunStep[] | undefined = outputSteps ?? metadataSteps

      return {
        ...run,
        browserbaseSessionId,
        steps: run.isFailed && steps
          ? steps.map((step): RunStep => step.status === "running" ? { ...step, status: "failed" } : step)
          : steps,
        isLive,
      }
    })
    // The realtime hook keeps runs ordered by creation time; choose the last
    // entry so a newer run still wins when timestamps have the same precision.
    const latestRun = mappedRuns[mappedRuns.length - 1]

    return {
      runs: mappedRuns,
      steps: latestRun?.steps,
      isLive: latestRun?.isLive ?? false,
    }
  }, [runs])

  return (
    <WorkflowRunsContext.Provider value={workflowRuns}>
      {children}
    </WorkflowRunsContext.Provider>
  )
}

function useWorkflowRunsContext(): WorkflowRuns {
  const context = useContext(WorkflowRunsContext)
  if (!context) {
    throw new Error("Workflow run hooks must be used within a WorkflowRunsProvider")
  }
  return context
}

export function useLatestRunSteps(): Pick<WorkflowRuns, "runs" | "steps" | "isLive"> {
  return useWorkflowRunsContext()
}

export function useWorkflowRuns(): WorkflowRun[] {
  return useWorkflowRunsContext().runs
}
