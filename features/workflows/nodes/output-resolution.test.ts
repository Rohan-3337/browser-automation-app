import assert from "node:assert/strict"
import test from "node:test"
import type { Stagehand } from "@browserbasehq/stagehand"
import { agent } from "./agent"
import { extractFromPage } from "./extract"
import { exportCsv } from "./csv-export"
import { buildEmailPrompt } from "./draft-email"
import { interpolate } from "../lib/interpolate"

const nodeId = "12345678-abcd-4321-abcd-123456789abc"

test("Agent multi-page data resolves directly into CSV", async () => {
  const rows = [1, 2, 3].map((page) => ({ quote: `Quote from page ${page}`, author: "Example", page }))
  const stagehand = {
    agent: () => ({ execute: async () => ({ success: true, completed: true, message: "Done", output: { data: JSON.stringify(rows) } }) }),
  } as unknown as Stagehand
  const output = await agent({ stagehand, instruction: "Extract quotes from three pages" })
  const csv = exportCsv(interpolate(`{{ ${nodeId}.data }}`, { [nodeId]: output }), "quote,author,page")
  assert.equal(csv.rowCount, 3)
  assert.ok(csv.csv.includes("Quote from page 3"))
})

test("Failed agents stop instead of passing false to downstream nodes", async () => {
  const stagehand = {
    agent: () => ({ execute: async () => ({ success: false, completed: false, message: "High demand" }) }),
  } as unknown as Stagehand
  await assert.rejects(agent({ stagehand, instruction: "Extract quotes" }), /Agent did not complete: High demand/)
})

test("Extract rejects boolean output chips as instructions", async () => {
  const stagehand = {} as Stagehand
  await assert.rejects(extractFromPage({ stagehand, instruction: "false" }), /Extract needs an instruction/)
})

test("Extract data references resolve into CSV rows and email context", async () => {
  const extraction = JSON.stringify([{ name: "Example", price: 25 }])
  const stagehand = {
    extract: async () => ({ extraction }),
  } as unknown as Stagehand
  const output = await extractFromPage({ stagehand, instruction: "Extract products as JSON" })

  for (const path of ["result", "extraction"]) {
    const context = interpolate(`{{ ${nodeId}.${path} }}`, { [nodeId]: output })
    assert.equal(context, extraction)
    const csv = exportCsv(context, "name,price")
    assert.equal(csv.rowCount, 1)
    assert.equal(csv.csv, "name,price\r\nExample,25")
    assert.ok(buildEmailPrompt("Summarize products", context).includes(extraction))
  }
})

test("Agent Summary references preserve the completion message for email context", async () => {
  const message = "Found Example, priced at 25."
  const stagehand = {
    agent: () => ({ execute: async () => ({ success: true, completed: true, message }) }),
  } as unknown as Stagehand
  const output = await agent({ stagehand, instruction: "Find product information" })
  const context = interpolate(`{{ ${nodeId}.summary }}`, { [nodeId]: output })
  assert.equal(context, message)
  assert.equal(interpolate(`{{ ${nodeId}.message }}`, { [nodeId]: output }), message)
  assert.ok(buildEmailPrompt("Summarize products", context).includes(message))
})
