export type CsvRecord = Record<string, unknown>

export function parseCsvRows(input: string): CsvRecord[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(input)
  } catch {
    if (!input.trim()) throw new Error("CSV Export needs extracted data. Connect Extract → Result or another upstream output.")
    return [{ value: input }]
  }

  const rows = Array.isArray(parsed) ? parsed : [parsed]
  if (rows.length === 0) throw new Error("CSV Export needs at least one extracted record.")

  return rows.map((row, index) => {
    if (row === null || typeof row !== "object" || Array.isArray(row)) return { value: row }
    if (Object.keys(row).length === 0) {
      throw new Error(`CSV Export found an empty object at item ${index + 1}. Extract named fields before exporting.`)
    }
    return row as CsvRecord
  })
}

function csvCell(value: unknown): string {
  let text = value == null
    ? ""
    : typeof value === "object"
      ? JSON.stringify(value)
      : String(value)
  if (typeof value === "string" && /^\s*[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[\",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function createCsv(records: CsvRecord[], requestedColumns = ""): string {
  const available = [...new Set(records.flatMap((record) => Object.keys(record)))]
  const requested = requestedColumns
    .split(",")
    .map((column) => column.trim())
    .filter(Boolean)
  const columns = requested.length ? requested : available
  if (columns.length === 0) throw new Error("CSV Export found no columns. Make sure your extracted records contain fields.")

  const extraColumns = requested.filter((column) => !available.includes(column))
  if (extraColumns.length) throw new Error(`CSV Export could not find these columns: ${extraColumns.join(", ")}`)

  return [
    columns.map(csvCell).join(","),
    ...records.map((record) => columns.map((column) => csvCell(record[column])).join(",")),
  ].join("\r\n")
}

const MAX_CSV_BYTES = 160_000
const MAX_ROWS = 2_000
const MAX_COLUMNS = 100

export function exportCsv(input: string, columns = "") {
  const records = parseCsvRows(input)
  if (records.length > MAX_ROWS) throw new Error(`CSV Export is limited to ${MAX_ROWS.toLocaleString()} records. Narrow the extracted data first.`)
  const availableColumns = [...new Set(records.flatMap((record) => Object.keys(record)))]
  if (availableColumns.length > MAX_COLUMNS) throw new Error(`CSV Export is limited to ${MAX_COLUMNS} columns. Narrow the extracted fields first.`)
  const csv = createCsv(records, columns)
  if (new TextEncoder().encode(csv).byteLength > MAX_CSV_BYTES) {
    throw new Error("CSV Export is too large for a workflow result (160 KB maximum). Narrow the extracted columns or reduce the data before exporting.")
  }
  const filename = `extracted-data-${new Date().toISOString().slice(0, 10)}.csv`
  return {
    csv,
    filename,
    rowCount: records.length,
    columns: columns.trim()
      ? columns.split(",").map((column) => column.trim()).filter(Boolean)
      : [...new Set(records.flatMap((record) => Object.keys(record)))],
  }
}
