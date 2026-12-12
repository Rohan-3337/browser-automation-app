import { WorkflowGraph } from "@/lib/db/schema";
import toposort from "toposort"

export function ValidateGraph({nodes,edges}:WorkflowGraph){
    const problem:string[] = [];
    const triggers = nodes.filter((n)=>n.data.kind ==="trigger").length;
    if(triggers !==1){
        problem.push(`A workflow need Exactly one Start Trigger (found ${triggers})`);

    }
    if(edges.length ===0){
        problem.push("Connect your nodes before running");

    }else{
        try {
        toposort(edges.map((e)=>[e.source,e.target]));
            
        } catch (error) {
            problem.push("Workflow has a Cycle - Removed the loop before running.")
        }
    }
    return problem;
}