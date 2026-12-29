import { Show } from "solid-js"

import { Avatar, AvatarFallback } from "~/registry/ui/avatar"
import {
  Gantt,
  GanttContent,
  GanttHeader,
  GanttNext,
  GanttPrevious,
  GanttScales,
  GanttTitle,
  GanttToday,
  type GanttTask
} from "~/registry/ui/gantt"

type Project = GanttTask & { owner?: string; team?: string }

const projects: Project[] = [
  {
    id: "mobile",
    title: "Mobile app",
    team: "Apps",
    owner: "AK",
    start: "2026-05-01",
    end: "2027-10-01",
    progress: 45
  },
  {
    id: "billing",
    title: "New billing",
    team: "Payments",
    owner: "JM",
    start: "2026-11-15",
    end: "2028-02-01",
    progress: 10,
    color: "var(--chart-2)"
  },
  {
    id: "audit",
    title: "Security audit",
    team: "Platform",
    owner: "LS",
    start: "2028-02-01",
    end: "2028-12-01",
    color: "var(--chart-4)",
    dependencies: ["billing"]
  },
  {
    id: "europe",
    title: "Open in Europe",
    owner: "AK",
    start: "2029-01-15",
    end: "2029-01-15",
    color: "var(--destructive)",
    dependencies: ["audit"]
  }
]

export default function GanttRoadmap() {
  return (
    <Gantt tasks={projects} defaultScale="quarter" class="w-full">
      <GanttHeader>
        <GanttToday />
        <GanttPrevious />
        <GanttNext />
        <GanttTitle />
        <GanttScales scales={["month", "quarter", "year"]} class="ms-auto" />
      </GanttHeader>
      <GanttContent
        bar={(project: Project) => (
          <>
            {project.team}
            <Show when={project.progress}>
              {(progress) => <span class="ms-2 opacity-70">{progress()}%</span>}
            </Show>
          </>
        )}
      >
        {(project: Project) => (
          <>
            <Avatar class="size-5">
              <AvatarFallback class="text-[0.625rem]">
                {project.owner}
              </AvatarFallback>
            </Avatar>
            <span class="truncate">{project.title}</span>
          </>
        )}
      </GanttContent>
    </Gantt>
  )
}
