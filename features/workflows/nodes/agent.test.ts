import assert from "node:assert/strict"
import test from "node:test"
import type { AgentResult, Stagehand } from "@browserbasehq/stagehand"
import { agent } from "./agent"

const agentResult: AgentResult = {
  success: true,
  message: "Task completed successfully",
  completed: true,
  actions: [],
}

function createAgentStagehand(result: AgentResult = agentResult) {
  const calls: Array<{ config?: unknown; options: unknown }> = []
  const stagehand = {
    agent: (config?: unknown) => ({
      execute: async (options: unknown) => {
        calls.push({ config, options })
        return result
      },
    }),
  } as unknown as Stagehand

  return { stagehand, calls }
}

test("executes the Stagehand v3 agent with a bounded step count", async () => {
  const mock = createAgentStagehand()
  const result = await agent({ stagehand: mock.stagehand, instruction: "Find and open the results page", maxIterations: 7 })

  assert.deepEqual(result, {
    data: "",
    success: true,
    message: "Task completed successfully",
    summary: "Task completed successfully",
    completed: true,
  })
  assert.deepEqual(mock.calls[0]?.config, { mode: "dom" })
  assert.equal(
    (mock.calls[0]?.options as { instruction: string }).instruction,
    "Find and open the results page"
  )
  assert.equal((mock.calls[0]?.options as { maxSteps: number }).maxSteps, 7)
  assert.equal((mock.calls[0]?.options as { toolTimeout: number }).toolTimeout, 45_000)
})

test("caps Stagehand agent steps to prevent unbounded execution", async () => {
  const mock = createAgentStagehand()
  await agent({ stagehand: mock.stagehand, instruction: "Complete this task", maxIterations: 500 })
  assert.equal((mock.calls[0]?.options as { maxSteps: number }).maxSteps, 50)
})

test("uses the default Stagehand agent step limit", async () => {
  const mock = createAgentStagehand()
  await agent({ stagehand: mock.stagehand, instruction: "Complete this task" })
  assert.equal((mock.calls[0]?.options as { maxSteps: number }).maxSteps, 20)
})

test("propagates Stagehand agent execution errors", async () => {
  const stagehand = {
    agent: () => ({ execute: async () => { throw new Error("Agent request failed") } }),
  } as unknown as Stagehand

  await assert.rejects(agent({ stagehand, instruction: "Continue" }), /Agent request failed/)
})
