"use client"

import { useReactFlow, useViewport } from "@xyflow/react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { nodeRegistry, type NodeType, type StepNodeType } from "../nodes/node-registry"

export function NodePalette() {
  const { addNodes, getNodes } = useReactFlow()
  const viewport = useViewport()

  const handleAddNode = (nodeType: NodeType) => {
    const def = nodeRegistry[nodeType]
    const existingNodes = getNodes()

    // Only allow one trigger node
    if (def.kind === "trigger") {
      const hasTrigger = existingNodes.some(
        (node) => (node.data as any).kind === "trigger"
      )
      if (hasTrigger) {
        toast.error("Only one trigger node is allowed")
        return
      }
    }

    // Count existing nodes of this type to number them
    const sameTypeCount = existingNodes.filter(
      (node) => (node.data as any).type === nodeType
    ).length

    // Generate numbered title (e.g., ACT1, ACT2)
    const shortType = def.kind === "trigger" ? "TRG" : "ACT"
    const number = sameTypeCount + 1
    const title = `${shortType}${number}`

    // Calculate center of current viewport
    const centerX = -viewport.x + window.innerWidth / 2 / viewport.zoom
    const centerY = -viewport.y + window.innerHeight / 2 / viewport.zoom

    // Create new node
    const newNode: StepNodeType = {
      id: crypto.randomUUID(),
      type: "step",
      position: { x: centerX - 100, y: centerY - 50 }, // Offset to center the node visually
      data: {
        type: nodeType,
        kind: def.kind,
        title,
        values: {},
      },
    }

    addNodes(newNode)
    toast.success(`Added ${def.label}`)
  }

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">Add Node</h3>
      <div className="flex flex-col gap-1">
        {Object.entries(nodeRegistry).map(([type, def]) => {
          const Icon = def.icon
          return (
            <Button
              key={type}
              variant="outline"
              size="sm"
              className="justify-start gap-2"
              onClick={() => handleAddNode(type as NodeType)}
            >
              <div className={`rounded p-1 ${def.accent}`}>
                <Icon className="size-3" />
              </div>
              <span className="text-xs">{def.label}</span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}
