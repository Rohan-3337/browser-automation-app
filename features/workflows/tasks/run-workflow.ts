import { logger, task } from "@trigger.dev/sdk";
import { getWorkflow } from "../data";
import type { WorkflowGraph } from "@/lib/db/schema";
import toposort from "toposort";
import { Stagehand, browserbase } from "@browserbasehq/stagehand";
import { nodeExecutors } from "../nodes/node-executor";




export const runWorkflowTask = task({
    id:"run-workflow",
    run:async({workflowId,orgId}:{workflowId:string;orgId:string})=>{
        const workflow  = await getWorkflow(orgId,workflowId);
        const graph = workflow.graph as WorkflowGraph | null;
        if(!graph) throw new Error(`Workflow ${workflowId} has no graph.`);
        const {nodes,edges} = graph;
        const byId = new Map(nodes.map((n)=>[n.id,n]));
        const connected = new Set(edges.flatMap((e)=>[e.source,e.target]));
        const order = toposort.array(
            nodes.map((n)=>n.id),
            edges.map((e)=>[e.source,e.target]),
        ).
        filter((id)=>connected.has(id));
        logger.log(`Running workflow ${workflow.name}`,{steps:order.length});
        let stagehand:Stagehand|undefined;
        const getStagehand = async ()=>{
            if(stagehand) return stagehand;
            const browser = await browserbase.launch({
                apiKey: process.env.BROWSERBASE_API_KEY!,
            });
            stagehand = await Stagehand.create({
                browser,
                model: {
                    modelName: "google/gemini-2.5-flash",
                },
                logging: { level: "info", format: "pretty" },

            });

            return stagehand;
        }
        for( const id of order){
            const node=byId.get(id);
            if (!node) continue;
            logger.log(`Running step: ${node.data.title}.`);
            const executor = nodeExecutors[node.data.type];
            if(executor) await executor({values:node.data.values,getStagehand})

        }
        await stagehand?.close()
        return {steps:order.length};
    }
})