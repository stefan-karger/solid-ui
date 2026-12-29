import { createSignal } from "solid-js"

import {
  Gantt,
  GanttContent,
  GanttHeader,
  GanttNext,
  GanttPrevious,
  GanttTitle,
  GanttToday,
  type GanttTask
} from "~/registry/ui/gantt"

const initial: GanttTask[] = [
  {
    id: "offer",
    title: "Get offers",
    start: "2026-12-01",
    end: "2026-12-11",
    baselineStart: "2026-12-01",
    baselineEnd: "2026-12-12",
    progress: 100
  },
  {
    id: "walls",
    title: "Move the walls",
    start: "2026-12-14",
    end: "2027-01-09",
    baselineStart: "2026-12-12",
    baselineEnd: "2026-12-24",
    progress: 55,
    dependencies: ["offer"]
  },
  {
    id: "power",
    title: "Power and network",
    start: "2027-01-09",
    end: "2027-01-23",
    baselineStart: "2027-01-04",
    baselineEnd: "2027-01-16",
    dependencies: ["walls"]
  },
  {
    id: "furniture",
    title: "Set up the furniture",
    start: "2027-01-25",
    end: "2027-01-30",
    baselineStart: "2027-01-25",
    baselineEnd: "2027-01-30",
    dependencies: ["power"]
  },
  {
    id: "open",
    title: "Move in",
    start: "2027-02-01",
    end: "2027-02-01",
    baselineStart: "2027-02-01",
    baselineEnd: "2027-02-01",
    dependencies: ["furniture"]
  }
]

// A task that ends after its plan turns red.
const colorOf = ({ end, baselineEnd }: GanttTask) =>
  end! > baselineEnd! ? "var(--destructive)" : "var(--primary)"

export default function GanttBaseline() {
  const [tasks, setTasks] = createSignal(initial)

  return (
    <Gantt
      tasks={tasks().map((task) => ({ ...task, color: colorOf(task) }))}
      onTasksChange={(next) => setTasks(next)}
      class="w-full"
    >
      <GanttHeader>
        <GanttToday />
        <GanttPrevious />
        <GanttNext />
        <GanttTitle />
      </GanttHeader>
      <GanttContent />
    </Gantt>
  )
}
