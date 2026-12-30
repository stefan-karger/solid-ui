// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import {
  createChange,
  createReorder,
  definePrimitive,
  reorderMessage,
  type ChangeDetails,
  type ReorderDraft,
  type ReorderMessage,
  type ReorderOrientation,
  type ReorderReason
} from "@ui-sdk/core"
import { createParts } from "@ui-sdk/solid/primitive"
import { createMemo, For, omit, type Accessor } from "solid-js"

import { cn } from "~/lib/utils"

type SortableOptions = {
  value: string[]
  onValueChange?:
    | ((value: string[], details: ChangeDetails<ReorderReason>) => void)
    | undefined
  orientation?: ReorderOrientation | undefined
  label?: ((key: string) => string | undefined) | undefined
  message?: ((message: ReorderMessage) => string) | undefined
}

type SortableState = {
  value: string[]
  orientation: ReorderOrientation
  draft: ReorderDraft | null
}

const configure = (options: SortableOptions) => ({
  value: options.value,
  orientation: options.orientation ?? ("vertical" as const)
})

const sortable = definePrimitive({
  name: "sortable",
  options: {
    value: "list",
    onValueChange: "callback",
    orientation: "string",
    label: "callback",
    message: "callback"
  },
  controlled: ["value"],
  state: (options: SortableOptions): SortableState => ({
    ...configure(options),
    draft: null
  }),
  sync: configure,
  api: (context) => {
    const change = createChange(context)
    return {
      reorder: createReorder(context, {
        slot: "item",
        key: "value",
        draft: "draft",
        preview: true,
        orientation: () => context.store.get().orientation,
        label: (key) => context.options().label?.(key),
        message: (message) =>
          (context.options().message ?? reorderMessage)(message),
        set: (value, details) => change("value", value, details)
      })
    }
  },
  slots: (slot) => ({
    root: slot<object, { order: string[] }>({
      role: "list",
      state: (state, { api }) => ({ order: api.reorder.order(state) }),
      attrs: (state) => ({ "data-orientation": state.orientation })
    }),
    item: slot<{ value: string }>({
      props: { value: "string" },
      role: "listitem",
      attrs: (state, { api, key }) => ({
        "data-moving": api.reorder.moving(state, key) ? "" : undefined,
        "data-dragging": api.reorder.dragging(state, key) ? "" : undefined
      }),
      bind: (el, part) => part.api.reorder.bind(el, part)
    }),
    handle: slot<{ value?: string }>({
      props: { value: { kind: "string", from: "item", required: true } },
      attrs: () => ({
        type: "button",
        "aria-description":
          "Press Space to pick up, the arrow keys to move and Space to drop."
      }),
      on: {
        keydown: (event, { api, key }) => api.reorder.keydown(event, key),
        pointerdown: (event, { api, key }) =>
          api.reorder.pointerdown(event, key)
      }
    })
  })
})

const {
  Root: SortableRoot,
  Item: SortableItemPart,
  Handle: SortableHandlePart
} = createParts(sortable, { root: "div", item: "div", handle: "button" })

type SortableProps<T> = Omit<
  ComponentProps<typeof SortableRoot>,
  "children" | "class" | "label" | "onValueChange" | "value"
> & {
  class?: string
  value: T[]
  onValueChange: (value: T[], details: ChangeDetails<ReorderReason>) => void
  /** Names each item. Items that are strings name themselves. */
  getKey?: (item: T) => string
  /** What screen readers call an item as it moves. Defaults to its text. */
  getLabel?: (item: T) => string
  /** What screen readers hear for each step, like in another language. */
  message?: (message: ReorderMessage) => string
  children: (item: T, index: Accessor<number>) => JSX.Element
}

const Sortable = <T,>(props: SortableProps<T>) => {
  const others = omit(
    props,
    "children",
    "class",
    "getKey",
    "getLabel",
    "onValueChange",
    "value"
  )
  const items = createMemo(
    () =>
      new Map(
        props.value.map((item) => [props.getKey?.(item) ?? String(item), item])
      )
  )
  const inOrder = (keys: string[]) =>
    keys.filter((key) => items().has(key)).map((key) => items().get(key)!)
  return (
    <SortableRoot
      {...others}
      value={[...items().keys()]}
      label={(key) => props.getLabel?.(items().get(key)!)}
      onValueChange={(keys, details) =>
        props.onValueChange(inOrder(keys), details)
      }
      class={cn(
        "cn-sortable flex data-[orientation=grid]:flex-wrap data-[orientation=vertical]:flex-col",
        props.class
      )}
    >
      {(state) => <For each={inOrder(state.order)}>{props.children}</For>}
    </SortableRoot>
  )
}

type SortableItemProps = Omit<
  ComponentProps<typeof SortableItemPart>,
  "class"
> & {
  class?: string
}

const SortableItem = (props: SortableItemProps) => (
  <SortableItemPart
    {...props}
    class={cn(
      "cn-sortable-item data-drag-preview:shadow-lg data-dragging:opacity-50 data-moving:not-data-dragging:shadow-lg",
      props.class
    )}
  />
)

type SortableHandleProps = Omit<
  ComponentProps<typeof SortableHandlePart>,
  "class" | "children"
> & {
  class?: string
  children?: JSX.Element
}

const SortableHandle = (props: SortableHandleProps) => {
  const others = omit(props, "class", "children")
  return (
    <SortableHandlePart
      {...others}
      class={cn(
        "cn-sortable-handle cursor-grab touch-none outline-none select-none disabled:cursor-not-allowed disabled:opacity-50",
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
    </SortableHandlePart>
  )
}

export {
  Sortable,
  SortableHandle,
  SortableItem,
  type SortableHandleProps,
  type SortableItemProps,
  type SortableProps
}
