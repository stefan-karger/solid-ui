import { addDays, daysBetween } from "@ui-sdk/core/date"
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
    id: "menu",
    title: "Plan the menu",
    start: "2026-12-28",
    end: "2027-01-02"
  },
  {
    id: "kitchen",
    title: "Set up the kitchen",
    start: "2027-01-02",
    end: "2027-01-14",
    color: "var(--chart-2)",
    dependencies: ["menu"]
  },
  {
    id: "team",
    title: "Train the team",
    start: "2027-01-05",
    end: "2027-01-12",
    color: "var(--chart-4)",
    dependencies: ["menu"]
  },
  {
    id: "opening",
    title: "Opening",
    start: "2027-01-18",
    end: "2027-01-18",
    color: "var(--destructive)",
    dependencies: ["kitchen", "team"]
  }
]

// Moves the tasks that wait for one behind it, and then those that wait for them.
const moveWaiting = (tasks: GanttTask[], id: string): GanttTask[] => {
  const { end } = tasks.find((task) => task.id === id)!
  return tasks
    .filter((task) => task.dependencies?.includes(id))
    .reduce((all, waiting) => {
      // An earlier one can have moved it already.
      const late = all.find((task) => task.id === waiting.id)!
      const by = daysBetween(late.start!, end!)
      if (by <= 0) return all
      const moved = {
        ...late,
        start: addDays(late.start!, by),
        end: addDays(late.end!, by)
      }
      const next = all.map((task) => (task.id === late.id ? moved : task))
      return moveWaiting(next, late.id)
    }, tasks)
}

export default function GanttDependencies() {
  const [tasks, setTasks] = createSignal(initial)

  return (
    <Gantt
      tasks={tasks()}
      onTasksChange={(next, { task }) => setTasks(moveWaiting(next, task.id))}
      canChange={({ task }) =>
        tasks().every(
          ({ id, end }) =>
            !task.dependencies?.includes(id) || task.start! >= end!
        )
      }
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
