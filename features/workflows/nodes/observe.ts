import type { Stagehand } from "@browserbasehq/stagehand"

export async function observePage({
  stagehand,
  instruction,
}: {
  stagehand: Stagehand
  instruction: string
}) {
  const actions = await stagehand.observe(instruction)
  return {
    matches: actions.map(({ selector, description }) => ({ selector, description })),
  }
}
