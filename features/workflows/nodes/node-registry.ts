import type { Node } from "@xyflow/react"
import { Globe, MousePointerClick, ScanSearch, ScanEye, Bot, Mail, FileSpreadsheet, Sparkles, type LucideIcon } from "lucide-react"
import { NodeOutputs } from "../lib/interpolate"
import { ActIcon } from "./act-icon"

export type StepNodeKind = "trigger" | "action"

// One editable field on a node, rendered as an input in the inspector later.
export type NodeField = {
  key: string
  label: string
  placeholder?: string
  multiline?: boolean
  required?: boolean
  inputType?: "number"
}

// A node type's manifest entry. Add a node by adding an entry to nodeRegistry.
export type NodeDefinition = {
  type: string
  kind: StepNodeKind
  label: string
  icon: LucideIcon
  accent: string // Tailwind classes for the icon chip color
  fields: NodeField[]
  outputs:NodeOutputs[]
}

export const nodeRegistry = {
  start: {
    type: "start",
    kind: "trigger",
    label: "Start",
    icon: MousePointerClick,
    accent: "bg-blue-500 text-white",
    fields: [],
    outputs:[]
  },
  "open-url": {
    type: "open-url",
    kind: "action",
    label: "Open URL",
    icon: Globe,
    accent: "bg-emerald-500 text-white",
    fields: [
      { key: "url", label: "URL", placeholder: "https://youtube.com", required: true },
    ],
    outputs: [
      { path: "url", label: "URL" },
      { path: "title", label: "Title" },
    ],
  },
  act: {
    type: "act",
    kind: "action",
    label: "Act",
    icon: ActIcon,
    accent: "bg-[#8b3dff] text-white",
    fields: [
      { key: "instruction", label: "Instruction", placeholder: "Click the sign in button", multiline: true, required: true },
    ],
    outputs: [
      { path: "success", label: "Success" },
      { path: "message", label: "Message" },
      { path: "url", label: "URL" },
    ],
  },
  extract: {
    type: "extract",
    kind: "action",
    label: "Extract",
    icon: ScanSearch,
    accent: "bg-amber-500 text-white",
    fields: [
      { key: "instruction", label: "Instruction", placeholder: "Extract the page title", multiline: true, required: true },
    ],
    outputs: [{ path: "result", label: "Result" }, { path: "extraction", label: "Extraction data" }],
  },
  observe: {
    type: "observe",
    kind: "action",
    label: "Observe",
    icon: ScanEye,
    accent: "bg-sky-500 text-white",
    fields: [
      { key: "instruction", label: "Instruction", placeholder: "Find the search input", multiline: true, required: true },
    ],
    outputs: [{ path: "matches", label: "Matches" }],
  },
  agent: {
    type: "agent",
    kind: "action",
    label: "Agent",
    icon: Bot,
    accent: "bg-indigo-500 text-white",
    fields: [
      { key: "instruction", label: "Instruction", placeholder: "Find a product and add it to the cart", multiline: true, required: true },
      { key: "maxIterations", label: "Maximum iterations", placeholder: "5", inputType: "number" },
    ],
    outputs: [
      { path: "success", label: "Success" },
      { path: "summary", label: "Summary" },
      { path: "data", label: "Extracted data" },
      { path: "completed", label: "Completed" },
    ],
  },
  "csv-export": {
    type: "csv-export",
    kind: "action",
    label: "CSV Export",
    icon: FileSpreadsheet,
    accent: "bg-emerald-600 text-white",
    fields: [
      { key: "data", label: "Extracted data", placeholder: "Connect Extract → Result or Extraction data", multiline: true, required: true },
      { key: "columns", label: "Column order (optional)", placeholder: "name, email, company" },
    ],
    outputs: [
      { path: "csv", label: "CSV content" },
      { path: "filename", label: "Filename" },
      { path: "rowCount", label: "Row count" },
      { path: "columns", label: "Columns" },
    ],
  },
  "draft-email": {
    type: "draft-email",
    kind: "action",
    label: "Email Draft",
    icon: Sparkles,
    accent: "bg-violet-600 text-white",
    fields: [
      { key: "instruction", label: "What should this email do?", placeholder: "Write a friendly follow-up to the product team. Thank them for their time, mention the project timeline, and ask for feedback by Friday.", multiline: true, required: true },
      { key: "context", label: "Extracted context", placeholder: "Connect Extract → Result", multiline: true, required: true },
    ],
    outputs: [
      { path: "subject", label: "Draft subject" },
      { path: "body", label: "Draft body" },
    ],
  },
  "send-email": {
    type: "send-email",
    kind: "action",
    label: "Send Email",
    icon: Mail,
    accent: "bg-rose-500 text-white",
    fields: [
      { key: "to", label: "Recipient", placeholder: "name@example.com", required: true },
      { key: "subject", label: "Subject", placeholder: "Your subject", required: true },
      { key: "body", label: "Body", placeholder: "Write your email", multiline: true, required: true },
    ],
    outputs: [{ path: "emailId", label: "Email ID" }],
  },
} satisfies Record<string, NodeDefinition>

export type NodeType = keyof typeof nodeRegistry

// Plain JSON only (synced through Liveblocks later). type keys into the registry;
// kind and title are denormalized so the server can read them without the registry.
export type StepNodeData = {
  type: NodeType
  kind: StepNodeKind
  title: string
  values: Record<string, string>
}

export type StepNodeType = Node<StepNodeData, "step">



export type ActionNodeType = {
  [K in NodeType]:(typeof nodeRegistry)[K]["kind"] extends "action" ? K :never
}[NodeType]