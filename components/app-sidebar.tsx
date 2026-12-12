import { OrganizationSwitcher, UserButton } from "@clerk/nextjs"
import { auth } from "@clerk/nextjs/server"
import { LogOut, Settings, User } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenuButton,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { WorkflowNav } from "@/features/workflows/components/workflow-nav"
import { listWorkflows } from "@/features/workflows/data"
import { createWorkflowAction } from "@/features/workflows/actions"

export async function AppSidebar() {
  const { orgId } = await auth()
  const workflows = orgId ? await listWorkflows(orgId) : []

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center justify-between gap-2">
        <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
          <OrganizationSwitcher
            hidePersonal={false}
            appearance={{
              elements: {
                rootBox: "min-w-0 flex-1",
                trigger: "min-w-0 w-full",
                organizationSwitcherTrigger:
                  "min-w-0 w-full justify-start gap-2 rounded-lg p-1.5 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                organizationSwitcherTriggerIcon:
                  "size-5 shrink-0 rounded-md text-sidebar-foreground",
                organizationSwitcherTriggerText:
                  "truncate text-sm font-medium text-sidebar-foreground",
                organizationSwitcherPopoverContent: "w-72",
              },
            }}
            afterCreateOrganizationUrl="/"
            afterSelectOrganizationUrl="/"
            afterLeaveOrganizationUrl="/"
            afterSelectPersonalUrl="/"
          />
        </div>
        <SidebarTrigger className="shrink-0" />
      </SidebarHeader>

      <SidebarContent>
        <WorkflowNav workflows={workflows} onCreateWorkflow={createWorkflowAction} />
      </SidebarContent>

      <SidebarFooter>
        <div className="group-data-[collapsible=icon]:hidden">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "size-8",
                userButtonPopoverCard: "w-64",
              },
            }}
          />
        </div>
        <div className="hidden flex-col gap-1 group-data-[collapsible=icon]:flex">
          <SidebarMenuButton size="default" tooltip="User Profile">
            <User className="h-4 w-4" />
          </SidebarMenuButton>
          <SidebarMenuButton size="default" tooltip="Settings">
            <Settings className="h-4 w-4" />
          </SidebarMenuButton>
          <SidebarMenuButton size="default" tooltip="Sign out">
            <LogOut className="h-4 w-4" />
          </SidebarMenuButton>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
