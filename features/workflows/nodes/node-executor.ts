import type { Stagehand } from "@browserbasehq/stagehand";
import type { ActionNodeType,NodeType } from "./node-registry";
import { openUrl } from "./open-url";
import { actOnPage } from "./act";
import { extractFromPage } from "./extract";
import { observePage } from "./observe";
import { agent as runAgent, DEFAULT_AGENT_MAX_ITERATIONS } from "./agent";
import { sendEmail } from "./send-email";
import { exportCsv } from "./csv-export";
import { draftEmail } from "./draft-email";


export type NodeContext ={
    values:Record<string,string>,
    getStagehand:()=>Promise<Stagehand>,
    runId: string,
    nodeId: string,
}


export type NodeExecutor = (ctx:NodeContext)=>Promise<unknown>

export const nodeExecutors:Partial<Record<NodeType,NodeExecutor>> ={
    "open-url": async ({ values, getStagehand }) => {
        return openUrl({ stagehand: await getStagehand(), url: values.url })
    },
    act: async ({ values, getStagehand }) => {
        return actOnPage({ stagehand: await getStagehand(), instruction: values.instruction })
    },
    extract: async ({ values, getStagehand }) => {
        return extractFromPage({ stagehand: await getStagehand(), instruction: values.instruction })
    },
    observe: async ({ values, getStagehand }) => {
        return observePage({ stagehand: await getStagehand(), instruction: values.instruction })
    },
    agent: async ({ values, getStagehand }) => {
        const parsedIterations = Number.parseInt(values.maxIterations, 10)
        const maxIterations = Number.isFinite(parsedIterations)
            ? parsedIterations
            : DEFAULT_AGENT_MAX_ITERATIONS

        return runAgent({
            stagehand: await getStagehand(),
            instruction: values.instruction,
            maxIterations,
        })
    },
    "csv-export": async ({ values }) => exportCsv(values.data, values.columns),
    "draft-email": async ({ values }) => draftEmail({
        instruction: values.instruction,
        context: values.context,
    }),
    "send-email": async ({ values, runId, nodeId }) => {
        return sendEmail({
            to: values.to,
            subject: values.subject,
            body: values.body,
            idempotencyKey: `workflow-email/${runId}/${nodeId}`,
        })
    }
} satisfies Record<ActionNodeType,NodeExecutor>