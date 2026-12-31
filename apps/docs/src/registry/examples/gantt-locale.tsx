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

export default function GanttLocale() {
  const [tasks, setTasks] = createSignal<GanttTask[]>([
    {
      id: "angebot",
      title: "Angebote einholen",
      start: "2026-12-14",
      end: "2026-12-24",
      progress: 100
    },
    {
      id: "umbau",
      title: "Umbau",
      start: "2026-12-28",
      end: "2027-01-23",
      progress: 10,
      color: "var(--chart-2)",
      dependencies: ["angebot"]
    },
    { id: "umzug", title: "Umzug" }
  ])

  return (
    <Gantt
      tasks={tasks()}
      onTasksChange={(next) => setTasks(next)}
      locale="de-DE"
      weekNumbers
      labels={{
        today: "Heute",
        previous: "Zurück",
        next: "Weiter",
        scale: "Maßstab",
        day: "Tag",
        week: "Woche",
        month: "Monat",
        plan: "Plan",
        task: "Aufgabe",
        timeline: "Zeitachse",
        done: "erledigt",
        refused: "Hier nicht möglich",
        edit: "Eingabe öffnet den Balken, um seine Daten zu ändern.",
        schedule: "Eingabe legt Daten fest.",
        resizeNames: "Breite der Namen",
        instructions:
          "Pfeiltasten links und rechts verschieben, mit Umschalt ändern sie das Ende. Escape führt zurück zum Plan."
      }}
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
