import { createSignal, For } from "solid-js"

import {
  Kanban,
  KanbanColumn,
  KanbanHandle,
  KanbanItem,
  KanbanList
} from "~/registry/ui/kanban"

type Issue = { id: string; title: string }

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
      <For each={order}>
        {(column) => (
          <KanbanColumn>
            <h3 class="text-sm font-medium">{column}</h3>
            <KanbanList value={column} aria-label={column}>
              {(issue: Issue) => (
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
            </KanbanList>
          </KanbanColumn>
        )}
      </For>
    </Kanban>
  )
}
