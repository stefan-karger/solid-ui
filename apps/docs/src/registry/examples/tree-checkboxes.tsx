import { For, Show } from "solid-js"

import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel
} from "~/registry/ui/tree"

type Node = { value: string; label: string; children?: Node[] }

const permissions: Node[] = [
  {
    value: "projects",
    label: "Projects",
    children: [
      { value: "projects.read", label: "View projects" },
      { value: "projects.write", label: "Edit projects" },
      { value: "projects.delete", label: "Delete projects" }
    ]
  },
  {
    value: "billing",
    label: "Billing",
    children: [
      { value: "billing.read", label: "View invoices" },
      { value: "billing.write", label: "Change plan" }
    ]
  },
  { value: "members", label: "Invite members" }
]

function Items(props: { items: Node[] }) {
  return (
    <For each={props.items}>
      {(item) => (
        <TreeItem value={item.value} branch={item.children !== undefined}>
          <TreeItemLabel>
            <TreeItemIndicator />
            <TreeItemCheckbox />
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

export default function TreeCheckboxes() {
  return (
    <Tree
      aria-label="Permissions"
      items={permissions}
      mode="none"
      checkable
      defaultChecked={["projects.read", "billing.read"]}
      defaultExpanded={["projects", "billing"]}
      class="w-full max-w-64"
    >
      <Items items={permissions} />
    </Tree>
  )
}
