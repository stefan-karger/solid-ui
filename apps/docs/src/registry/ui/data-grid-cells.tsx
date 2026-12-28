// The look of the selection follows ReUI's Data Grid (https://reui.io), MIT License, Copyright (c) 2025 Keenthemes Inc.
// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import {
  announce,
  bindDrag,
  byCell,
  byCellRange,
  createAutoScroll,
  createCellRange,
  createGridFocus,
  createInlineEdit,
  definePrimitive,
  isRTL,
  matchesShortcut,
  selects,
  textToCells,
  type CellBounds,
  type CellRange,
  type GridCell
} from "@ui-sdk/core"
import { createCommandController } from "@ui-sdk/solid/command"
import { createParts } from "@ui-sdk/solid/primitive"
import {
  createContext,
  createMemo,
  createSignal,
  For,
  omit,
  onSettled,
  Show,
  untrack,
  useContext
} from "solid-js"

import { cn } from "~/lib/utils"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "~/registry/ui/command"
import {
  DataGridCellContext,
  getColumnTitle,
  isOnControl,
  useCenterRows,
  useDataGrid,
  type DataGridCellEdit,
  type DataGridCellPartProps,
  type DataGridColumn,
  type DataGridRowModel
} from "~/registry/ui/data-grid"
import { Popover, PopoverContent } from "~/registry/ui/popover"

/** One cell that was typed into, pasted over, filled or cleared. */
type DataGridCellChange = {
  rowId: string
  columnId: string
  value: unknown
  previousValue: unknown
}

type DataGridSelection = { rowIds: string[]; columnIds: string[] }

const defaultLabels = {
  editCell: (column: string) => `Edit ${column}`,
  selected: (rows: number, columns: number) =>
    rows * columns === 1
      ? "1 cell selected"
      : `${rows} ${rows === 1 ? "row" : "rows"} by ${columns} ${columns === 1 ? "column" : "columns"} selected`,
  changed: (count: number) =>
    count === 1 ? "1 cell changed" : `${count} cells changed`,
  invalid: "This value does not fit the column."
}

type DataGridCellsLabels = typeof defaultLabels

// MARK: Behavior

/** The text a cell receives, or null to clear it. An editor hands over a value instead. */
type CellWrite = GridCell & ({ text: string | null } | { value: unknown })

/** Ends an edit in a popover. Without `write` the cell keeps its value. */
type FinishEdit = (options?: {
  write?: { text: string } | { value: unknown }
  /** Moves on from the cell like in a spreadsheet. */
  key?: "Enter" | "Tab"
  /** Leaves the focus where a press outside puts it. */
  isLeaving?: boolean
}) => void

type CellsOptions = {
  rowIds: string[]
  columnIds: string[]
  read: (cell: GridCell) => string
  /** Returns how many cells took their new text. */
  write: (cells: CellWrite[]) => number
  editable: (cell: GridCell) => boolean
  reveal: (cell: GridCell) => void
  onSelect: (bounds: CellBounds | null) => void
  onReady: (finish: FinishEdit) => void
  labels: () => DataGridCellsLabels
}

type CellsState = {
  active: GridCell | null
  range: CellRange | null
  /** The cells that a fill in progress reaches. */
  fill: CellRange | null
  editing: string | null
  /** What was typed to start editing, for an editor in a popover. */
  typed: string
  invalid: boolean
}

// Names a cell by its row and column, so an edit stays with them when they move.
const keyOf = (rowId: string, columnId: string) =>
  JSON.stringify([rowId, columnId])
const rangeOf = ({ top, left, bottom, right }: CellBounds): CellRange => ({
  anchor: { row: top, col: left },
  end: { row: bottom, col: right }
})
const cellsIn = ({ top, left, bottom, right }: CellBounds): GridCell[] =>
  Array.from({ length: bottom - top + 1 }, (_, row) =>
    Array.from({ length: right - left + 1 }, (_, col) => ({
      row: top + row,
      col: left + col
    }))
  ).flat()

/** Grows a block toward a cell, along the axis it is farther away on. */
function fillBounds(source: CellBounds, to: GridCell): CellBounds {
  const down = Math.max(to.row - source.bottom, source.top - to.row, 0)
  const across = Math.max(to.col - source.right, source.left - to.col, 0)
  return down >= across
    ? {
        ...source,
        top: Math.min(source.top, to.row),
        bottom: Math.max(source.bottom, to.row)
      }
    : {
        ...source,
        left: Math.min(source.left, to.col),
        right: Math.max(source.right, to.col)
      }
}

const wrap = (value: number, size: number) => ((value % size) + size) % size

// How close to the corner of the selection a press starts a fill, in pixels.
const handleSize = 10

const cellsPrimitive = definePrimitive({
  name: "data-grid-cells",
  options: {
    rowIds: "list",
    columnIds: "list",
    read: "callback",
    write: "callback",
    editable: "callback",
    reveal: "callback",
    onSelect: "callback",
    onReady: "callback",
    labels: "callback"
  },
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Types the options.
  state: (_options: CellsOptions): CellsState => ({
    active: null,
    range: null,
    fill: null,
    editing: null,
    typed: "",
    invalid: false
  }),
  api: (context) => {
    const { store } = context
    const options = () => context.options()
    const shared = {
      rows: () => options().rowIds.length,
      cols: () => options().columnIds.length,
      reveal: (cell: GridCell) => options().reveal(cell)
    }
    const keyAt = ({ row, col }: GridCell) =>
      keyOf(options().rowIds[row] ?? "", options().columnIds[col] ?? "")
    /** Where a cell is now, or -1 for a row or a column that is gone. */
    const cellOf = (key: string): GridCell => {
      const [rowId, columnId] = JSON.parse(key) as [string, string]
      return {
        row: options().rowIds.indexOf(rowId),
        col: options().columnIds.indexOf(columnId)
      }
    }
    const grid = createGridFocus<CellsState>(context, {
      key: "active",
      ...shared
    })
    const range = createCellRange<CellsState>(context, {
      key: "range",
      grid,
      ...shared,
      message: ({ top, left, bottom, right }) =>
        options()
          .labels()
          .selected(bottom - top + 1, right - left + 1)
    })
    const edit = createInlineEdit<CellsState>(context, {
      key: "editing",
      value: (key) => options().read(cellOf(key)),
      disabled: (key) => !options().editable(cellOf(key)),
      commit: (key, text) => {
        const saved = options().write([{ ...cellOf(key), text }]) === 1
        store.set({ invalid: !saved })
        if (!saved) announce(options().labels().invalid)
        return saved
      }
    })
    const bounds = () => range.bounds(store.get())
    const write = (cells: CellWrite[]) => {
      const count = options().write(cells)
      if (count) announce(options().labels().changed(count))
    }

    let selected = bounds()
    context.onDestroy(
      store.subscribe(() => {
        const next = bounds()
        if (JSON.stringify(next) === JSON.stringify(selected)) return
        selected = next
        // A cell can change the selection while it renders.
        queueMicrotask(() => options().onSelect(next))
      })
    )
    // Without an element to focus the keyboard would leave the grid.
    const keepFocus = () => {
      if (document.activeElement === document.body)
        context.element("root")?.focus({ preventScroll: true })
    }
    // A sort, a filter or another page can put other cells under the selection.
    // Then only the active cell stays selected, in the row and column it was in.
    let before = options()
    context.onOptions(({ rowIds, columnIds }) => {
      const previous = before
      before = options()
      const block = bounds()
      const { active, editing } = store.get()
      // An open editor stays with its cell until the row or the column is gone.
      const edited = editing && cellOf(editing)
      const isOpen = edited && edited.row >= 0 && edited.col >= 0
      if (editing && !isOpen) {
        store.set({ editing: null })
        keepFocus()
      }
      // An input that moved along with its row lost the focus on the way.
      if (isOpen && document.activeElement === document.body)
        context.element("input")?.focus()
      if (!block || !active) return
      const isSame =
        previous.rowIds
          .slice(block.top, block.bottom + 1)
          .every((id, index) => id === rowIds[block.top + index]) &&
        previous.columnIds
          .slice(block.left, block.right + 1)
          .every((id, index) => id === columnIds[block.left + index])
      if (isSame) return
      const row = rowIds.indexOf(previous.rowIds[active.row] ?? "")
      const col = columnIds.indexOf(previous.columnIds[active.col] ?? "")
      store.set({
        active: row < 0 || col < 0 ? null : { row, col },
        range: null
      })
      if (isOpen) return
      // The focused element can show another row now, or be on its way elsewhere.
      const focused = document.activeElement
      if (!focused || !grid.placeOf(focused)) return
      const root = focused.closest<HTMLElement>("[data-slot=data-grid-cells]")
      root?.focus({ preventScroll: true })
      requestAnimationFrame(() => {
        if (document.activeElement !== root) return
        root
          ?.querySelector<HTMLElement>("[data-active]")
          ?.focus({ preventScroll: true })
      })
    })

    const api = {
      grid,
      range,
      edit,
      bounds,
      reveal: shared.reveal,
      editable: (cell: GridCell) => options().editable(cell),
      copy: () => range.text(store.get(), (cell) => options().read(cell)),
      clear() {
        const block = bounds()
        if (block)
          write(cellsIn(block).map((cell) => ({ ...cell, text: null })))
      },
      paste(text: string) {
        const source = textToCells(text)
        const block = bounds()
        if (!block) return
        const { top, left } = block
        // A selection made of whole copies of the source takes all of them.
        const repeat = (size: number, length: number) =>
          size % length === 0 ? size : length
        const height = repeat(block.bottom - top + 1, source.length)
        const width = repeat(
          block.right - left + 1,
          Math.max(...source.map((row) => row.length))
        )
        const target = {
          top,
          left,
          bottom: Math.min(top + height, shared.rows()) - 1,
          right: Math.min(left + width, shared.cols()) - 1
        }
        // Writing can sort the rows anew, so the selection comes first.
        if (height * width > 1) range.select(rangeOf(target))
        write(
          cellsIn(target).flatMap((cell) => {
            const row = source[(cell.row - top) % source.length]!
            const text = row[(cell.col - left) % row.length]
            return text === undefined ? [] : { ...cell, text }
          })
        )
      },
      /** Repeats the selected block over the cells around it. */
      fill(target: CellBounds) {
        const source = bounds()
        if (!source) return
        const height = source.bottom - source.top + 1
        const width = source.right - source.left + 1
        const cells = cellsIn(target)
          .filter((cell) => !range.contains(store.get(), cell))
          .map((cell) => ({
            ...cell,
            text: options().read({
              row: source.top + wrap(cell.row - source.top, height),
              col: source.left + wrap(cell.col - source.left, width)
            })
          }))
        range.select(rangeOf(target))
        write(cells)
      },
      /** Whether a press lands on the handle in the corner of the selection. */
      onHandle(event: PointerEvent, el: HTMLElement) {
        if (!el.hasAttribute("data-fill-handle")) return false
        const rect = el.getBoundingClientRect()
        const across = isRTL(el)
          ? event.clientX - rect.left
          : rect.right - event.clientX
        return across <= handleSize && rect.bottom - event.clientY <= handleSize
      },
      dragFill(event: PointerEvent, el: HTMLElement) {
        const source = bounds()
        if (!source) return
        event.preventDefault()
        let point = { x: event.clientX, y: event.clientY }
        let target = source
        const paint = () => {
          const to = el.ownerDocument
            .elementsFromPoint(point.x, point.y)
            .map((node) => grid.placeOf(node))
            .find(Boolean)
          if (!to) return
          target = fillBounds(source, to)
          store.set({ fill: rangeOf(target) })
        }
        const scroll = createAutoScroll({ onScroll: paint })
        context.onDestroy(
          bindDrag(el, event, {
            cancelOnEscape: true,
            onMove: ({ x, y }) => {
              point = { x, y }
              scroll.update(x, y)
              paint()
            },
            onEnd: (_event, canceled) => {
              scroll.stop()
              store.set({ fill: null })
              if (!canceled) api.fill(target)
            }
          })
        )
      },
      keydown(event: KeyboardEvent, cell: GridCell) {
        const typed = event.key.length === 1 ? event.key : ""
        if (edit.keydown(event, keyAt(cell))) {
          store.set({ invalid: false, typed })
          return
        }
        // Keys can arrive before the popover of an editor has the focus.
        const { editing, typed: before } = store.get()
        if (editing) {
          if (!typed || event.ctrlKey || event.metaKey) return
          event.preventDefault()
          store.set({ typed: before + typed })
          return
        }
        if (event.key === "Delete" || event.key === "Backspace") {
          event.preventDefault()
          api.clear()
          return
        }
        const block = bounds()
        if (block && matchesShortcut(event, "mod+d")) {
          event.preventDefault()
          // Like a spreadsheet, the first row of the selection fills the rest.
          range.select(rangeOf({ ...block, bottom: block.top }))
          api.fill(block)
          return
        }
        range.keydown(event)
      },
      /** Saves or cancels, then moves on like a spreadsheet. */
      inputKeydown(event: KeyboardEvent) {
        const { editing } = store.get()
        if (!editing) return
        const cell = cellOf(editing)
        if (!edit.inputKeydown(event)) return
        event.stopPropagation()
        if (event.key === "Enter")
          grid.focus({ ...cell, row: cell.row + (event.shiftKey ? -1 : 1) })
        if (event.key === "Tab")
          grid.focus({ ...cell, col: cell.col + (event.shiftKey ? -1 : 1) })
      },
      /** Saves the input that lost the focus, or cancels what it cannot save. */
      leave(input: HTMLElement) {
        if (!store.get().editing || document.activeElement === input) return
        if (!edit.end("focus-out")) edit.cancel()
        if (!input.isConnected) keepFocus()
      },
      finish({ write, key, isLeaving }: Parameters<FinishEdit>[0] = {}) {
        const { editing } = store.get()
        if (!editing) return
        const cell = cellOf(editing)
        if (write) options().write([{ ...cell, ...write }])
        store.set({ editing: null, invalid: false })
        if (isLeaving) {
          keepFocus()
          return
        }
        grid.focus({
          row: cell.row + (key === "Enter" ? 1 : 0),
          col: cell.col + (key === "Tab" ? 1 : 0)
        })
      }
    }
    options().onReady(api.finish)
    return api
  },
  slots: (slot) => ({
    root: slot({
      attrs: () => ({ tabindex: "-1" }),
      on: {
        // The root holds focus while the active cell is scrolled out of the page.
        keydown: (event, { el, api, store }) => {
          const cell = api.grid.active()
          if (event.target !== el || !cell) return
          api.keydown(event, cell)
          if (store.get().editing) api.reveal(cell)
        }
      },
      bind: (el, { api, store }) => {
        const doc = el.ownerDocument
        // The browser aims these at the text selection, not at the focused cell.
        const onClipboard = (event: ClipboardEvent) => {
          const focused = doc.activeElement
          if (!focused || store.get().editing) return
          // A control or a popup in a cell copies its own text.
          const isCell = focused.matches("[data-slot=data-grid-cells-cell]")
          if (focused !== el && !(isCell && el.contains(focused))) return
          event.preventDefault()
          if (event.type === "paste") {
            api.paste(event.clipboardData?.getData("text/plain") ?? "")
            return
          }
          event.clipboardData?.setData("text/plain", api.copy())
          if (event.type === "cut") api.clear()
        }
        const types = ["copy", "cut", "paste"] as const
        for (const type of types) doc.addEventListener(type, onClipboard)
        return () => {
          for (const type of types) doc.removeEventListener(type, onClipboard)
        }
      }
    }),
    cell: slot<
      GridCell & { value: string },
      { editing: boolean; typed: string }
    >({
      props: { value: "string", row: "number", col: "number" },
      selects: selects({
        active: byCell,
        range: byCellRange,
        fill: byCellRange,
        editing: ({ props }) => [props.value],
        typed: [],
        invalid: []
      }),
      state: (state, { props }) => ({
        editing: state.editing === props.value,
        typed: state.typed
      }),
      attrs: (state, { props, api }) => {
        const block = api.range.bounds(state)
        const editable = api.editable(props)
        const { anchor, end } = state.fill ?? {}
        const target = anchor &&
          end && {
            top: Math.min(anchor.row, end.row),
            left: Math.min(anchor.col, end.col),
            bottom: Math.max(anchor.row, end.row),
            right: Math.max(anchor.col, end.col)
          }
        const isTarget =
          !!target &&
          props.row >= target.top &&
          props.row <= target.bottom &&
          props.col >= target.left &&
          props.col <= target.right
        return {
          role: "gridcell",
          tabindex: api.grid.tabIndex(state, props),
          "aria-readonly": editable ? undefined : "true",
          "data-active": api.grid.isActive(state, props) ? "" : undefined,
          "data-fill-handle":
            editable &&
            state.editing !== props.value &&
            block?.bottom === props.row &&
            block.right === props.col
              ? ""
              : undefined,
          ...api.range.cellAttrs(state, props),
          // While filling, only the frame around the target shows.
          ...(target && {
            "data-filling": isTarget ? "" : undefined,
            "data-range-edge": isTarget
              ? [
                  props.row === target.top && "top",
                  props.col === target.right && "right",
                  props.row === target.bottom && "bottom",
                  props.col === target.left && "left"
                ]
                  .filter(Boolean)
                  .join(" ")
              : undefined
          })
        }
      },
      on: {
        keydown: (event, { el, api, props }) => {
          if (event.target === el) api.keydown(event, props)
        },
        pointerdown: (event, { el, api, props, store }) => {
          if (event.button || !el || store.get().editing === props.value) return
          if (isOnControl(event, el)) return
          // A press with Shift keeps the focus, so end an open input here. The
          // root takes the focus, since saving can sort the row away.
          const input = el.ownerDocument.activeElement as HTMLElement | null
          if (input?.matches("[data-slot=data-grid-cells-input]")) {
            input
              .closest<HTMLElement>("[data-slot=data-grid-cells]")
              ?.focus({ preventScroll: true })
            api.leave(input)
          }
          if (api.onHandle(event, el)) api.dragFill(event, el)
          // A finger scrolls the grid, so it selects with a tap instead.
          else if (event.pointerType !== "touch")
            api.range.pointerdown(event, props)
        },
        click: (event, { el, api, props, store }) => {
          if (!el || store.get().editing === props.value) return
          if (isOnControl(event, el)) return
          if ((event as PointerEvent).pointerType !== "touch") return
          api.grid.focus(props, { reason: "item-press", event })
          api.range.select(null)
        },
        dblclick: (event, { el, api, props, store }) => {
          if (!el || isOnControl(event, el)) return
          if (api.edit.dblclick(event, props.value))
            store.set({ invalid: false })
        }
      },
      bind: (el, { api, props, store }) => {
        const leave = api.range.bind(el, props)
        let focused = false
        const onFocus = () => (focused = true)
        const onBlur = (event: FocusEvent) => {
          if (event.relatedTarget) focused = false
        }
        const root = el.closest<HTMLElement>("[data-slot=data-grid-cells]")
        el.addEventListener("focus", onFocus)
        el.addEventListener("blur", onBlur)
        return () => {
          // Looking up a place walks every cell, too slow for each one that
          // scrolls away.
          const place = focused ? api.grid.placeOf(el) : undefined
          leave()
          el.removeEventListener("focus", onFocus)
          el.removeEventListener("blur", onBlur)
          const { activeElement, body } = el.ownerDocument
          // Another active cell means that the focus is on its way there.
          if (
            place &&
            api.grid.isActive(store.get(), place) &&
            (activeElement === el || activeElement === body)
          )
            root?.focus({ preventScroll: true })
        }
      }
    }),
    input: slot({
      attrs: (state) => ({
        "aria-invalid": state.invalid ? "true" : undefined
      }),
      on: {
        keydown: (event, { api }) => api.inputKeydown(event),
        input: (_event, { store }) => store.set({ invalid: false }),
        // Waits, since a row that moves takes the focus from its input briefly.
        focusout: (_event, { el, api }) => {
          if (el) queueMicrotask(() => api.leave(el))
        }
      },
      bind: (el, { api }) => {
        const input = el as HTMLInputElement
        const release = api.edit.bindInput(input)
        input.setSelectionRange(input.value.length, input.value.length)
        // Scrolling a virtual row away saves its text like leaving the input.
        return () =>
          queueMicrotask(() => {
            api.leave(el)
            release()
          })
      }
    })
  })
})

const {
  Root: CellsRoot,
  Cell: CellPart,
  Input: CellInput
} = createParts(cellsPrimitive, { root: "div", cell: "td", input: "input" })

// MARK: Components

const CellsContext = createContext<{
  columnIndex: (id: string) => number | undefined
  labels: () => DataGridCellsLabels
  finish: FinishEdit
}>()

const cellClass = cn(
  "relative cursor-cell outline-none select-none",
  // Neighbors paint the color of their row, so what is selected lies above.
  "data-selected:z-[1] data-pinned:data-selected:z-[11] data-active:z-[5] data-pinned:data-active:z-[15]",
  // The active cell of a range stays without a tint.
  "data-filling:bg-primary/4 data-selected:bg-primary/4 dark:data-selected:bg-primary/10",
  "data-pinned:data-selected:bg-[color-mix(in_oklab,var(--primary)_4%,var(--data-grid-surface))] dark:data-pinned:data-selected:bg-[color-mix(in_oklab,var(--primary)_10%,var(--data-grid-surface))]",
  "data-active:bg-transparent! data-pinned:data-active:bg-(--data-grid-surface)!",
  // The frame lies on the lines between the cells, one pixel outside of them.
  "before:pointer-events-none before:absolute before:start-(--cell-start,-1px) before:end-(--cell-end,-1px) before:top-(--cell-top,-1px) before:bottom-(--cell-bottom,-1px) before:border-primary",
  "data-selected:before:border-e data-selected:before:border-b data-selected:not-data-[range-edge~=bottom]:before:border-b-border data-selected:not-data-[range-edge~=right]:before:border-e-border",
  // A cell on its own has no range around it.
  "data-active:not-data-selected:before:border",
  "data-filling:before:border-dashed data-[range-edge~=bottom]:before:border-b data-[range-edge~=left]:before:border-s data-[range-edge~=right]:before:border-e data-[range-edge~=top]:before:border-t",
  // Outside the table or under a pinned column nothing shows, so it moves in.
  "first:[--cell-start:0px] last:[--cell-end:0px] in-[tr:first-child]:[--cell-top:0px] in-[tr:last-child]:[--cell-bottom:0px] [&:has(+td[data-pinned])]:[--cell-end:0px] [td[data-pinned]+&]:[--cell-start:0px]",
  // An open text input has a frame of its own.
  "has-[>input]:before:hidden",
  "data-fill-handle:after:absolute data-fill-handle:after:end-0 data-fill-handle:after:bottom-0 data-fill-handle:after:size-[5px] data-fill-handle:after:cursor-crosshair data-fill-handle:after:bg-primary"
)

const TextEditor = (props: { column: DataGridColumn }) => {
  const { labels } = useContext(CellsContext)
  const grid = useDataGrid()
  return (
    <CellInput
      aria-label={labels().editCell(getColumnTitle(props.column))}
      autocomplete="off"
      class={cn(
        "absolute inset-0 z-10 size-full bg-(--data-grid-surface) [text-align:inherit] text-foreground outline-1 -outline-offset-1 outline-primary aria-invalid:outline-destructive",
        grid.layout.dense ? "px-2" : "px-3"
      )}
    />
  )
}

const OptionsEditor = (props: {
  column: DataGridColumn
  options: string[]
  value: unknown
  typed: string
}) => {
  const { finish } = useContext(CellsContext)
  const grid = useDataGrid()
  const list = createCommandController()
  // Follows the keys that were typed before the list was open.
  const [query, setQuery] = createSignal(() => props.typed)
  return (
    <Command
      controller={list}
      class="cn-command-flush"
      query={query()}
      onQueryChange={(next) => setQuery(next)}
      defaultValue={props.typed ? null : String(props.value ?? "")}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return
        event.preventDefault()
        const text = list.getValue()
        finish({ ...(text !== null && { write: { text } }), key: "Tab" })
      }}
    >
      <CommandInput
        aria-label={getColumnTitle(props.column)}
        placeholder={grid.labels.searchOptions}
      />
      <CommandList>
        <CommandEmpty>{grid.labels.noOptions}</CommandEmpty>
        <CommandGroup>
          <For each={props.options}>
            {(option) => (
              <CommandItem
                value={option}
                onSelect={() =>
                  finish({ write: { text: option }, key: "Enter" })
                }
              >
                <span class="flex-1 truncate">{option}</span>
                <Show when={option === String(props.value)}>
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
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </Show>
              </CommandItem>
            )}
          </For>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

/** Opens the `options` or the `editor` of a column below its cell. */
const EditorPopover = (props: {
  row: DataGridRowModel
  column: DataGridColumn
  edit: DataGridCellEdit
  typed: string
}) => {
  const { finish, labels } = useContext(CellsContext)
  let marker!: HTMLElement
  let content!: HTMLDivElement
  // A popover that is open from the start would not take the focus.
  const [cell, setCell] = createSignal<HTMLElement | null>(null)
  onSettled(() => {
    setCell(marker.parentElement)
    // A virtual row that scrolls away takes the open editor with it.
    return () => queueMicrotask(() => finish({ isLeaving: true }))
  })
  const value = () => props.row.getValue(props.column.id)
  // A calendar starts at its day, not at the button for the month before.
  const firstField = () =>
    content.querySelector<HTMLElement>(
      `[data-slot=calendar-day][tabindex="0"]`
    ) ??
    content.querySelector<HTMLElement>(
      `input, textarea, select, button, [tabindex="0"]`
    )
  return (
    <>
      <span ref={marker} hidden />
      <Popover
        open={!!cell()}
        onOpenChange={(isOpen, { reason }) =>
          !isOpen && finish({ isLeaving: reason !== "escape-key" })
        }
      >
        <PopoverContent
          anchor={cell()}
          align="start"
          sideOffset={0}
          ref={content}
          initialFocus={props.edit.editor ? firstField : "auto"}
          // `finish` moves the focus on to the next cell.
          finalFocus="none"
          aria-label={labels().editCell(getColumnTitle(props.column))}
          class="w-auto min-w-[max(var(--anchor-width),10rem)] p-0 text-start font-normal"
        >
          <Show
            when={props.edit.editor}
            fallback={
              <OptionsEditor
                column={props.column}
                options={props.edit.options ?? []}
                value={value()}
                typed={props.typed}
              />
            }
          >
            {(editor) =>
              untrack(editor)({
                get value() {
                  return value() as never
                },
                get row() {
                  return props.row.original as never
                },
                commit: (value) => finish({ write: { value } }),
                cancel: () => finish()
              })
            }
          </Show>
        </PopoverContent>
      </Popover>
    </>
  )
}

const GridCellPart = (props: DataGridCellPartProps) => {
  const cells = useContext(CellsContext)
  const grid = useDataGrid()
  const index = createMemo(() => cells.columnIndex(props.column.id))
  const popoverEdit = () => {
    const edit = props.column.columnDef.meta?.cellEdit
    return edit?.options || edit?.editor ? edit : undefined
  }
  return (
    <Show
      when={index() !== undefined}
      fallback={
        <td
          role="gridcell"
          data-slot="data-grid-cell"
          data-pinned={grid.pinnedSide(props.column) || undefined}
          style={props.style}
          class={props.class}
        >
          <div class="truncate">{props.children}</div>
        </td>
      }
    >
      <CellPart
        value={keyOf(props.row.id, props.column.id)}
        row={props.rowIndex}
        col={index() ?? 0}
        data-pinned={grid.pinnedSide(props.column) || undefined}
        style={props.style}
        class={cn(props.class, cellClass)}
      >
        {(state) => (
          <>
            {/* Truncates in here, since the frame reaches out of the cell. */}
            <div class="truncate">{props.children}</div>
            <Show when={state.editing}>
              <Show
                when={popoverEdit()}
                fallback={<TextEditor column={props.column} />}
              >
                {(edit) => (
                  <EditorPopover
                    row={props.row}
                    column={props.column}
                    edit={edit()}
                    typed={state.typed}
                  />
                )}
              </Show>
            </Show>
          </>
        )}
      </CellPart>
    </Show>
  )
}

type DataGridCellsProps = Omit<
  ComponentProps<"div">,
  "class" | "children" | "onSelect" | "style"
> & {
  class?: string
  children?: JSX.Element
  /** Receives every cell that an edit, a paste, a fill or a cut changes. */
  onCellsChange?: (changes: DataGridCellChange[]) => void
  /** Receives the selected rows and columns, or null for none. */
  onSelectionChange?: (selection: DataGridSelection | null) => void
  labels?: Partial<DataGridCellsLabels>
}

/**
 * Turns the cells of the grid inside it into a spreadsheet. A column becomes
 * writable with `cellEdit` in its `meta`.
 */
const DataGridCells = (props: DataGridCellsProps) => {
  const others = omit(
    props,
    "class",
    "children",
    "labels",
    "onCellsChange",
    "onSelectionChange"
  )
  const grid = useDataGrid()
  const center = useCenterRows()
  const rows = createMemo((): DataGridRowModel[] =>
    grid.layout.rowsPinnable
      ? [...grid.table.getTopRows(), ...center(), ...grid.table.getBottomRows()]
      : center()
  )
  const rowIds = createMemo(() => rows().map((row) => row.id))
  // Columns without data, such as a checkbox, keep their own controls.
  const columns = createMemo((): DataGridColumn[] =>
    [
      ...grid.table.getStartVisibleLeafColumns(),
      ...grid.table.getCenterVisibleLeafColumns(),
      ...grid.table.getEndVisibleLeafColumns()
    ].filter((column) => column.accessorFn)
  )
  const places = createMemo(
    () => new Map(columns().map((column, index) => [column.id, index]))
  )
  const labels = createMemo(() => ({ ...defaultLabels, ...props.labels }))

  const at = ({ row, col }: GridCell) => {
    const column = columns()[col]
    return {
      row: rows()[row],
      column,
      edit: column?.columnDef.meta?.cellEdit
    }
  }
  const editable = (cell: GridCell) => {
    const { row, edit } = at(cell)
    return !!row && !!edit && edit.editable?.(row.original as never) !== false
  }
  const read = (cell: GridCell) => {
    const { row, column, edit } = at(cell)
    if (!row || !column) return ""
    const value = row.getValue(column.id)
    return (
      edit?.format?.(value as never, row.original as never) ??
      String(value ?? "")
    )
  }
  const parse = (
    cell: GridCell,
    text: string | null,
    previous: unknown,
    known: (columnId: string) => unknown
  ) => {
    const { row, column, edit } = at(cell)
    if (text === null) {
      if (edit?.empty !== undefined || edit?.options) return edit.empty
      return typeof previous === "string" ? "" : null
    }
    if (edit?.parse) return edit.parse(text, row?.original as never)
    if (edit?.options)
      return edit.options.find(
        (option) => option.toLowerCase() === text.trim().toLowerCase()
      )
    // An empty cell takes what the rest of its column holds.
    if (typeof (previous ?? known(column!.id)) !== "number") return text
    const number = Number(text)
    return text.trim() && Number.isFinite(number) ? number : undefined
  }
  const write = (cells: CellWrite[]) => {
    let count = 0
    const changes: DataGridCellChange[] = []
    // The first value of each column, looked up once for the whole write.
    const firsts = new Map<string, unknown>()
    const known = (columnId: string) => {
      if (!firsts.has(columnId)) {
        const filled = rows().find(
          (row) => (row.getValue(columnId) ?? undefined) !== undefined
        )
        firsts.set(columnId, filled?.getValue(columnId))
      }
      return firsts.get(columnId)
    }
    for (const cell of cells) {
      if (!editable(cell)) continue
      const { row, column } = at(cell)
      const previousValue = row!.getValue(column!.id)
      const value =
        "value" in cell
          ? cell.value
          : parse(cell, cell.text, previousValue, known)
      if (value === undefined) continue
      count++
      if (!Object.is(value, previousValue))
        changes.push({
          rowId: row!.id,
          columnId: column!.id,
          value,
          previousValue
        })
    }
    if (changes.length) props.onCellsChange?.(changes)
    return count
  }
  let finish: FinishEdit = () => {}
  const context = {
    columnIndex: (id: string) => places().get(id),
    labels,
    finish: (options: Parameters<FinishEdit>[0]) => finish(options)
  }
  return (
    <CellsContext value={context}>
      <DataGridCellContext value={GridCellPart}>
        <CellsRoot
          {...others}
          rowIds={rowIds()}
          columnIds={columns().map((column) => column.id)}
          read={read}
          write={write}
          editable={editable}
          reveal={(cell) => {
            const column = columns()[cell.col]
            if (column) grid.reveal.current?.(cell.row, column.id)
          }}
          onSelect={(bounds) =>
            props.onSelectionChange?.(
              bounds && {
                rowIds: rows()
                  .slice(bounds.top, bounds.bottom + 1)
                  .map((row) => row.id),
                columnIds: columns()
                  .slice(bounds.left, bounds.right + 1)
                  .map((column) => column.id)
              }
            )
          }
          onReady={(next) => (finish = next)}
          labels={labels}
          class={cn("w-full outline-none", props.class)}
        >
          {props.children}
        </CellsRoot>
      </DataGridCellContext>
    </CellsContext>
  )
}

/**
 * Writes the changes into the rows, which stay the same objects where nothing
 * changed. For columns whose id is the key of their value.
 */
function applyCellChanges<TData extends object>(
  data: TData[],
  changes: DataGridCellChange[],
  getRowId: (row: TData) => string
): TData[] {
  // Row ids come from the data, so one may be named like a part of an object.
  const values = new Map<string, Record<string, unknown>>()
  for (const { rowId, columnId, value } of changes)
    values.set(rowId, { ...values.get(rowId), [columnId]: value })
  return data.map((row) => {
    const own = values.get(getRowId(row))
    return own ? { ...row, ...own } : row
  })
}

export {
  applyCellChanges,
  DataGridCells,
  fillBounds,
  type DataGridCellChange,
  type DataGridCellsLabels,
  type DataGridCellsProps,
  type DataGridSelection
}
