import { For, Show } from "solid-js"

import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel
} from "~/registry/ui/tree"

type Node = { value: string; label: string; children?: Node[] }

const folders: Node[] = [
  {
    value: "inbox",
    label: "Inbox",
    children: [
      { value: "updates", label: "Updates" },
      { value: "forums", label: "Forums" },
      { value: "promotions", label: "Promotions" }
    ]
  },
  {
    value: "projects",
    label: "Projects",
    children: [
      { value: "website", label: "Website" },
      { value: "mobile-app", label: "Mobile app" }
    ]
  },
  { value: "archive", label: "Archive" }
]

function Items(props: { items: Node[] }) {
  return (
    <For each={props.items}>
      {(item) => (
        <TreeItem value={item.value} branch={item.children !== undefined}>
          <TreeItemLabel>
            <TreeItemIndicator />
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

export default function TreeMultiple() {
  return (
    <Tree
      aria-label="Folders"
      items={folders}
      mode="multiple"
      expandOnPress={false}
      defaultExpanded={["inbox", "projects"]}
      defaultValue={["updates", "website"]}
      class="w-full max-w-64"
    >
      <Items items={folders} />
    </Tree>
  )
}
