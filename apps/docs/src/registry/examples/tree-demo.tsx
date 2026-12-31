import { For, Show } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel
} from "~/registry/ui/tree"

type Node = { value: string; label: string; children?: Node[] }

const files: Node[] = [
  {
    value: "app",
    label: "app",
    children: [
      { value: "app/layout.tsx", label: "layout.tsx" },
      { value: "app/page.tsx", label: "page.tsx" },
      {
        value: "app/settings",
        label: "settings",
        children: [{ value: "app/settings/page.tsx", label: "page.tsx" }]
      }
    ]
  },
  {
    value: "components",
    label: "components",
    children: [
      { value: "components/button.tsx", label: "button.tsx" },
      { value: "components/card.tsx", label: "card.tsx" }
    ]
  },
  { value: "package.json", label: "package.json" },
  { value: "README.md", label: "README.md" }
]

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

function Items(props: { items: Node[] }) {
  return (
    <For each={props.items}>
      {(item) => (
        <TreeItem value={item.value} branch={item.children !== undefined}>
          <TreeItemLabel>
            <TreeItemIndicator />
            <Show
              when={item.children}
              fallback={<IconPlaceholder lucide="FileIcon" solar="FileIcon" />}
            >
              <Folder />
              <FolderOpen />
            </Show>
            <span class="truncate">{item.label}</span>
          </TreeItemLabel>
          <Show when={item.children}>
            <TreeGroup>
              <Items items={item.children ?? []} />
            </TreeGroup>
          </Show>
        </TreeItem>
      )}
    </For>
  )
}

export default function TreeDemo() {
  return (
    <Tree
      aria-label="Files"
      items={files}
      defaultExpanded={["app"]}
      defaultValue="app/page.tsx"
      class="w-full max-w-64"
    >
      <Items items={files} />
    </Tree>
  )
}
