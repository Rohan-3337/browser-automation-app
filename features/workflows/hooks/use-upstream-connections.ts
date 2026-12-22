"use client"

import { useStore } from "@xyflow/react"
import { useMemo } from "react"
import { nodeRegistry, type NodeType, type StepNodeType } from "@/features/workflows/nodes/node-registry"

export interface UpstreamOutput {
  /** The ready-to-insert token, e.g. "{{ nodeId.path }}" */
  token: string
  /** Friendly label for the UI, e.g. "Open URL 1 · Title" */
  label: string
  /** The source node's type (for icons), e.g. "open-url" */
  nodeType: NodeType
  /** The source node's ID */
  nodeId: string
  /** The output path within the node's result */
  path: string
  /** Human-readable output label from the node definition */
  outputLabel: string
}

/**
 * Hook that returns all upstream outputs for the currently selected node.
 * Follows connections all the way back up the graph (not just direct parents).
 * Re-computes when nodes or edges change.
 */
export function useUpstreamConnections(selectedNode?: StepNodeType): UpstreamOutput[] {
  const nodes = useStore((s) => s.nodes) as StepNodeType[]
  const edges = useStore((s) => s.edges)

  return useMemo(() => {
    if (!selectedNode) return []

    // Build adjacency map: target -> sources (reverse edges for upstream traversal)
    const upstreamMap = new Map<string, string[]>()
    for (const edge of edges) {
      const sources = upstreamMap.get(edge.target) ?? []
      sources.push(edge.source)
      upstreamMap.set(edge.target, sources)
    }

    // Find all upstream node IDs by traversing backwards
    const visited = new Set<string>()
    const upstreamIds: string[] = []

    function traverseUpstream(nodeId: string) {
      const sources = upstreamMap.get(nodeId) ?? []
      for (const sourceId of sources) {
        if (!visited.has(sourceId)) {
          visited.add(sourceId)
          upstreamIds.push(sourceId)
          traverseUpstream(sourceId)
        }
      }
    }

    traverseUpstream(selectedNode.id)

    // Map upstream node IDs to their exposed outputs
    const outputs: UpstreamOutput[] = []

    for (const nodeId of upstreamIds) {
      const node = nodes.find((n) => n.id === nodeId)
      if (!node) continue

      const def = nodeRegistry[node.data.type]
      if (!def) continue

      // Each output in the node definition becomes a selectable token
      for (const output of def.outputs) {
        outputs.push({
          token: `{{ ${nodeId}.${output.path} }}`,
          label: `${node.data.title} · ${output.label}`,
          nodeType: node.data.type,
          nodeId,
          path: output.path,
          outputLabel: output.label,
        })
      }
    }

    return outputs
  }, [selectedNode, nodes, edges])
}