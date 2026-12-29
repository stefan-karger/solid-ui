import { createSignal, For, onCleanup } from "solid-js"

import { Checkbox } from "~/registry/ui/checkbox"
import { Field, FieldLabel } from "~/registry/ui/field"
import {
  Kanban,
  KanbanColumn,
  KanbanHandle,
  KanbanItem,
  KanbanList
} from "~/registry/ui/kanban"
import { createToaster, Toaster } from "~/registry/ui/toast"

const titles = { todo: "To do", done: "Done" }
const order = ["todo", "done"] as const
const tasks = {
  todo: ["Write release notes", "Update pricing page"],
  done: ["Plan the launch"]
}

// Stands in for a request to your server.
const save = (board: typeof tasks, fails: boolean) =>
  new Promise<typeof tasks>((resolve, reject) =>
    setTimeout(
      () => (fails ? reject(new Error("Offline")) : resolve(board)),
      800
    )
  )

export default function KanbanSave() {
  const toast = createToaster()
  const [board, setBoard] = createSignal(tasks)
  const [fails, setFails] = createSignal(false)
  onCleanup(() => toast.dismiss())

  let saved = tasks
  const move = (next: typeof tasks) => {
    setBoard(next)
    const request = save(next, fails())
    request.then(
      () => (saved = next),
      // A later move is still being saved, so its own answer decides.
      () => setBoard((current) => (current === next ? saved : current))
    )
    toast.promise(request, {
      loading: "Saving…",
      success: "Board saved",
      error: "Couldn't save. The card went back."
    })
  }

  return (
    <div class="flex w-full max-w-lg flex-col gap-4">
      <Kanban
        value={board()}
        onValueChange={move}
        getColumnLabel={(column) => titles[column]}
      >
        <For each={order}>
          {(column) => (
            <KanbanColumn>
              <h3 class="text-sm font-medium">{titles[column]}</h3>
              <KanbanList value={column} aria-label={titles[column]}>
                {(task: string) => (
                  <KanbanItem value={task} class="p-0">
                    <KanbanHandle class="w-full p-2.5 text-start">
                      {task}
                    </KanbanHandle>
                  </KanbanItem>
                )}
              </KanbanList>
            </KanbanColumn>
          )}
        </For>
      </Kanban>
      <Field orientation="horizontal" class="w-auto">
        <Checkbox
          id="kanban-save-fails"
          checked={fails()}
          onCheckedChange={(checked) => setFails(checked === true)}
        />
        <FieldLabel for="kanban-save-fails">Let saving fail</FieldLabel>
      </Field>
      <Toaster toaster={toast} />
    </div>
  )
}
