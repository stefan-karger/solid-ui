import { weekday } from "@ui-sdk/core/date"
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

const holidays = ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]
const isOffDay = (day: string) =>
  [0, 6].includes(weekday(day)) || holidays.includes(day)

const initial: GanttTask[] = [
  {
    id: "count",
    title: "Count the stock",
    start: "2026-12-28",
    end: "2026-12-31"
  },
  {
    id: "order",
    title: "Order what is missing",
    start: "2027-01-04",
    end: "2027-01-09",
    color: "var(--chart-2)",
    dependencies: ["count"]
  },
  {
    id: "sale",
    title: "Winter sale",
    start: "2027-01-11",
    end: "2027-01-23",
    color: "var(--chart-4)",
    dependencies: ["order"]
  }
]

export default function GanttWorkdays() {
  const [tasks, setTasks] = createSignal(initial)

  return (
    <Gantt
      tasks={tasks()}
      onTasksChange={(next) => setTasks(next)}
      canChange={({ task }) => !isOffDay(task.start!)}
      isOffDay={isOffDay}
      weekNumbers
      weekStartsOn={1}
      defaultScale="day"
      class="w-full"
    >
      <GanttHeader>
        <GanttToday />
        <GanttPrevious />
        <GanttNext />
        <GanttTitle />
        <GanttScales scales={["day", "week"]} class="ms-auto" />
      </GanttHeader>
      <GanttContent />
    </Gantt>
  )
}
