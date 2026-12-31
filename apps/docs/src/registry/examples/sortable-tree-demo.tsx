import { createSignal } from "solid-js"

import {
  SortableTree,
  SortableTreeHandle,
  SortableTreeItem
} from "~/registry/ui/sortable-tree"
import { TreeItemIndicator } from "~/registry/ui/tree"

type Page = { value: string; label: string; children?: Page[] }

export default function SortableTreeDemo() {
  const [pages, setPages] = createSignal<Page[]>([
    { value: "home", label: "Home" },
    {
      value: "docs",
      label: "Docs",
      children: [
        { value: "start", label: "Getting started" },
        {
          value: "guides",
          label: "Guides",
          children: [
            { value: "forms", label: "Forms" },
            { value: "themes", label: "Themes" }
          ]
        }
      ]
    },
    {
      value: "blog",
      label: "Blog",
      children: [{ value: "launch", label: "Launch" }]
    },
    { value: "about", label: "About" }
  ])

  return (
    <SortableTree
      aria-label="Pages"
      items={pages()}
      onItemsChange={(next) => setPages(next)}
      defaultExpanded={["docs", "guides"]}
      class="w-full max-w-72"
    >
      {(page) => (
        <SortableTreeItem value={page.value}>
          <TreeItemIndicator />
          <span class="truncate">{page.label}</span>
          <SortableTreeHandle />
        </SortableTreeItem>
      )}
    </SortableTree>
  )
}
