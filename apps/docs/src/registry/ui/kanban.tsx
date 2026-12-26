// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import {
  createChange,
  createTransfer,
  definePrimitive,
  transferMessage,
  type ChangeDetails,
  type TransferDraft,
  type TransferLists,
  type TransferMessage,
  type TransferReason
} from "@ui-sdk/core"
import { createParts } from "@ui-sdk/solid/primitive"
import {
  createContext,
  createMemo,
  For,
  omit,
  useContext,
  type Accessor
} from "solid-js"

import { cn } from "~/lib/utils"

type KanbanOptions = {
  value: TransferLists
  onValueChange?:
    | ((value: TransferLists, details: ChangeDetails<TransferReason>) => void)
    | undefined
  accepts?: ((key: string, column: string) => boolean) | undefined
  label?: ((key: string) => string | undefined) | undefined
  columnLabel?: ((column: string) => string | undefined) | undefined
  message?: ((message: TransferMessage) => string) | undefined
}

type KanbanState = {
  value: TransferLists
  draft: TransferDraft | null
}

const kanban = definePrimitive({
  name: "kanban",
  options: {
    value: "value",
    onValueChange: "callback",
    accepts: "callback",
    label: "callback",
    columnLabel: "callback",
    message: "callback"
  },
  controlled: ["value"],
  state: (options: KanbanOptions): KanbanState => ({
    value: options.value,
    draft: null
  }),
  sync: (options) => ({ value: options.value }),
  api: (context) => {
    const change = createChange(context)
    return {
      transfer: createTransfer(context, {
        key: "value",
        draft: "draft",
        accepts: (key, column) =>
          context.options().accepts?.(key, column) ?? true,
        label: (key) => context.options().label?.(key),
        listLabel: (column) => context.options().columnLabel?.(column),
        message: (message) =>
          (context.options().message ?? transferMessage)(message),
        set: (value, details) => change("value", value, details)
      })
    }
  },
  slots: (slot) => ({
    root: slot({}),
    list: slot<{ value: string }, { order: string[] }>({
      props: { value: "string" },
      state: (state, { api, key }) => ({
        order: api.transfer.lists(state)[key] ?? []
      }),
      role: "list",
      bind: (el, { api, key }) => api.transfer.bindList(el, key)
    }),
    item: slot<{ value: string }>({
      props: { value: "string" },
      role: "listitem",
      attrs: (state, { api, key }) => ({
        "data-moving": api.transfer.moving(state, key) ? "" : undefined,
        "data-dragging": api.transfer.dragging(state, key) ? "" : undefined
      }),
      bind: (el, { api, key }) => api.transfer.bindItem(el, key)
    }),
    handle: slot<{ value?: string }>({
      props: { value: { kind: "string", from: "item", required: true } },
      attrs: () => ({
        type: "button",
        "aria-description":
          "Press Space to pick up, the arrow keys to move and Space to drop."
      }),
      on: {
        keydown: (event, { api, key }) => api.transfer.keydown(event, key),
        pointerdown: (event, { api, key }) =>
          api.transfer.pointerdown(event, key)
      }
    })
  })
})

const {
  Root: KanbanRoot,
  List: KanbanListPart,
  Item: KanbanItemPart,
  Handle: KanbanHandlePart
} = createParts(kanban, {
  root: "div",
  list: "div",
  item: "div",
  handle: "button"
})

type WithClass<T> = Omit<T, "class"> & { class?: string }

const KanbanItems = createContext<Accessor<Map<string, unknown>>>()

type KanbanProps<T, Column extends string> = Omit<
  ComponentProps<typeof KanbanRoot>,
  "accepts" | "class" | "columnLabel" | "label" | "onValueChange" | "value"
> & {
  class?: string
  value: Record<Column, T[]>
  onValueChange: (
    value: Record<Column, T[]>,
    details: ChangeDetails<TransferReason>
  ) => void
  /** Names each item. Items that are strings name themselves. */
  getKey?: (item: T) => string
  /** What screen readers call an item as it moves. Defaults to its text. */
  getLabel?: (item: T) => string
  /** What screen readers call a column. Defaults to its key. */
  getColumnLabel?: (column: Column) => string
  /** What screen readers hear for each step, like in another language. */
  message?: (message: TransferMessage) => string
  /** Whether a column takes an item, like one at its limit. */
  accepts?: (item: T, column: Column) => boolean
}

const Kanban = <T, Column extends string>(props: KanbanProps<T, Column>) => {
  const others = omit(
    props,
    "accepts",
    "class",
    "getColumnLabel",
    "getKey",
    "getLabel",
    "onValueChange",
    "value"
  )
  const getKey = (item: T) => props.getKey?.(item) ?? String(item)
  const items = createMemo(
    () =>
      new Map(
        Object.values<T[]>(props.value).flatMap((list) =>
          list.map((item) => [getKey(item), item] as const)
        )
      )
  )
  const keys = () =>
    Object.fromEntries(
      Object.entries<T[]>(props.value).map(([column, list]) => [
        column,
        list.map(getKey)
      ])
    )
  const toColumns = (lists: TransferLists) =>
    Object.fromEntries(
      Object.entries(lists).map(([column, list]) => [
        column,
        list.filter((key) => items().has(key)).map((key) => items().get(key)!)
      ])
    ) as Record<Column, T[]>
  return (
    <KanbanItems value={items}>
      <KanbanRoot
        {...others}
        value={keys()}
        onValueChange={(lists, details) =>
          props.onValueChange(toColumns(lists), details)
        }
        accepts={(key, column) =>
          props.accepts?.(items().get(key)!, column as Column) ?? true
        }
        label={(key) => props.getLabel?.(items().get(key)!)}
        columnLabel={(column) => props.getColumnLabel?.(column as Column)}
        class={cn("cn-kanban flex overflow-x-auto", props.class)}
      />
    </KanbanItems>
  )
}

type KanbanColumnProps = ComponentProps<"div"> & { class?: string }

const KanbanColumn = (props: KanbanColumnProps) => (
  <div
    data-slot="kanban-column"
    {...props}
    class={cn(
      "cn-kanban-column flex min-w-40 flex-1 flex-col bg-muted/50",
      props.class
    )}
  />
)

type KanbanListProps<T> = Omit<
  WithClass<ComponentProps<typeof KanbanListPart>>,
  "children"
> & {
  children: (item: T) => JSX.Element
}

const KanbanList = <T,>(props: KanbanListProps<T>) => {
  const others = omit(props, "class", "children")
  const items = useContext(KanbanItems)
  return (
    <KanbanListPart
      {...others}
      class={cn("cn-kanban-list flex min-h-16 flex-1 flex-col", props.class)}
    >
      {(state) => (
        <For
          each={state.order
            .filter((key) => items().has(key))
            .map((key) => items().get(key) as T)}
        >
          {props.children}
        </For>
      )}
    </KanbanListPart>
  )
}

type KanbanItemProps = WithClass<ComponentProps<typeof KanbanItemPart>>

const KanbanItem = (props: KanbanItemProps) => (
  <KanbanItemPart
    {...props}
    class={cn(
      "cn-kanban-item flex items-center border bg-card text-card-foreground data-drag-preview:shadow-lg data-dragging:opacity-50 data-moving:not-data-dragging:shadow-lg",
      props.class
    )}
  />
)

type KanbanHandleProps = Omit<
  WithClass<ComponentProps<typeof KanbanHandlePart>>,
  "children"
> & {
  children?: JSX.Element
}

const KanbanHandle = (props: KanbanHandleProps) => {
  const others = omit(props, "class", "children")
  return (
    <KanbanHandlePart
      {...others}
      class={cn(
        "cn-kanban-handle cursor-grab touch-none outline-none select-none disabled:cursor-not-allowed disabled:opacity-50",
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
    </KanbanHandlePart>
  )
}

export {
  Kanban,
  KanbanColumn,
  KanbanHandle,
  KanbanItem,
  KanbanList,
  type KanbanColumnProps,
  type KanbanHandleProps,
  type KanbanItemProps,
  type KanbanListProps,
  type KanbanProps
}
