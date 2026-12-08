import { createSignal, For } from "solid-js"

import { Badge } from "~/registry/ui/badge"
import {
  Kanban,
  KanbanColumn,
  KanbanHandle,
  KanbanItem,
  KanbanList
} from "~/registry/ui/kanban"

const order = ["Backlog", "In review"] as const

export default function KanbanHandleExample() {
  const [board, setBoard] = createSignal({
    Backlog: [
      { id: "UI-12", title: "Dark mode for emails" },
      { id: "UI-15", title: "Shorter onboarding" }
    ],
    "In review": [{ id: "UI-9", title: "Keyboard shortcuts" }]
  })

  return (
    <Kanban
      value={board()}
      onValueChange={(next) => setBoard(next)}
      getKey={(issue) => issue.id}
      getLabel={(issue) => issue.title}
      class="w-full max-w-lg"
    >
      {(columns) => (
        <For each={order}>
          {(column) => (
            <KanbanColumn>
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-medium">{column}</h3>
                <Badge variant="secondary">{columns()[column].length}</Badge>
              </div>
              <KanbanList value={column} aria-label={column}>
                <For each={columns()[column]}>
                  {(issue) => (
                    <KanbanItem value={issue.id} class="gap-2">
                      <KanbanHandle aria-label={`Move ${issue.title}`} />
                      <a
                        href={`#${issue.id}`}
                        class="underline-offset-4 hover:underline"
                      >
                        {issue.title}
                      </a>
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
