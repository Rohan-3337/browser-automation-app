import type { Stagehand } from "@browserbasehq/stagehand"

export async function extractFromPage({
  stagehand,
  instruction,
}: {
  stagehand: Stagehand
  instruction: string
}) {
  if (typeof instruction !== "string" || !instruction.trim() || /^(true|false)$/i.test(instruction.trim())) {
    throw new Error("Extract needs an instruction describing what to extract from the current page, not an Agent Success/Completed output. To export the agent's multi-page results, connect Agent → Extracted data directly to CSV Export.")
  }
  const { extraction } = await stagehand.extract(instruction)
  return {
    result: typeof extraction === "string" ? extraction : JSON.stringify(extraction),
    extraction,
  }
}
