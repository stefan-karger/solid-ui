import { createSignal } from "solid-js"

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle
} from "~/registry/ui/item"
import { Sortable, SortableHandle, SortableItem } from "~/registry/ui/sortable"

export default function SortableDemo() {
  const [tasks, setTasks] = createSignal([
    { id: "outline", title: "Write the outline", due: "Monday" },
    { id: "draft", title: "Draft the article", due: "Wednesday" },
    { id: "review", title: "Ask for a review", due: "Friday" }
  ])

  return (
    <Sortable
      aria-label="Tasks"
      value={tasks()}
      onValueChange={(next) => setTasks(next)}
      getKey={(task) => task.id}
      getLabel={(task) => task.title}
      class="w-full max-w-sm"
    >
      {(task) => (
        <SortableItem
          class="bg-background"
          value={task.id}
          render={(part) => <Item {...part} variant="outline" size="sm" />}
        >
          <SortableHandle aria-label={`Move ${task.title}`} />
          <ItemContent>
            <ItemTitle>{task.title}</ItemTitle>
            <ItemDescription>Due {task.due}</ItemDescription>
          </ItemContent>
        </SortableItem>
      )}
    </Sortable>
  )
}
