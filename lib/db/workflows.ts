import { eq } from 'drizzle-orm';
import { db } from './index';
import { workflows, type Workflow } from './schema';

/**
 * Create a new workflow for an organization
 * @param orgId - The organization ID
 * @param name - The workflow name (required)
 * @returns The created workflow
 */
export async function createWorkflow(orgId: string, name: string): Promise<Workflow> {
  if (!name) {
    throw new Error('Workflow name is required');
  }

  const [workflow] = await db
    .insert(workflows)
    .values({
      orgId,
      name,
    })
    .returning();

  return workflow;
}

/**
 * Get a workflow by ID
 * @param id - The workflow ID
 * @returns The workflow or null if not found
 */
export async function getWorkflow(id: string): Promise<Workflow | null> {
  const result = await db
    .select()
    .from(workflows)
    .where(eq(workflows.id, id))
    .limit(1);

  return result[0] || null;
}

/**
 * Get workflows by organization ID
 * @param orgId - The organization ID
 * @returns Array of workflows for the organization
 */
export async function getWorkflowsByOrg(orgId: string): Promise<Workflow[]> {
  return await db
    .select()
    .from(workflows)
    .where(eq(workflows.orgId, orgId))
    .orderBy(workflows.createdAt);
}

/**
 * Update a workflow
 * @param id - The workflow ID
 * @param updates - Partial workflow object to update
 * @returns The updated workflow or null if not found
 */
export async function updateWorkflow(
  id: string,
  updates: Partial<Omit<Workflow, 'id' | 'createdAt'>>
): Promise<Workflow | null> {
  const result = await db
    .update(workflows)
    .set(updates)
    .where(eq(workflows.id, id))
    .returning();

  return result[0] || null;
}

/**
 * Delete a workflow
 * @param id - The workflow ID
 * @returns True if deleted, false if not found
 */
export async function deleteWorkflow(id: string): Promise<boolean> {
  const result = await db
    .delete(workflows)
    .where(eq(workflows.id, id))
    .returning();

  return result.length > 0;
}