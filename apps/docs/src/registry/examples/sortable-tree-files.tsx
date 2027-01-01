import { createSignal, Show } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import {
  SortableTree,
  SortableTreeHandle,
  SortableTreeItem
} from "~/registry/ui/sortable-tree"
import { TreeItemIndicator } from "~/registry/ui/tree"

type Node = { value: string; label: string; children?: Node[] }

const Folder = () => (
  <IconPlaceholder
    lucide="FolderIcon"
    solar="FolderIcon"
    class="group-data-expanded/tree-label:hidden"
  />
)

const FolderOpen = () => (
  <IconPlaceholder
    lucide="FolderOpenIcon"
    solar="FolderOpenIcon"
    class="hidden group-data-expanded/tree-label:block"
  />
)

export default function SortableTreeFiles() {
  const [files, setFiles] = createSignal<Node[]>([
    {
      value: "photos",
      label: "Photos",
      children: [
        { value: "coast", label: "coast.jpg" },
        { value: "harbor", label: "harbor.jpg" }
      ]
    },
    { value: "archive", label: "Archive", children: [] },
    { value: "notes", label: "notes.md" },
    { value: "budget", label: "budget.csv" }
  ])

  return (
    <SortableTree
      aria-label="Files"
      items={files()}
      onItemsChange={(next) => setFiles(next)}
      accepts={(_, folder) => folder === null || folder.children !== undefined}
      defaultExpanded={["photos"]}
      class="w-full max-w-72"
    >
      {(file) => (
        <SortableTreeItem value={file.value}>
          <TreeItemIndicator />
          <Show
            when={file.children}
            fallback={<IconPlaceholder lucide="FileIcon" solar="FileIcon" />}
          >
            <Folder />
            <FolderOpen />
          </Show>
          <span class="truncate">{file.label}</span>
          <SortableTreeHandle />
        </SortableTreeItem>
      )}
    </SortableTree>
  )
}
