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
import { createParts } from "@ui-sdk/solid/primitive"
import {
  createContext,
  createMemo,
  createUniqueId,
  For,
  omit,
  Show,
  useContext
} from "solid-js"

import { cn } from "~/lib/utils"
import {
  DataGridCellContext,
  getColumnTitle,
  useCenterRows,
  useDataGrid,
  type DataGridCellPartProps,
  type DataGridColumn,
  type DataGridRowModel
} from "~/registry/ui/data-grid"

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

/** The text a cell receives, or null to clear it. */
type CellWrite = GridCell & { text: string | null }

type CellsOptions = {
  rows: number
  cols: number
  read: (cell: GridCell) => string
  /** Returns how many cells took their new text. */
  write: (cells: CellWrite[]) => number
  editable: (cell: GridCell) => boolean
  reveal: (cell: GridCell) => void
  onSelect: (bounds: CellBounds | null) => void
  labels: () => DataGridCellsLabels
}

type CellsState = {
  active: GridCell | null
  range: CellRange | null
  /** The cells that a fill in progress reaches. */
  fill: CellRange | null
  editing: string | null
  invalid: boolean
}

const keyOf = ({ row, col }: GridCell) => `${row}:${col}`
const cellOf = (key: string): GridCell => {
  const [row = 0, col = 0] = key.split(":").map(Number)
  return { row, col }
}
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
    rows: "number",
    cols: "number",
    read: "callback",
    write: "callback",
    editable: "callback",
    reveal: "callback",
    onSelect: "callback",
    labels: "callback"
  },
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Types the options.
  state: (_options: CellsOptions): CellsState => ({
    active: null,
    range: null,
    fill: null,
    editing: null,
    invalid: false
  }),
  api: (context) => {
    const { store } = context
    const options = () => context.options()
    const shared = {
      rows: () => options().rows,
      cols: () => options().cols,
      reveal: (cell: GridCell) => options().reveal(cell)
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
    // A filter or another page can take away the cells that were selected.
    context.onOptions(({ rows, cols }) => {
      const { active, range } = store.get()
      const gone = (cell?: GridCell | null) =>
        !!cell && (cell.row >= rows || cell.col >= cols)
      if (gone(active) || gone(range?.anchor) || gone(range?.end))
        store.set({ active: null, range: null, editing: null })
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
          bottom: Math.min(top + height, options().rows) - 1,
          right: Math.min(left + width, options().cols) - 1
        }
        write(
          cellsIn(target).flatMap((cell) => {
            const row = source[(cell.row - top) % source.length]!
            const text = row[(cell.col - left) % row.length]
            return text === undefined ? [] : { ...cell, text }
          })
        )
        if (height * width > 1) range.select(rangeOf(target))
      },
      /** Repeats the selected block over the cells around it. */
      fill(target: CellBounds) {
        const source = bounds()
        if (!source) return
        const height = source.bottom - source.top + 1
        const width = source.right - source.left + 1
        write(
          cellsIn(target)
            .filter((cell) => !range.contains(store.get(), cell))
            .map((cell) => ({
              ...cell,
              text: options().read({
                row: source.top + wrap(cell.row - source.top, height),
                col: source.left + wrap(cell.col - source.left, width)
              })
            }))
        )
        range.select(rangeOf(target))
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
        if (edit.keydown(event, keyOf(cell))) {
          store.set({ invalid: false })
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
        const cell = grid.active()
        if (!edit.inputKeydown(event) || !cell) return
        event.stopPropagation()
        if (event.key === "Enter")
          grid.focus({ ...cell, row: cell.row + (event.shiftKey ? -1 : 1) })
        if (event.key === "Tab")
          grid.focus({ ...cell, col: cell.col + (event.shiftKey ? -1 : 1) })
      }
    }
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
          if (
            focused !== el &&
            !(el.contains(focused) && api.grid.placeOf(focused))
          )
            return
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
    cell: slot<GridCell & { value: string }, { editing: boolean }>({
      props: { value: "string", row: "number", col: "number" },
      selects: selects({
        active: byCell,
        range: byCellRange,
        fill: byCellRange,
        editing: ({ props }) => [keyOf(props)],
        invalid: []
      }),
      state: (state, { props }) => ({
        editing: state.editing === keyOf(props)
      }),
      attrs: (state, { props, api }) => {
        const block = api.range.bounds(state)
        const editable = api.editable(props)
        const { top, left, bottom, right } = state.fill
          ? {
              top: Math.min(state.fill.anchor.row, state.fill.end.row),
              left: Math.min(state.fill.anchor.col, state.fill.end.col),
              bottom: Math.max(state.fill.anchor.row, state.fill.end.row),
              right: Math.max(state.fill.anchor.col, state.fill.end.col)
            }
          : { top: 0, left: 0, bottom: -1, right: -1 }
        return {
          role: "gridcell",
          tabindex: api.grid.tabIndex(state, props),
          "aria-readonly": editable ? undefined : "true",
          "data-active": api.grid.isActive(state, props) ? "" : undefined,
          "data-filling":
            props.row >= top &&
            props.row <= bottom &&
            props.col >= left &&
            props.col <= right
              ? ""
              : undefined,
          "data-fill-handle":
            editable &&
            state.editing !== keyOf(props) &&
            block?.bottom === props.row &&
            block.right === props.col
              ? ""
              : undefined,
          ...api.range.cellAttrs(state, props)
        }
      },
      on: {
        keydown: (event, { el, api, props }) => {
          if (event.target === el) api.keydown(event, props)
        },
        pointerdown: (event, { el, api, props, store }) => {
          if (event.button || !el || store.get().editing === keyOf(props))
            return
          if (api.onHandle(event, el)) api.dragFill(event, el)
          // A finger scrolls the grid, so it selects with a tap instead.
          else if (event.pointerType !== "touch")
            api.range.pointerdown(event, props)
        },
        click: (event, { api, props, store }) => {
          if (store.get().editing === keyOf(props)) return
          if ((event as PointerEvent).pointerType !== "touch") return
          api.grid.focus(props, { reason: "item-press", event })
          api.range.select(null)
        },
        dblclick: (event, { api, props, store }) => {
          if (api.edit.dblclick(event, keyOf(props)))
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
        focusout: (event, { api }) => {
          if (!api.edit.end("focus-out", event)) api.edit.cancel()
        }
      },
      bind: (el, { api }) => api.edit.bindInput(el as HTMLInputElement)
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
}>()

const cellClass =
  "relative cursor-cell outline-none select-none data-active:z-[5] data-pinned:data-active:z-10 data-selected:bg-primary/10 data-filling:bg-primary/5 data-pinned:data-selected:bg-[color-mix(in_oklab,var(--primary)_10%,var(--data-grid-surface))] before:pointer-events-none before:absolute before:inset-0 before:border-primary data-active:before:border-2 data-[range-edge~=bottom]:before:border-b data-[range-edge~=left]:before:border-s data-[range-edge~=right]:before:border-e data-[range-edge~=top]:before:border-t data-fill-handle:after:absolute data-fill-handle:after:end-0 data-fill-handle:after:bottom-0 data-fill-handle:after:size-1.5 data-fill-handle:after:cursor-crosshair data-fill-handle:after:bg-primary"

const CellEditor = (props: { column: DataGridColumn }) => {
  const { labels } = useContext(CellsContext)
  const id = createUniqueId()
  const options = () => props.column.columnDef.meta?.cellEdit?.options
  return (
    <>
      <CellInput
        aria-label={labels().editCell(getColumnTitle(props.column))}
        autocomplete="off"
        list={options() && id}
        class="absolute inset-0 z-10 size-full bg-background px-2 [text-align:inherit] text-foreground outline-2 -outline-offset-2 outline-primary aria-invalid:outline-destructive"
      />
      <Show when={options()}>
        {(choices) => (
          <datalist id={id}>
            <For each={choices()}>{(choice) => <option value={choice} />}</For>
          </datalist>
        )}
      </Show>
    </>
  )
}

const GridCellPart = (props: DataGridCellPartProps) => {
  const cells = useContext(CellsContext)
  const index = createMemo(() => cells.columnIndex(props.column.id))
  return (
    <Show
      when={index() !== undefined}
      fallback={
        <td
          role="gridcell"
          data-slot="data-grid-cell"
          data-pinned={props.column.getIsPinned() || undefined}
          style={props.style}
          class={props.class}
        >
          {props.children}
        </td>
      }
    >
      <CellPart
        value={keyOf({ row: props.rowIndex, col: index() ?? 0 })}
        row={props.rowIndex}
        col={index() ?? 0}
        data-pinned={props.column.getIsPinned() || undefined}
        style={props.style}
        class={cn(props.class, cellClass)}
      >
        {(state) => (
          <Show when={state.editing} fallback={props.children}>
            <CellEditor column={props.column} />
          </Show>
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
  const parse = (cell: GridCell, text: string | null, previous: unknown) => {
    const { row, edit } = at(cell)
    if (text === null) {
      if (edit?.empty !== undefined || edit?.options) return edit.empty
      return typeof previous === "string" ? "" : null
    }
    if (edit?.parse) return edit.parse(text, row?.original as never)
    if (edit?.options)
      return edit.options.find(
        (option) => option.toLowerCase() === text.trim().toLowerCase()
      )
    if (typeof previous !== "number") return text
    const number = Number(text)
    return text.trim() && Number.isFinite(number) ? number : undefined
  }
  const write = (cells: CellWrite[]) => {
    let count = 0
    const changes: DataGridCellChange[] = []
    for (const cell of cells) {
      if (!editable(cell)) continue
      const { row, column } = at(cell)
      const previousValue = row!.getValue(column!.id)
      const value = parse(cell, cell.text, previousValue)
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
  return (
    <CellsContext value={{ columnIndex: (id) => places().get(id), labels }}>
      <DataGridCellContext value={GridCellPart}>
        <CellsRoot
          {...others}
          rows={rows().length}
          cols={columns().length}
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
  const values: Record<string, Record<string, unknown>> = {}
  for (const { rowId, columnId, value } of changes)
    (values[rowId] ??= {})[columnId] = value
  return data.map((row) => {
    const own = values[getRowId(row)]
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
