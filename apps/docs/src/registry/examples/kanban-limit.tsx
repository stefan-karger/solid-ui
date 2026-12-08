import { createSignal, For } from "solid-js"

import {
  Kanban,
  KanbanColumn,
  KanbanHandle,
  KanbanItem,
  KanbanList
} from "~/registry/ui/kanban"

const order = ["Waiting", "At the desk"] as const

export default function KanbanLimit() {
  const [board, setBoard] = createSignal({
    Waiting: ["Ada", "Grace", "Alan"],
    "At the desk": ["Linus"]
  })

  return (
    <Kanban
      value={board()}
      onValueChange={(next) => setBoard(next)}
      accepts={(person, column) =>
        column !== "At the desk" ||
        board()[column].filter((other) => other !== person).length < 2
      }
      class="w-full max-w-lg"
    >
      {(columns) => (
        <For each={order}>
          {(column) => (
            <KanbanColumn>
              <h3 class="text-sm font-medium">{column}</h3>
              <KanbanList value={column} aria-label={column}>
                <For each={columns()[column]}>
                  {(person) => (
                    <KanbanItem value={person} class="p-0">
                      <KanbanHandle class="w-full p-2.5 text-start">
                        {person}
                      </KanbanHandle>
                    </KanbanItem>
                  )}
                </For>
              </KanbanList>
            </KanbanColumn>
          )}
        </For>
      )}
    </Kanban>
  )
}
