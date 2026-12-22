import assert from "node:assert/strict"
import test from "node:test"
import { buildEmailPrompt, cleanEmailBody, draftEmail } from "./draft-email"

test("includes extracted source material in the email prompt", () => {
  const prompt = buildEmailPrompt("Share a brief biography", "Albert Einstein was born in Ulm in 1879 and won the Nobel Prize in 1921.")
  assert.match(prompt, /Albert Einstein was born in Ulm in 1879/)
  assert.match(prompt, /won the Nobel Prize in 1921/)
  assert.match(prompt, /Select 3–5 of its most relevant concrete facts/)
  assert.match(prompt, /complete, polished email body of about 120–180 words/)
})

test("replaces recipient placeholders and removes fake sender signatures", () => {
  assert.equal(
    cleanEmailBody(`Dear [Recipient Name],\nPlease let me know if you need more information.\nBest regards,\n[Your Name]`),
    `Hello,\nPlease let me know if you need more information.`
  )
  assert.equal(
    cleanEmailBody(`Dear Albert Einstein,\nHello there.\nBest regards,\nYour real name`),
    `Dear Albert Einstein,\nHello there.\nBest regards,\nYour real name`
  )
})

test("rejects missing API key, context, prompt, and oversized input before network calls", async () => {
  const previousKey = process.env.GEMINI_API_KEY
  delete process.env.GEMINI_API_KEY
  await assert.rejects(draftEmail({ instruction: "Write a note", context: "{}" }), /GEMINI_API_KEY/)

  process.env.GEMINI_API_KEY = "test-only"
  await assert.rejects(draftEmail({ instruction: " ", context: "{}" }), /needs a prompt/)
  await assert.rejects(draftEmail({ instruction: "Write a note", context: " " }), /needs context/)
  await assert.rejects(draftEmail({ instruction: "x".repeat(4_001), context: "{}" }), /prompt must be 4,000/)
  await assert.rejects(draftEmail({ instruction: "Write a note", context: "x".repeat(24_001) }), /context is too long/)

  if (previousKey === undefined) delete process.env.GEMINI_API_KEY
  else process.env.GEMINI_API_KEY = previousKey
})
