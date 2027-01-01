import { createSignal, For } from "solid-js"

import {
  Kanban,
  KanbanColumn,
  KanbanHandle,
  KanbanItem,
  KanbanList
} from "~/registry/ui/kanban"

const titles = { todo: "To do", doing: "Doing", done: "Done" }
const order = ["todo", "doing", "done"] as const

export default function KanbanDemo() {
  const [board, setBoard] = createSignal({
    todo: ["Write release notes", "Update pricing page"],
    doing: ["Fix login on Safari"],
    done: ["Plan the launch"]
  })

  return (
    <Kanban
      value={board()}
      onValueChange={(next) => setBoard(next)}
      getColumnLabel={(column) => titles[column]}
      class="w-full max-w-2xl"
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
  )
}
