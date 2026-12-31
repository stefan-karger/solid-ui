import { createSignal } from "solid-js"

import { Sortable, SortableHandle, SortableItem } from "~/registry/ui/sortable"

export default function SortableGrid() {
  const [cities, setCities] = createSignal([
    "Lisbon",
    "Oslo",
    "Kyoto",
    "Lima",
    "Cairo",
    "Quito"
  ])

  return (
    <Sortable
      aria-label="Cities"
      orientation="grid"
      value={cities()}
      onValueChange={(next) => setCities(next)}
      class="grid w-full max-w-sm grid-cols-3"
    >
      {(city) => (
        <SortableItem value={city}>
          <SortableHandle class="flex aspect-square w-full items-center justify-center border bg-card text-sm font-medium">
            {city}
          </SortableHandle>
        </SortableItem>
      )}
    </Sortable>
  )
}
