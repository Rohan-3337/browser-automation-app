"use server"

import { auth } from "@clerk/nextjs/server"
import { tasks } from "@trigger.dev/sdk"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import type { helloWorldTask } from "@/trigger/hello-world"
import { liveblocks } from "@/lib/liveblocks"
import { createWorkflow, deleteWorkflow, saveWorkflowGraph } from "@/features/workflows/data"
import { WorkflowGraph } from "@/lib/db/schema"
import { runWorkflowTask } from "./tasks/run-workflow"

export async function createWorkflowAction(name: string) {
  const { orgId, has } = await auth()

  if (!orgId) {
    throw new Error("No active organization")
  }

  if (!has({ plan: "org:pro" })) {
    throw new Error("The Pro plan is required to create workflows")
  }

  const workflow = await createWorkflow(orgId, name)

  // Create the Liveblocks room with proper permissions
  await liveblocks.createRoom(workflow.id, {
    defaultAccesses: [],
    groupsAccesses: {
      [orgId]: ["room:write"],
    },
    organizationId: orgId,
    metadata: {
      title: workflow.name,
    },
  })

  revalidatePath("/workflows", "layout")
  redirect(`/workflows/${workflow.id}`)
}

export async function deleteWorkflowAction(id: string) {
  console.log("[deleteWorkflowAction] Starting deletion for workflow:", id)

  try {
    const { orgId } = await auth()
    console.log("[deleteWorkflowAction] orgId:", orgId)

    if (!orgId) {
      console.error("[deleteWorkflowAction] No organization ID found")
      throw new Error("No active organization")
    }

    console.log("[deleteWorkflowAction] Deleting workflow from database...")
    const workflow = await deleteWorkflow(orgId, id)
    console.log("[deleteWorkflowAction] Deleted workflow:", workflow)

    if (!workflow) {
      console.error("[deleteWorkflowAction] Workflow not found")
      throw new Error("Workflow not found")
    }

    console.log("[deleteWorkflowAction] Deleting Liveblocks room:", id)
    try {
      await liveblocks.deleteRoom(id)
      console.log("[deleteWorkflowAction] Liveblocks room deleted successfully")
    } catch (error) {
      console.error("[deleteWorkflowAction] Failed to delete Liveblocks room:", error)
      // Don't throw - continue even if room deletion fails
    }

    console.log("[deleteWorkflowAction] Revalidating paths...")
    revalidatePath("/workflows", "layout")
    revalidatePath("/")

    console.log("[deleteWorkflowAction] Deletion completed successfully")

    // Return success indicator instead of using redirect()
    // redirect() doesn't work reliably in transitions
    return { success: true }
  } catch (error) {
    console.error("[deleteWorkflowAction] Error:", error)
    throw error
  }
}

export async function runWorkflowAction({
  id,
  graph,
}: {
  id: string
  graph: WorkflowGraph
}) {
  const { orgId } = await auth()

  if (!orgId) {
    throw new Error("No active organization")
  }

  await saveWorkflowGraph({ orgId, id, graph })
  const handle = await tasks.trigger<typeof runWorkflowTask>(
    "run-workflow",
    { workflowId: id, orgId },
    { tags: [`workflow:${id}`] }
  )

  return handle
}
