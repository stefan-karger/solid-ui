import { createSignal } from "solid-js"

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

const initial: GanttTask[] = [
  {
    id: "design",
    title: "Design",
    children: [
      {
        id: "research",
        title: "Research",
        start: "2026-12-01",
        end: "2026-12-10",
        progress: 100
      },
      {
        id: "wireframes",
        title: "Wireframes",
        start: "2026-12-10",
        end: "2026-12-19",
        progress: 60,
        dependencies: ["research"]
      }
    ]
  },
  {
    id: "build",
    title: "Build",
    color: "var(--chart-2)",
    children: [
      {
        id: "api",
        title: "API",
        start: "2026-12-14",
        end: "2027-01-09",
        progress: 45,
        color: "var(--chart-2)"
      },
      {
        id: "app",
        title: "App",
        start: "2026-12-21",
        end: "2027-01-23",
        progress: 10,
        color: "var(--chart-2)",
        dependencies: ["wireframes"]
      }
    ]
  },
  {
    id: "test",
    title: "Test with customers",
    start: "2027-01-25",
    end: "2027-02-06",
    color: "var(--chart-4)",
    dependencies: ["api", "app"]
  },
  {
    id: "launch",
    title: "Launch",
    start: "2027-02-09",
    end: "2027-02-09",
    color: "var(--destructive)",
    dependencies: ["test"]
  }
]

export default function GanttDemo() {
  const [tasks, setTasks] = createSignal(initial)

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
      <GanttContent />
    </Gantt>
  )
}
