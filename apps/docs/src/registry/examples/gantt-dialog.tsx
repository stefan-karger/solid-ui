import { createSignal } from "solid-js"

import { Button } from "~/registry/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "~/registry/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "~/registry/ui/field"
import { Gantt, GanttContent, type GanttTask } from "~/registry/ui/gantt"
import { Input } from "~/registry/ui/input"

export default function GanttDialog() {
  const [tasks, setTasks] = createSignal<GanttTask[]>([
    {
      id: "copy",
      title: "Write the copy",
      start: "2026-12-28",
      end: "2027-01-02",
      progress: 50
    },
    {
      id: "translate",
      title: "Translate",
      start: "2027-01-04",
      end: "2027-01-09",
      dependencies: ["copy"]
    },
    { id: "print", title: "Print" }
  ])
  const [draft, setDraft] = createSignal<GanttTask>()
  const [isOpen, setIsOpen] = createSignal(false)

  const edit = (task: GanttTask) => {
    setDraft(task)
    setIsOpen(true)
  }
  const change = (part: Partial<GanttTask>) =>
    setDraft((task) => task && { ...task, ...part })
  const save = (event: SubmitEvent) => {
    event.preventDefault()
    const next = draft()!
    if (next.end! < next.start!) return
    setTasks((all) => all.map((task) => (task.id === next.id ? next : task)))
    setIsOpen(false)
  }

  return (
    <>
      <Gantt
        tasks={tasks()}
        onTasksChange={(next) => setTasks(next)}
        onTaskClick={edit}
        defaultScale="day"
        class="w-full"
      >
        <GanttContent />
      </Gantt>
      <Dialog open={isOpen()} onOpenChange={(open) => setIsOpen(open)}>
        <DialogContent>
          <form class="contents" onSubmit={save}>
            <DialogHeader>
              <DialogTitle>{draft()?.title}</DialogTitle>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <FieldLabel for="task-start">Starts</FieldLabel>
                <Input
                  id="task-start"
                  type="date"
                  required
                  value={draft()?.start ?? ""}
                  onValueChange={(start) => change({ start })}
                />
              </Field>
              <Field>
                <FieldLabel for="task-end">Ends before</FieldLabel>
                <Input
                  id="task-end"
                  type="date"
                  required
                  value={draft()?.end ?? ""}
                  onValueChange={(end) => change({ end })}
                />
              </Field>
              <Field>
                <FieldLabel for="task-progress">Done in %</FieldLabel>
                <Input
                  id="task-progress"
                  type="number"
                  min={0}
                  max={100}
                  value={String(draft()?.progress ?? 0)}
                  onValueChange={(value) => change({ progress: Number(value) })}
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
