import { createSignal } from "solid-js"

import { Badge } from "~/registry/ui/badge"
import { Checkbox } from "~/registry/ui/checkbox"
import {
  Gantt,
  GanttContent,
  GanttHeader,
  GanttNext,
  GanttPrevious,
  GanttScales,
  GanttTitle,
  GanttToday,
  type GanttColumn,
  type GanttTask
} from "~/registry/ui/gantt"

type Task = GanttTask & { owner: string }

const columns: GanttColumn<Task>[] = [
  { id: "owner", header: "Owner", width: "4.5rem", cell: (task) => task.owner },
  {
    id: "status",
    header: "Status",
    cell: (task) =>
      task.progress === 100 ? (
        <Badge variant="secondary">Done</Badge>
      ) : task.start ? (
        <Badge variant="outline">Planned</Badge>
      ) : (
        <span class="text-muted-foreground">No dates</span>
      )
  }
]

const initial: Task[] = [
  {
    id: "photos",
    title: "Take the photos",
    owner: "Mia",
    start: "2026-12-21",
    end: "2026-12-24",
    progress: 100
  },
  {
    id: "shop",
    title: "Build the shop",
    owner: "Leo",
    start: "2026-12-28",
    end: "2027-01-07",
    color: "var(--chart-2)"
  },
  { id: "texts", title: "Write the texts", owner: "Mia" },
  { id: "ads", title: "Book the ads", owner: "Ada" }
]

export default function GanttColumns() {
  const [tasks, setTasks] = createSignal(initial)
  const finish = (id: string, isDone: boolean) =>
    setTasks((all) =>
      all.map((task) =>
        task.id === id ? { ...task, progress: isDone ? 100 : 0 } : task
      )
    )

  return (
    <Gantt
      tasks={tasks()}
      onTasksChange={(next) => setTasks(next)}
      class="w-full"
    >
      <GanttHeader>
        <GanttToday />
        <GanttPrevious />
        <GanttNext />
        <GanttTitle />
        <GanttScales class="ms-auto" />
      </GanttHeader>
      <GanttContent columns={columns}>
        {(task: Task) => (
          <>
            <Checkbox
              aria-label={`${task.title} is done`}
              checked={task.progress === 100}
              onCheckedChange={(checked) => finish(task.id, checked === true)}
            />
            <span class="ms-1 truncate">{task.title}</span>
          </>
        )}
      </GanttContent>
    </Gantt>
  )
}
