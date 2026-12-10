import { createSignal, For, Show } from "solid-js"

import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel
} from "~/registry/ui/tree"

type Node = { value: string; label: string; branch?: boolean }

const tables: Node[] = [
  { value: "users", label: "users", branch: true },
  { value: "orders", label: "orders", branch: true },
  { value: "invoices", label: "invoices", branch: true }
]

async function fetchColumns(table: string) {
  await new Promise((resolve) => setTimeout(resolve, 800))
  return ["id", "name", "created_at"].map((column) => ({
    value: `${table}.${column}`,
    label: column
  }))
}

function Items(props: { items: Node[]; loaded: Record<string, Node[]> }) {
  return (
    <For each={props.items}>
      {(item) => (
        <TreeItem value={item.value} branch={item.branch ?? false}>
          <TreeItemLabel>
            <TreeItemIndicator />
            <span class="truncate">{item.label}</span>
          </TreeItemLabel>
          <Show when={props.loaded[item.value]}>
            <TreeGroup>
              <Items
                items={props.loaded[item.value] ?? []}
                loaded={props.loaded}
              />
            </TreeGroup>
          </Show>
        </TreeItem>
      )}
    </For>
  )
}

export default function TreeLazy() {
  const [loaded, setLoaded] = createSignal<Record<string, Node[]>>({})
  return (
    <Tree
      aria-label="Tables"
      loadChildren={(value) =>
        fetchColumns(value).then((columns) =>
          setLoaded((loaded) => ({ ...loaded, [value]: columns }))
        )
      }
      class="w-full max-w-64"
    >
      <Items items={tables} loaded={loaded()} />
    </Tree>
  )
}
