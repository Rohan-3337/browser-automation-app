import { logger, metadata, task } from "@trigger.dev/sdk";
import { getWorkflow } from "../data";
import type { WorkflowGraph } from "@/lib/db/schema";
import toposort from "toposort";
import { Stagehand } from "@browserbasehq/stagehand";
import { nodeExecutors } from "../nodes/node-executor";
import { interpolate } from "../lib/interpolate";

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export type RunStep = {
    nodeId: string;
    nodeType: string;
    title: string;
    status: "pending" | "running" | "done" | "failed";
    durationMs?: number;
    output?: JsonValue;
    error?: string;
};

export const runWorkflowTask = task({
    id: "run-workflow",
    run: async ({ workflowId, orgId }: { workflowId: string; orgId: string }, { ctx }) => {
        const workflow = await getWorkflow(orgId, workflowId);
        const graph = workflow.graph as WorkflowGraph | null;
        if (!graph) throw new Error(`Workflow ${workflowId} has no graph.`);
        const { nodes, edges } = graph;
        const byId = new Map(nodes.map((n) => [n.id, n]));
        const connected = new Set(edges.flatMap((e) => [e.source, e.target]));
        const order = toposort.array(
            nodes.map((n) => n.id),
            edges.map((e) => [e.source, e.target]),
        ).
        filter((id) => connected.has(id));
        logger.log(`Running workflow ${workflow.name}`, { steps: order.length });
        let stagehand: Stagehand | undefined;
        let browserbaseSessionId: string | undefined;
        let stagehandInitPromise: Promise<Stagehand> | undefined;
        const getStagehand = async () => {
            if (stagehand) return stagehand;
            if (!stagehandInitPromise) {
                stagehandInitPromise = (async () => {
                    const instance = new Stagehand({
                        env: "BROWSERBASE",
                        apiKey: process.env.BROWSERBASE_API_KEY!,
                        model: "google/gemini-3.5-flash-lite",
                        // Agent output schemas require local SDK execution in Stagehand v3.
                        experimental: true,
                        disableAPI: true,
                        browserbaseSessionCreateParams: {
                            browserSettings: { recordSession: true },
                            userMetadata: { orgId },
                        },
                        // Pino's worker thread cannot be resolved inside Trigger.dev's bundle.
                        disablePino: true,
                    });
                    await instance.init();
                    browserbaseSessionId = instance.browserbaseSessionID;
                    stagehand = instance;
                    return instance;
                })().catch((error) => {
                    stagehandInitPromise = undefined;
                    throw error;
                });
            }
            return stagehandInitPromise;
        }

        const steps: RunStep[] = order.flatMap((nodeId) => {
            const node = byId.get(nodeId);
            return node ? [{ nodeId, nodeType: node.data.type, title: node.data.title, status: "pending" }] : [];
        });
        const publishSteps = () => metadata.set("steps", steps.map((step) => ({ ...step })));
        publishSteps();

        // Store outputs from each node, keyed by node ID
        const nodeOutputs: Record<string, unknown> = {};

        for (const [index, id] of order.entries()) {
            const node = byId.get(id);
            if (!node) continue;
            logger.log(`Running step: ${node.data.title}.`);

            const step = steps[index];
            step.status = "running";
            const startedAt = Date.now();
            publishSteps();
            await metadata.flush();

            try {
                // Interpolate field values using upstream node outputs
                const interpolatedValues: Record<string, string> = {};
                for (const [key, value] of Object.entries(node.data.values)) {
                    if (typeof value === 'string') {
                        interpolatedValues[key] = interpolate(value, nodeOutputs);
                    } else {
                        interpolatedValues[key] = value;
                    }
                }

                if (node.data.type === "extract" && typeof node.data.values.instruction !== "string") {
                    throw new Error(`Extract node "${node.data.title}" needs an instruction. Enter what to extract in its Instruction field.`);
                }
                if (node.data.type === "csv-export" && !interpolatedValues.data?.trim()) {
                    throw new Error(`CSV Export node "${node.data.title}" has no data input. Add the upstream Extract → Result chip to its Extracted data field. Agent-internal extractions are not workflow outputs.`);
                }

                const executor = nodeExecutors[node.data.type];
                if (executor) {
                    const result = await executor({
                        values: interpolatedValues,
                        getStagehand,
                        runId: ctx.run.id,
                        nodeId: id,
                    });
                    // Store the result for downstream nodes to reference
                    nodeOutputs[id] = result;
                    steps[index].output = result as JsonValue;
                }

                steps[index].status = "done";
                steps[index].durationMs = Date.now() - startedAt;
                publishSteps();
                await metadata.flush();
            } catch (error) {
                steps[index].status = "failed";
                steps[index].durationMs = Date.now() - startedAt;
                steps[index].error = error instanceof Error ? error.message : String(error);
                publishSteps();
                await metadata.flush();
                throw error;
            }
        }
        await stagehand?.close()
        return { steps, browserbaseSessionId };
    }
})