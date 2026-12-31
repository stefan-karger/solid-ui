import type { JSX } from "@solidjs/web"

import { cn } from "~/lib/utils"
import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import { Card } from "~/registry/ui/card"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider
} from "~/registry/ui/sidebar"

function SidebarSection(props: {
  label: string
  children: JSX.Element
  class?: string
}) {
  return (
    <Card class={cn("w-full overflow-hidden rounded-3xl py-0", props.class)}>
      <SidebarProvider class="min-h-0">
        <Sidebar collapsible="none" class="w-full bg-transparent">
          <SidebarContent class="gap-0 overflow-hidden">
            <SidebarGroup>
              <SidebarGroupLabel>{props.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu class="gap-1">{props.children}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </Card>
  )
}

export function SidebarNav() {
  return (
    <div class="grid w-full grid-cols-2 gap-4 xl:gap-6">
      <SidebarSection label="Overview" class="xl:col-start-1 xl:row-start-2">
        <SidebarMenuItem>
          <SidebarMenuButton isActive>
            <IconPlaceholder lucide="ChartColumnIcon" solar="ChartSquareIcon" />
            Analytics
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder
              lucide="ArrowLeftRightIcon"
              solar="SortHorizontalIcon"
            />
            Transactions
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="TrendingUpIcon" solar="CourseUpIcon" />
            Investments
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="LandmarkIcon" solar="BankIcon" />
            Accounts
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="ChartPieIcon" solar="PieChartIcon" />
            Spending
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarSection>

      <SidebarSection label="Planning" class="xl:col-start-1 xl:row-start-1">
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="FileTextIcon" solar="FileTextIcon" />
            Documents
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="WalletIcon" solar="WalletIcon" />
            Budget
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder
              lucide="ChartNoAxesColumnIcon"
              solar="Chart2Icon"
            />
            Reports
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="TargetIcon" solar="TargetIcon" />
            Goals
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder
              lucide="CalendarIcon"
              solar="CalendarMinimalisticIcon"
            />
            Calendar
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarSection>

      <SidebarSection
        label="Support"
        class="flex xl:col-start-2 xl:row-start-1"
      >
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder
              lucide="CircleQuestionMarkIcon"
              solar="QuestionCircleIcon"
            />
            Help Center
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder
              lucide="BookOpenIcon"
              solar="NotebookMinimalisticIcon"
            />
            Docs
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder
              lucide="MessageSquareIcon"
              solar="ChatSquareIcon"
            />
            Contact Us
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="ActivityIcon" solar="PulseIcon" />
            Status
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="GlobeIcon" solar="GlobalIcon" />
            Community
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarSection>

      <SidebarSection
        label="Account"
        class="flex xl:col-start-2 xl:row-start-2"
      >
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="UserIcon" solar="UserIcon" />
            Profile
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton isActive>
            <IconPlaceholder lucide="CreditCardIcon" solar="CardIcon" />
            Billing
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="BellIcon" solar="BellIcon" />
            Notifications
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder
              lucide="ShieldIcon"
              solar="ShieldMinimalisticIcon"
            />
            Security
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <IconPlaceholder lucide="PaletteIcon" solar="Palette2Icon" />
            Appearance
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarSection>
    </div>
  )
}
