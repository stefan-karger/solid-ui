import { Avatar, AvatarFallback } from "~/registry/ui/avatar"
import {
  Gantt,
  GanttContent,
  GanttHeader,
  GanttScales,
  GanttToday,
  type GanttTask
} from "~/registry/ui/gantt"

type Project = GanttTask & { owner?: string }

const projects: Project[] = [
  {
    id: "mobile",
    title: "Mobile app",
    owner: "AK",
    start: "2026-09-01",
    end: "2027-02-01",
    progress: 70
  },
  {
    id: "billing",
    title: "New billing",
    owner: "JM",
    start: "2026-11-15",
    end: "2027-04-01",
    progress: 25,
    color: "var(--chart-2)"
  },
  {
    id: "audit",
    title: "Security audit",
    owner: "LS",
    start: "2027-04-01",
    end: "2027-05-15",
    color: "var(--chart-4)",
    dependencies: ["billing"]
  },
  {
    id: "europe",
    title: "Open in Europe",
    owner: "AK",
    start: "2027-06-01",
    end: "2027-06-01",
    color: "var(--destructive)",
    dependencies: ["audit"]
  }
]

export default function GanttRoadmap() {
  return (
    <Gantt tasks={projects} defaultScale="month" class="w-full">
      <GanttHeader>
        <GanttToday />
        <GanttScales scales={["week", "month"]} class="ms-auto" />
      </GanttHeader>
      <GanttContent>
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
