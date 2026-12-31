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
    id: "mia",
    title: "Mia",
    inline: true,
    children: [
      {
        id: "brand",
        title: "New brand",
        start: "2026-12-21",
        end: "2027-01-02"
      },
      {
        id: "leave",
        title: "Vacation",
        start: "2027-01-04",
        end: "2027-01-12",
        color: "var(--muted-foreground)",
        disabled: true
      }
    ]
  },
  {
    id: "leo",
    title: "Leo",
    inline: true,
    children: [
      {
        id: "shop",
        title: "Online shop",
        start: "2026-12-17",
        end: "2027-01-09",
        color: "var(--chart-2)"
      },
      {
        id: "support",
        title: "Support",
        start: "2026-12-28",
        end: "2027-01-05",
        color: "var(--chart-4)"
      }
    ]
  },
  { id: "ada", title: "Ada", inline: true, children: [] }
]

export default function GanttTeam() {
  const [people, setPeople] = createSignal(initial)

  return (
    <Gantt
      tasks={people()}
      onTasksChange={(next) => setPeople(next)}
      onCreate={(dates, person) =>
        setPeople((all) =>
          all.map((other) => {
            if (other.id !== person.id) return other
            const work = {
              id: crypto.randomUUID(),
              title: "New work",
              ...dates
            }
            return { ...other, children: [...other.children!, work] }
          })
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
      <GanttContent class="[--gantt-names:7rem]" />
    </Gantt>
  )
}
