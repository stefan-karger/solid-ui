import { createSignal, For, Show } from "solid-js"

import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel
} from "~/registry/ui/tree"

type Page = { value: string; label: string; href?: string; children?: Page[] }

const pages: Page[] = [
  {
    value: "getting-started",
    label: "Getting started",
    children: [
      { value: "introduction", label: "Introduction", href: "#introduction" },
      { value: "installation", label: "Installation", href: "#installation" }
    ]
  },
  {
    value: "components",
    label: "Components",
    children: [
      { value: "accordion", label: "Accordion", href: "#accordion" },
      { value: "dialog", label: "Dialog", href: "#dialog" },
      { value: "tree", label: "Tree", href: "#tree" }
    ]
  },
  { value: "changelog", label: "Changelog", href: "#changelog" }
]

function Items(props: { items: Page[] }) {
  return (
    <For each={props.items}>
      {(item) => (
        <TreeItem value={item.value} branch={item.children !== undefined}>
          <TreeItemLabel
            render={(label) =>
              item.href ? (
                <a {...label} href={item.href} />
              ) : (
                <span {...label} />
              )
            }
          >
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

export default function TreeLinks() {
  const [current, setCurrent] = createSignal("tree")
  return (
    <Tree
      aria-label="Docs"
      items={pages}
      mode="none"
      current={current()}
      onAction={(value, { event }) => {
        if (value === "getting-started" || value === "components") return
        event?.preventDefault()
        setCurrent(value)
      }}
      class="w-full max-w-64"
    >
      <Items items={pages} />
    </Tree>
  )
}
