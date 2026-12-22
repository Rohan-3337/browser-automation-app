"use client"

import { useState } from "react"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { InspectorPanel } from "./inspector-panel"
import { LogsPanel, type WorkflowConsoleSelection } from "./logs-panel"

function isSameSelection(a: WorkflowConsoleSelection, b: WorkflowConsoleSelection) {
  if (!a || !b || a.type !== b.type || a.runId !== b.runId) return false
  return a.type === "step" && b.type === "step" ? a.nodeId === b.nodeId : true
}

export function ConsolePanel() {
  const [selection, setSelection] = useState<WorkflowConsoleSelection>(null)
  const toggleSelection = (next: WorkflowConsoleSelection) => {
    setSelection((current) =>
      current && next && isSameSelection(current, next) ? null : next,
    )
  }

  return (
    <ResizablePanelGroup orientation="horizontal" className="size-full">
      <ResizablePanel minSize="12rem">
        <LogsPanel selection={selection} onSelect={toggleSelection} />
      </ResizablePanel>
      {selection && (
        <>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="20rem" minSize="12rem">
            <InspectorPanel selection={selection} />
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  )
}
