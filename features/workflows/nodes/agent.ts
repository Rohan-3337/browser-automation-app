import type { Stagehand } from "@browserbasehq/stagehand"
import { z } from "zod"

export const DEFAULT_AGENT_MAX_ITERATIONS = 20
export const MAX_AGENT_ITERATIONS = 50

export async function agent({
  stagehand,
  instruction,
  maxIterations = DEFAULT_AGENT_MAX_ITERATIONS,
}: {
  stagehand: Stagehand
  instruction: string
  maxIterations?: number
}) {
  const maxSteps = Math.min(
    MAX_AGENT_ITERATIONS,
    Number.isFinite(maxIterations) && maxIterations > 0
      ? Math.floor(maxIterations)
      : DEFAULT_AGENT_MAX_ITERATIONS
  )
  const result = await stagehand.agent({ mode: "dom" }).execute({
    instruction,
    maxSteps,
    toolTimeout: 45_000,
    output: z.object({
      data: z.string().describe("For extraction tasks, a JSON array of records collected across ALL requested pages, preserving the requested fields. Do not return only the last page or a completion summary. For tasks without extracted data, return an empty string."),
    }),
  })

  if (!result.success || !result.completed) {
    throw new Error(`Agent did not complete: ${result.message || "Stopped before completing the requested task."}`)
  }

  return {
    data: result.output?.data ?? "",
    success: result.success,
    message: result.message,
    summary: result.message,
    completed: result.completed,
  }
}
