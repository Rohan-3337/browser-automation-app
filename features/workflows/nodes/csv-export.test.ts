import assert from "node:assert/strict"
import test from "node:test"
import { createCsv, exportCsv, parseCsvRows } from "./csv-export"

test("creates stable headers for object and array extraction results", () => {
  assert.equal(createCsv([{ name: "Ada", age: 37 }, { name: "Lin", age: 28 }]), "name,age\r\nAda,37\r\nLin,28")
  assert.equal(createCsv([{ name: "Ada" }, { email: "lin@example.test" }]), "name,email\r\nAda,\r\n,lin@example.test")
  assert.equal(createCsv([{ name: "Ada", email: "ada@example.test", score: 8 }], "email,score"), "email,score\r\nada@example.test,8")
  assert.equal(createCsv([{ value: "First company" }, { value: "Second company" }]), "value\r\nFirst company\r\nSecond company")
  assert.equal(createCsv([{ name: '=HYPERLINK("https://example.test")' }, { name: "-12" }]), `name\r\n"'=HYPERLINK(""https://example.test"")"\r\n'-12`)
  assert.throws(() => parseCsvRows(""), /needs extracted data/)
})

test("escapes commas, quotes, newlines, nulls, and nested values", () => {
  assert.equal(createCsv([{ name: 'Ada, "A"', notes: "first\nsecond", empty: null, meta: { source: "web" } }]), 'name,notes,empty,meta\r\n"Ada, ""A""","first\nsecond",,"{""source"":""web""}"')
})

test("returns a ready-to-download CSV output", () => {
  const result = exportCsv(JSON.stringify([{ id: 1, title: "One" }]), "title,id")
  assert.deepEqual(result, {
    csv: "title,id\r\nOne,1",
    filename: `extracted-data-${new Date().toISOString().slice(0, 10)}.csv`,
    rowCount: 1,
    columns: ["title", "id"],
  })
})

test("normalizes text and primitive rows and rejects missing or unknown data clearly", () => {
  assert.deepEqual(parseCsvRows("A single extracted item"), [{ value: "A single extracted item" }])
  assert.deepEqual(parseCsvRows("[1,2]"), [{ value: 1 }, { value: 2 }])
  assert.throws(() => parseCsvRows(""), /needs extracted data/)
  assert.throws(() => parseCsvRows("[]"), /at least one extracted record/)
  assert.throws(() => createCsv([{ id: 1 }], "missing"), /could not find these columns/)
})
