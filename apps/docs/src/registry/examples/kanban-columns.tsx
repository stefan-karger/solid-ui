import { createSignal } from "solid-js"

import {
  Kanban,
  KanbanColumn,
  KanbanHandle,
  KanbanItem,
  KanbanList
} from "~/registry/ui/kanban"
import { Sortable, SortableHandle, SortableItem } from "~/registry/ui/sortable"

type Stage = "Leads" | "Offer sent" | "Won"

export default function KanbanColumns() {
  // The columns show in the order of the keys.
  const [board, setBoard] = createSignal<Record<Stage, string[]>>({
    Leads: ["Harbor Hotel", "City Library"],
    "Offer sent": ["Green Grocer"],
    Won: ["Studio North"]
  })
  const move = (stages: Stage[]) =>
    setBoard(
      (current) =>
        Object.fromEntries(
          stages.map((stage) => [stage, current[stage]])
        ) as Record<Stage, string[]>
    )

  return (
    <Kanban
      value={board()}
      onValueChange={(next) => setBoard(next)}
      class="w-full max-w-2xl"
    >
      <Sortable
        aria-label="Stages"
        orientation="horizontal"
        value={Object.keys(board()) as Stage[]}
        onValueChange={move}
        getLabel={(stage) => stage}
        class="w-full flex-nowrap items-stretch"
      >
        {(stage) => (
          <SortableItem value={stage} class="min-w-40 flex-1 items-stretch">
            <KanbanColumn>
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-sm font-medium">{stage}</h3>
                <SortableHandle aria-label={`Move ${stage}`} />
              </div>
              <KanbanList value={stage} aria-label={stage}>
                {(deal: string) => (
                  <KanbanItem value={deal} class="p-0">
                    <KanbanHandle class="w-full p-2.5 text-start">
                      {deal}
                    </KanbanHandle>
                  </KanbanItem>
                )}
              </KanbanList>
            </KanbanColumn>
          </SortableItem>
        )}
      </Sortable>
    </Kanban>
  )
}
