"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useReactFlow, useStore } from "@xyflow/react"
import { LockKeyhole, MoreHorizontal, Play, Trash2 } from "lucide-react"
import { toast } from "sonner"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ResizablePanel } from "@/components/ui/resizable"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { NodeIcon } from "./node-icon"

import { deleteWorkflowAction, runWorkflowAction } from "@/features/workflows/actions"
import {
  nodeRegistry,
  type NodeDefinition,
  type NodeField,
  type NodeType,
  type StepNodeKind,
  type StepNodeType,
} from "@/features/workflows/nodes/node-registry"
import { ValidateGraph } from "../lib/validate-graph"
import { useUpstreamConnections } from "../hooks/use-upstream-connections"
import { useProUpgrade } from "../hooks/use-pro-upgrade"

// This file builds up to the RightSidebar component exported at the bottom: a
// header with workflow actions (delete, run), then two tabs — a Toolbar for
// adding nodes and an Editor for tweaking the selected node. Each helper below is
// defined just above the block that uses it.

// ---------------------------------------------------------------------------
// Shared pieces — used by both the Toolbar and the Editor.
// ---------------------------------------------------------------------------

// A titled, scrollable panel. Each tab renders its content inside one.
function Section({
  title,
  icon,
  children,
}: {
  title: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-y border-border bg-card px-3 py-1.5 text-sm font-semibold">
        {icon}
        {title}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Editor tab — edits the fields of the selected node.
// ---------------------------------------------------------------------------

// A single editor field for a node property. Renders a multi-line textarea when
// the field opts in via `multiline`, otherwise a single-line input.
function Field({
  field,
  value,
  onChange,
  onFocus,
}: {
  field: NodeField
  value: string
  onChange: (value: string) => void
  onFocus?: () => void
}) {
  if (field.multiline) {
    return (
      <Textarea
        id={field.key}
        value={value}
        placeholder={field.placeholder}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
      />
    )
  }

  return (
    <Input
      id={field.key}
      type={field.inputType}
      value={value}
      placeholder={field.placeholder}
      onChange={(e) => onChange(e.target.value)}
      onFocus={onFocus}
    />
  )
}

// The Editor tab: one input per field on the selected node, or an empty state.
function Inspector({ node }: { node: StepNodeType | undefined }) {
  const { updateNodeData } = useReactFlow<StepNodeType>()
  const upstreamOutputs = useUpstreamConnections(node)
  const [lastFocusedField, setLastFocusedField] = useState<string | null>(null)

  if (!node) {
    return (
      <Section title="Editor">
        <p className="p-3 text-sm text-muted-foreground">No node selected</p>
      </Section>
    )
  }

  const { type, title, values } = node.data
  const def: NodeDefinition = nodeRegistry[type]

  const handleTokenClick = (token: string) => {
    const targetField = lastFocusedField ?? def.fields[0]?.key
    if (!targetField) return

    updateNodeData(node.id, {
      values: {
        ...values,
        [targetField]: values[targetField] ? `${values[targetField]} ${token}` : token,
      },
    })
  }

  return (
    <Section title={title} icon={<NodeIcon type={type} />}>
      <div className="flex flex-col gap-3 p-3">
        {def.fields.length === 0 ? (
          <p className="text-xs text-muted-foreground">No properties</p>
        ) : (
          def.fields.map((field) => (
            <div key={field.key} className="flex flex-col gap-1.5">
              <Label htmlFor={field.key} className="text-xs">
                {field.label}
                {field.required && <span className="text-destructive">*</span>}
              </Label>
              <Field
                field={field}
                value={values[field.key] ?? ""}
                onChange={(value) => {
                  updateNodeData(node.id, {
                    values: { ...values, [field.key]: value },
                  })
                }}
                onFocus={() => setLastFocusedField(field.key)}
              />
            </div>
          ))
        )}

        {/* Connections section - shows upstream outputs as clickable chips */}
        {upstreamOutputs.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-border pt-3">
            <Label className="text-xs font-medium text-muted-foreground">Connections</Label>
            <div className="flex flex-wrap gap-1.5">
              {upstreamOutputs.map((output) => (
                <Button
                  key={`${output.nodeId}.${output.path}`}
                  variant="outline"
                  size="sm"
                  onClick={() => handleTokenClick(output.token)}
                  className="gap-1.5 px-2 py-1 h-auto min-h-0 justify-start"
                >
                  <NodeIcon type={output.nodeType} className="size-4 shrink-0" />
                  <span className="text-xs truncate max-w-35">{output.label}</span>
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Section>
  )
}

// ---------------------------------------------------------------------------
// Toolbar tab — adds nodes to the canvas, grouped by kind.
// ---------------------------------------------------------------------------

// The Toolbar's groups, one accordion section per node kind.
const sections: { kind: StepNodeKind; label: string }[] = [
  { kind: "trigger", label: "Triggers" },
  { kind: "action", label: "Actions" },
]

// Every node type from the registry, filtered into the groups below.
const definitions = Object.values(nodeRegistry)

// The Toolbar tab: a button per node type that adds it to the canvas.
function Palette() {
  const { getNodes, getViewport, addNodes } = useReactFlow<StepNodeType>()
  const width = useStore((s) => s.width)
  const height = useStore((s) => s.height)
  const { isPro, isLoaded, upgrade } = useProUpgrade()

  const add = (type: NodeType) => {
    const def = nodeRegistry[type]
    const nodes = getNodes()

    if (def.kind === "trigger" && nodes.some((n) => n.data.kind === "trigger")) {
      toast.error("A workflow can only have one trigger.")
      return
    }

    const count = nodes.filter((n) => n.data.type === type).length
    const title = `${def.label} ${count + 1}`

    const { x, y, zoom } = getViewport()
    const position = {
      x: (width / 2 - x) / zoom,
      y: (height / 2 - y) / zoom,
    }

    addNodes({
      id: crypto.randomUUID(),
      type: "step",
      position,
      data: { type, kind: def.kind, title, values: {} },
    })
  }

  return (
    <Section title="Toolbar">
      <Accordion
        defaultValue={sections.map((s) => s.kind)}
        className="px-3 py-2"
      >
        {sections.map((section) => (
          <AccordionItem
            key={section.kind}
            value={section.kind}
            className="not-last:border-b-0"
          >
            <AccordionTrigger className="py-2 text-xs font-medium text-muted-foreground hover:no-underline">
              {section.label}
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-0.5">
              {definitions
                .filter((def) => def.kind === section.kind)
                .map((def) => {
                  const isAgent = def.type === "agent"
                  const locked = isAgent && isLoaded && !isPro
                  return (
                    <Button
                      key={def.type}
                      variant="ghost"
                      disabled={isAgent && !isLoaded}
                      onClick={() => {
                        if (isAgent && !isLoaded) return
                        if (locked) upgrade()
                        else add(def.type as NodeType)
                      }}
                      className="justify-start gap-2.5 px-1.5 text-xs"
                      aria-label={locked ? `${def.label} (Pro plan required)` : def.label}
                    >
                      <NodeIcon type={def.type as NodeType} />
                      <span>{def.label}</span>
                      {def.type === "agent" && !isPro && (
                        <LockKeyhole className="ml-auto size-3.5 text-muted-foreground" aria-hidden="true" />
                      )}
                    </Button>
                  )
                })}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  )
}

// ---------------------------------------------------------------------------
// Header — workflow-level actions shown above the tabs.
// ---------------------------------------------------------------------------

// The "..." menu for workflow-level actions.
function ActionsMenu({ workflowId }: { workflowId: string }) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleDelete = () => {
    console.log("[Client] Delete workflow clicked for ID:", workflowId)
    console.log("[Client] isPending:", isPending)

    startTransition(async () => {
      console.log("[Client] Starting transition...")
      try {
        console.log("[Client] Calling deleteWorkflowAction with ID:", workflowId)
        const result = await deleteWorkflowAction(workflowId)
        console.log("[Client] deleteWorkflowAction result:", result)

        toast.success("Workflow deleted successfully")

        console.log("[Client] Navigating to homepage...")
        router.push("/")
        router.refresh()

        console.log("[Client] Navigation completed")
      } catch (error) {
        console.error("[Client] Error deleting workflow:", error)
        toast.error(`Failed to delete workflow: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="bottom" className="w-auto min-w-50">
        <DropdownMenuItem
          variant="destructive"
          disabled={isPending}
          className="flex items-center gap-3 text-sm"
          onClick={(e) => {
            e.preventDefault()
            handleDelete()
          }}
        >
          <Trash2 className="size-4 shrink-0" />
          <span>Delete workflow</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Kicks off a run of the current workflow.
function RunButton({workflowId}:{workflowId:string}) {
  const {getNodes,getEdges} = useReactFlow<StepNodeType>();
  const [isPending,startTransition]=useTransition();

  return (
    <Button
      size="sm"
      variant="secondary"
      disabled={isPending}

      onClick={() => {
        // TODO: validate the graph and run the workflow (toggle to Stop while running).
        const graph = {nodes:getNodes(),edges:getEdges()};
        const problems= ValidateGraph(graph);
        if(problems.length>0){
          toast.error(problems[0]);
          return;
        }
        startTransition(async () => {
          const toastId = toast.loading("Starting workflow...")
          try {
            await runWorkflowAction({ id: workflowId, graph })
            toast.success("Workflow run queued", { id: toastId })
          } catch (error) {
            toast.error(
              error instanceof Error ? error.message : "Failed to start workflow",
              { id: toastId }
            )
          }
        })
      }}
    >
      <Play fill="primary" />
      Run
    </Button>
  )
}

// ---------------------------------------------------------------------------
// The sidebar itself — header on top, then the Toolbar / Editor tabs.
// ---------------------------------------------------------------------------

export function RightSidebar({ workflowId }: { workflowId: string }) {
  const [tab, setTab] = useState("toolbar")

  // TODO: read the currently selected node from React Flow.
  const selected = useStore((s) => s.nodes.find((n) => n.selected)) as StepNodeType | undefined

  // TODO: auto-switch to the Editor tab when the selection changes.
  const [prevSelectedId, setPrevSelectedId] = useState(selected?.id)
  if (selected && selected.id !== prevSelectedId) {
    setPrevSelectedId(selected.id)
    setTab("editor")
  }

  return (
    <ResizablePanel
      className="bg-background"
      defaultSize="16rem"
      minSize="14rem"
      maxSize="36rem"
      groupResizeBehavior="preserve-pixel-size"
    >
      <Tabs value={tab} onValueChange={setTab} className="size-full gap-0">
        <div className="flex items-center justify-between border-b border-border p-2">
          <ActionsMenu workflowId={workflowId} />
          <RunButton workflowId={workflowId}/>
        </div>
        <TabsList className="m-2 w-fit bg-background">
          <TabsTrigger
            value="toolbar"
            className="flex-none rounded-sm data-active:bg-accent! data-active:text-accent-foreground! data-active:shadow-none! dark:data-active:border-transparent!"
          >
            Toolbar
          </TabsTrigger>
          <TabsTrigger
            value="editor"
            className="flex-none rounded-sm data-active:bg-accent! data-active:text-accent-foreground! data-active:shadow-none! dark:data-active:border-transparent!"
          >
            Editor
          </TabsTrigger>
        </TabsList>
        <TabsContent value="toolbar" className="flex min-h-0 flex-col">
          <Palette />
        </TabsContent>
        <TabsContent value="editor" className="flex min-h-0 flex-col">
          <Inspector node={selected} />
        </TabsContent>
      </Tabs>
    </ResizablePanel>
  )
}
