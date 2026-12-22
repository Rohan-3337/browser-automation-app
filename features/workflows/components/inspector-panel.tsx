"use client"

import { useMemo, useState } from "react"
import { Check, Copy, Download, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import type { NodeType } from "../nodes/node-registry"
import { NodeIcon } from "./node-icon"
import { SessionReplay } from "./session-replay"
import type { WorkflowConsoleSelection } from "./logs-panel"
import { useWorkflowRuns } from "./workflow-runs-provider"

function CsvOutput({ output }: { output: unknown }) {
  const value = output && typeof output === "object" ? output as Record<string, unknown> : undefined
  const csv = typeof value?.csv === "string" ? value.csv : ""
  const filename = typeof value?.filename === "string" ? value.filename : "extracted-data.csv"
  const rowCount = typeof value?.rowCount === "number" ? value.rowCount : 0
  const columns = Array.isArray(value?.columns) ? value.columns.filter((column): column is string => typeof column === "string") : []
  const [copied, setCopied] = useState(false)

  const download = () => {
    if (!csv) return
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = filename
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(csv)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error("Clipboard access is unavailable in this browser.")
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/50 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Download className="size-4" />
          </div>
          <div>
            <p className="text-sm font-medium">{filename}</p>
            <p className="text-xs text-muted-foreground">{rowCount.toLocaleString()} {rowCount === 1 ? "record" : "records"} · {columns.length} columns</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void copy()} disabled={!csv}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? "Copied" : "Copy CSV"}
          </Button>
          <Button size="sm" onClick={download} disabled={!csv}>
            <Download aria-hidden="true" />
            Download
          </Button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-4">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {columns.map((column) => (
            <span key={column} className="rounded-md border border-border bg-muted/50 px-2 py-1 font-mono text-[11px] text-muted-foreground">{column}</span>
          ))}
        </div>
        <pre className="max-h-full overflow-auto rounded-xl border border-border bg-muted/30 p-4 font-mono text-xs leading-6 whitespace-pre-wrap wrap-break-word">{csv}</pre>
      </div>
    </div>
  )
}

function EmailDraftOutput({ output }: { output: unknown }) {
  const value = output && typeof output === "object" ? output as Record<string, unknown> : undefined
  const subject = typeof value?.subject === "string" ? value.subject : ""
  const body = typeof value?.body === "string" ? value.body : ""
  const [copied, setCopied] = useState<"subject" | "body" | null>(null)

  const copy = async (kind: "subject" | "body", text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(kind)
      window.setTimeout(() => setCopied((current) => current === kind ? null : current), 1500)
    } catch {
      toast.error("Clipboard access is unavailable in this browser.")
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-auto p-4 sm:p-5">
      <div className="mb-4 flex items-start gap-3 rounded-xl border border-violet-500/20 bg-violet-500/5 p-3">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-violet-600 dark:text-violet-400" />
        <div>
          <p className="text-sm font-medium">Draft ready for review</p>
          <p className="text-xs leading-5 text-muted-foreground">Check the details before you use it. This draft was not sent.</p>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <section className="rounded-xl border border-border bg-card p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Subject</p>
            <Button variant="ghost" size="sm" onClick={() => void copy("subject", subject)} disabled={!subject}>
              {copied === "subject" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied === "subject" ? "Copied" : "Copy"}
            </Button>
          </div>
          <p className="wrap-break-word text-sm font-medium">{subject}</p>
        </section>
        <section className="rounded-xl border border-border bg-card p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Message</p>
            <Button variant="ghost" size="sm" onClick={() => void copy("body", body)} disabled={!body}>
              {copied === "body" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied === "body" ? "Copied" : "Copy"}
            </Button>
          </div>
          <pre className="whitespace-pre-wrap wrap-break-word font-sans text-sm leading-6">{body}</pre>
        </section>
      </div>
      <p className="mt-4 text-[11px] leading-5 text-muted-foreground">Use the subject and body output chips in Send Email after you&apos;ve reviewed the draft. Send Email sends automatically when a workflow reaches it.</p>
    </div>
  )
}

export function InspectorPanel({ selection }: { selection: WorkflowConsoleSelection }) {
  const runs = useWorkflowRuns()
  const selectedRun = runs.find(({ id }) => id === selection?.runId)
  const step = useMemo(() => {
    if (selection?.type !== "step") return undefined
    const run = runs.find(({ id }) => id === selection.runId)
    return run?.steps?.find(({ nodeId }) => nodeId === selection.nodeId)
  }, [runs, selection])

  if (!selection) return null

  if (selection.type === "replay") {
    return (
      <section className="flex min-h-0 min-w-0 flex-1 flex-col border-l border-border">
        <div className="border-b border-border px-3 py-1.5 text-sm font-semibold">
          <span className="truncate">Run replay</span>
        </div>
        <div className="flex min-h-0 flex-1 p-3 text-sm">
          {selectedRun?.browserbaseSessionId ? (
            <SessionReplay sessionId={selectedRun.browserbaseSessionId} />
          ) : (
            <p className="text-muted-foreground">Replay data is unavailable.</p>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col border-l border-border">
      <div className="flex items-center gap-2 border-b border-border px-3 py-1.5 text-sm font-semibold">
        {step && <NodeIcon type={step.nodeType as NodeType} />}
        <span className="truncate">{step?.title ?? "Step output"}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3 text-sm">
        {!step ? (
          <p className="text-muted-foreground">Step data is unavailable.</p>
        ) : step.error ? (
          <pre className="whitespace-pre-wrap wrap-break-word text-destructive">{step.error}</pre>
        ) : step.output !== undefined && step.nodeType === "csv-export" ? (
          <CsvOutput output={step.output} />
        ) : step.output !== undefined && step.nodeType === "draft-email" ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="border-b border-border bg-card/60 px-3 py-2 text-[11px] leading-4 text-muted-foreground">
              Copy the subject and body below. This step only drafts; it never sends email.
            </div>
            <EmailDraftOutput output={step.output} />
          </div>
        ) : step.output !== undefined ? (
          <pre className="whitespace-pre-wrap wrap-break-word font-mono text-xs">{JSON.stringify(step.output, null, 2)}</pre>
        ) : (
          <p className="text-muted-foreground">This step has no output.</p>
        )}
      </div>
    </section>
  )
}
