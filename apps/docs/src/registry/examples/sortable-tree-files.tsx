// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { createSignal, Show } from "solid-js"

import {
  SortableTree,
  SortableTreeHandle,
  SortableTreeItem
} from "~/registry/ui/sortable-tree"
import { TreeItemIndicator } from "~/registry/ui/tree"

type Node = { value: string; label: string; children?: Node[] }

const Folder = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="group-data-expanded/tree-label:hidden"
  >
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  </svg>
)

const FolderOpen = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="hidden group-data-expanded/tree-label:block"
  >
    <path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" />
  </svg>
)

const File = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
    <path d="M14 2v5a1 1 0 0 0 1 1h5" />
  </svg>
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
          <Show when={file.children} fallback={<File />}>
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
