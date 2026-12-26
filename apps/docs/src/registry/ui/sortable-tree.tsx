// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import {
  createChange,
  createTreeReorder,
  definePrimitive,
  subtreeEnd,
  treeReorderMessage,
  type ChangeDetails,
  type TreePlace,
  type TreeReorderDraft,
  type TreeReorderMessage,
  type TreeReorderReason,
  type TreeReorderRow
} from "@ui-sdk/core"
import { usePrimitive, type PrimitiveHandle } from "@ui-sdk/solid/primitive"
import {
  createContext,
  createMemo,
  createSignal,
  For,
  omit,
  onCleanup,
  onFlush,
  useContext
} from "solid-js"

import { cn } from "~/lib/utils"
import {
  createTreeController,
  Tree,
  TreeItem,
  TreeItemLabel,
  type TreeItemProps
} from "~/registry/ui/tree"

type RowDetails = ChangeDetails<TreeReorderReason> & { key: string }

type SortableTreeOptions = {
  rows: TreeReorderRow[]
  onRowsChange: (rows: TreeReorderRow[], details: RowDetails) => void
  isDisabled: (key: string) => boolean
  label: (key: string) => string | undefined
  message: (message: TreeReorderMessage) => string
}

type SortableTreeState = {
  rows: TreeReorderRow[]
  moving: TreeReorderDraft | null
}

const sortableTree = definePrimitive({
  name: "sortable-tree",
  options: {
    rows: "value",
    onRowsChange: "callback",
    isDisabled: "callback",
    label: "callback",
    message: "callback"
  },
  controlled: ["rows"],
  state: (options: SortableTreeOptions): SortableTreeState => ({
    rows: options.rows,
    moving: null
  }),
  sync: (options) => ({ rows: options.rows }),
  api: (context) => {
    const change = createChange(context)
    return {
      reorder: createTreeReorder(context, {
        key: "rows",
        draft: "moving",
        preview: true,
        disabled: (key) => context.options().isDisabled(key),
        label: (key) => context.options().label(key),
        message: (message) => context.options().message(message),
        set: (rows, details) => change("rows", rows, details)
      })
    }
  },
  slots: (slot) => ({
    item: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, { api, key }) => ({
        "data-moving": api.reorder.moving(state, key) ? "" : undefined,
        "data-dragging": api.reorder.dragging(state, key) ? "" : undefined
      }),
      on: {
        keydown(event, { api, el, key, store }) {
          // Enter still selects, and a button in the row keeps its keys.
          if (event.target !== el) return
          if (!store.get().moving && event.key !== " ") return
          // The tree must not act on the keys that move the item.
          if (api.reorder.keydown(event, key) && event.key !== "Tab")
            event.preventDefault()
        },
        pointerdown(event, { api, key }) {
          const target = event.target as Element
          if (target.closest("button, input, [data-slot=tree-indicator]"))
            return
          // Swiping over the rows scrolls, so fingers need the handle.
          if (
            event.pointerType === "touch" &&
            !target.closest("[data-slot=sortable-tree-handle]")
          )
            return
          api.reorder.pointerdown(event, key)
        }
      },
      bind: (el, { api, key }) => api.reorder.bind(el, key)
    })
  })
})

type SortableTreeNode<T> = {
  value: string
  label: string
  /** Keeps the item from being chosen and picked up. */
  disabled?: boolean
  /** An empty list makes a branch without items, like an empty folder. */
  children?: T[]
}

const toRows = <T extends SortableTreeNode<T>>(
  items: T[],
  depth = 0
): TreeReorderRow[] =>
  items.flatMap((item) => [
    { key: item.value, depth },
    ...toRows(item.children ?? [], depth + 1)
  ])

// Items whose children stayed the same are kept, so only the changed rows
// render again.
const toItems = <T extends SortableTreeNode<T>>(
  rows: TreeReorderRow[],
  nodes: Map<string, T>
) => {
  let index = 0
  const take = (depth: number) => {
    const items: T[] = []
    while (rows[index]?.depth === depth) {
      const node = nodes.get(rows[index++]!.key)!
      const children = take(depth + 1)
      const before = node.children ?? []
      const isSame =
        children.length === before.length &&
        children.every((child, at) => child === before[at])
      items.push(isSame ? node : { ...node, children })
    }
    return items
  }
  return take(0)
}

const SortableTreeContext = createContext<{
  handle: PrimitiveHandle<typeof sortableTree>
  isDisabled: (key: string) => boolean
}>()

type SortableTreeProps<T> = Omit<
  ComponentProps<typeof Tree>,
  "checkable" | "children" | "items" | "paths"
> & {
  items: T[]
  onItemsChange: (
    items: T[],
    details: ChangeDetails<TreeReorderReason> & { key: string } & TreePlace
  ) => void
  /** Whether an item can go into another, or to the top level with `null`. */
  accepts?: (item: T, parent: T | null) => boolean
  /** What screen readers hear for each step, like in another language. */
  message?: (message: TreeReorderMessage) => string
  children: (item: T) => JSX.Element
}

const SortableTree = <T extends SortableTreeNode<T>>(
  props: SortableTreeProps<T>
) => {
  const others = omit(
    props,
    "accepts",
    "children",
    "defaultExpanded",
    "expanded",
    "items",
    "message",
    "onExpandedChange",
    "onItemsChange"
  )
  const own = createTreeController()
  const controller = () => props.controller ?? own
  const [expanded, setExpanded] = createSignal(
    () => props.expanded ?? props.defaultExpanded ?? []
  )
  const rows = createMemo(() => toRows(props.items))
  const nodes = createMemo(() => {
    const all = new Map<string, T>()
    const add = (items: T[]) => {
      for (const item of items) {
        all.set(item.value, item)
        add(item.children ?? [])
      }
    }
    add(props.items)
    return all
  })

  const isDisabled = (key: string) =>
    !!props.disabled || !!nodes().get(key)?.disabled

  // An item goes in as deep as it was put, or further out until `accepts`
  // takes the parent. Nothing when no level fits.
  const land = (rows: TreeReorderRow[], key: string) => {
    const at = rows.findIndex((row) => row.key === key)
    const end = subtreeEnd(rows, at)
    const { depth } = rows[at]!
    for (let next = depth; next >= (rows[end]?.depth ?? 0); next--) {
      const from = rows.slice(0, at).findLastIndex((row) => row.depth < next)
      const parent = rows[from]?.key ?? null
      const isAccepted = props.accepts?.(
        nodes().get(key)!,
        parent === null ? null : nodes().get(parent)!
      )
      if (isAccepted === false) continue
      const landed = rows.map((row, index) =>
        index >= at && index < end
          ? { key: row.key, depth: row.depth - depth + next }
          : row
      )
      const after = landed.findIndex(
        (row, index) => index > from && row.depth < next
      )
      const siblings = landed
        .slice(from + 1, after < 0 ? undefined : after)
        .filter((row) => row.depth === next)
      return {
        rows: landed,
        parent,
        index: siblings.findIndex((row) => row.key === key),
        level: next + 1,
        total: siblings.length
      }
    }
  }

  const handle: PrimitiveHandle<typeof sortableTree> = usePrimitive(
    sortableTree,
    () => ({
      rows: rows(),
      onRowsChange(next, details) {
        const place = land(next, details.key)
        const isMoved = place?.rows.some((row, index) => {
          const before = rows()[index]!
          return row.key !== before.key || row.depth !== before.depth
        })
        if (!place || !isMoved) return details.cancel()
        const { parent, index } = place
        props.onItemsChange(
          toItems(place.rows, nodes()),
          Object.assign(details, { parent, index })
        )
        // A leaf becomes a branch once the new items are in.
        if (parent !== null && !details.canceled)
          onFlush(() => controller().expand(parent))
      },
      isDisabled,
      label: (key) => nodes().get(key)?.label,
      message(message) {
        const moving = handle.state.moving
        const place = moving && land(moving.rows, moving.key)
        // The rows stay where they were while no level fits.
        if (message.type === "move" && !place) return ""
        return (props.message ?? treeReorderMessage)(
          place
            ? {
                ...message,
                parent: nodes().get(place.parent ?? "")?.label,
                level: place.level,
                position: place.index + 1,
                total: place.total
              }
            : message
        )
      }
    })
  )
  const [moving, setMoving] = createSignal<TreeReorderDraft | null>(null, {
    ownedWrite: true
  })
  onCleanup(
    handle.instance.subscribe(() => setMoving(handle.instance.get().moving))
  )

  const shown = createMemo(() => {
    const draft = moving()
    // An item can go away while another one moves.
    const isCurrent = draft?.rows.every((row) => nodes().has(row.key))
    return (isCurrent && land(draft!.rows, draft!.key)?.rows) || rows()
  })
  // The moving item shows even inside a closed branch, where it may land.
  const visible = createMemo(() => {
    let closed = Infinity
    return shown().filter((row, index, all) => {
      if (row.depth > closed && row.key !== moving()?.key) return false
      const isBranch = (all[index + 1]?.depth ?? 0) > row.depth
      closed = isBranch && !expanded().includes(row.key) ? row.depth : Infinity
      return true
    })
  })

  return (
    <SortableTreeContext value={{ handle, isDisabled }}>
      <Tree
        {...others}
        controller={controller()}
        items={toItems(shown(), nodes())}
        expanded={expanded()}
        onExpandedChange={(next, details) => {
          props.onExpandedChange?.(next, details)
          if (props.expanded === undefined && !details.canceled)
            setExpanded(next)
        }}
      >
        <For each={visible().map((row) => nodes().get(row.key)!)}>
          {(item) => props.children(item)}
        </For>
      </Tree>
    </SortableTreeContext>
  )
}

const SortableTreeItem = (props: TreeItemProps) => {
  const { handle, isDisabled } = useContext(SortableTreeContext)
  const rest = omit(props, "children", "class")
  return (
    <TreeItem
      aria-description={
        isDisabled(props.value)
          ? undefined
          : "Press Space to pick up, the arrow keys to move and Space to drop."
      }
      {...handle.slot("item", () => ({ value: props.value }), rest)}
      value={props.value}
      class={cn("data-dragging:opacity-50", props.class)}
    >
      <TreeItemLabel class="in-data-drag-preview:bg-popover in-data-drag-preview:shadow-lg in-data-moving:bg-accent">
        {props.children as JSX.Element}
      </TreeItemLabel>
    </TreeItem>
  )
}

type SortableTreeHandleProps = ComponentProps<"span"> & { class?: string }

/** A grip to drag the item by. Touch screens drag only by it. */
const SortableTreeHandle = (props: SortableTreeHandleProps) => (
  <span
    data-slot="sortable-tree-handle"
    aria-hidden="true"
    {...props}
    class={cn(
      "ms-auto cursor-grab touch-none text-muted-foreground",
      props.class
    )}
  >
    {props.children ?? (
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
        <circle cx="9" cy="12" r="1" />
        <circle cx="9" cy="5" r="1" />
        <circle cx="9" cy="19" r="1" />
        <circle cx="15" cy="12" r="1" />
        <circle cx="15" cy="5" r="1" />
        <circle cx="15" cy="19" r="1" />
      </svg>
    )}
  </span>
)

export {
  SortableTree,
  SortableTreeHandle,
  SortableTreeItem,
  type SortableTreeHandleProps,
  type SortableTreeNode,
  type SortableTreeProps
}
