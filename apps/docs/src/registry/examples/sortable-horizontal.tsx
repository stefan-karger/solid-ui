import { createSignal } from "solid-js"

import { badgeVariants } from "~/registry/ui/badge"
import { Sortable, SortableHandle, SortableItem } from "~/registry/ui/sortable"

export default function SortableHorizontal() {
  const [fields, setFields] = createSignal(["Name", "Email", "Role", "Team"])

  return (
    <Sortable
      aria-label="Columns"
      orientation="horizontal"
      value={fields()}
      onValueChange={(next) => setFields(next)}
    >
      {(field) => (
        <SortableItem class="bg-background" value={field}>
          <SortableHandle class={badgeVariants({ variant: "secondary" })}>
            {field}
          </SortableHandle>
        </SortableItem>
      )}
    </Sortable>
  )
}
