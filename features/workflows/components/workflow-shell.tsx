import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { Canvas } from "./canvas"
import { RightSidebar } from "./right-sidebar"
import { WorkflowRunsProvider } from "./workflow-runs-provider"
import { ConsolePanel } from "./console-panel"

interface WorkflowShellProps {
  workflowId: string
  publicAccessToken: string
}

export function WorkflowShell({ workflowId, publicAccessToken }: WorkflowShellProps) {
  return (
    <ResizablePanelGroup orientation="horizontal" className="size-full">
      <ResizablePanel minSize="30rem">
        <WorkflowRunsProvider workflowId={workflowId} publicAccessToken={publicAccessToken}>
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel minSize="18rem">
              <Canvas />
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize="8rem" minSize="6rem">
              <ConsolePanel />
            </ResizablePanel>
          </ResizablePanelGroup>
        </WorkflowRunsProvider>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="16rem" minSize="14rem" maxSize="36rem">
        <RightSidebar workflowId={workflowId} />
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}