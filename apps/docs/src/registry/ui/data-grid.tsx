// Names and options follow ReUI's Data Grid (https://reui.io), MIT License, Copyright (c) 2025 Keenthemes Inc.
// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import {
  columnFacetingFeature,
  columnFilteringFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createExpandedRowModel,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  FlexRender,
  globalFilteringFeature,
  metaHelper,
  rowExpandingFeature,
  rowPaginationFeature,
  rowPinningFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  type Cell,
  type Column,
  type Header,
  type Row,
  type RowData,
  type Table,
  type TableFeatures
} from "@tanstack/solid-table"
import {
  bindDrag,
  createChange,
  createReorder,
  definePrimitive,
  isRTL,
  type ChangeDetails,
  type ReorderDraft,
  type ReorderOrientation,
  type ReorderReason
} from "@ui-sdk/core"
import { createParts } from "@ui-sdk/solid/primitive"
import {
  children,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  omit,
  onCleanup,
  onSettled,
  Repeat,
  Show,
  useContext,
  type Accessor,
  type Component
} from "solid-js"

import { cn } from "~/lib/utils"
import { Button } from "~/registry/ui/button"
import { Checkbox } from "~/registry/ui/checkbox"
import {
  ScrollAreaContent,
  ScrollAreaRoot,
  ScrollAreaViewport,
  ScrollBar
} from "~/registry/ui/scroll-area"
import { Skeleton } from "~/registry/ui/skeleton"
import { Spinner } from "~/registry/ui/spinner"

type DataGridColumnMeta = {
  /** Names the column in menus and for screen readers. Defaults to a string `header`, then the id. */
  title?: string
  /** Shows before the title in `DataGridColumnHeader` and the column lists. */
  icon?: () => JSX.Element
  align?: "start" | "center" | "end"
  headerClass?: string
  cellClass?: string
  /** What a cell shows while the grid loads. */
  skeleton?: () => JSX.Element
  /** Makes the column writable inside `DataGridCells`. */
  cellEdit?: DataGridCellEdit
}

type DataGridCellEdit = {
  /** Whether a row's cell can change. Defaults to true. */
  editable?: (row: never) => boolean
  /** Turns typed, pasted or filled text into a value. Return undefined to refuse it. By default a number stays a number. */
  parse?: (text: string, row: never) => unknown
  /** Turns a value into the text that is copied and edited. */
  format?: (value: never, row: never) => string
  /** What clearing a cell writes. Defaults to an empty string for text, else null. A cell with `options` keeps its value without it. */
  empty?: unknown
  /** The only texts the cell takes. Editing it opens a list to pick from. */
  options?: string[]
  /** Replaces the text input by an editor in a popover, such as a calendar. */
  editor?: (props: DataGridCellEditorProps) => JSX.Element
}

type DataGridCellEditorProps = {
  value: never
  row: never
  /** Writes a value as it is, without `parse`. */
  commit: (value: unknown) => void
  cancel: () => void
}

/** Every TanStack Table feature the grid uses. Spread it into `tableFeatures` to add your own. */
const dataGridFeatures = tableFeatures({
  columnVisibilityFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnResizingFeature,
  columnFilteringFeature,
  columnFacetingFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowExpandingFeature,
  rowPinningFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  sortFns,
  filterFns,
  columnMeta: metaHelper<DataGridColumnMeta>()
})

type DataGridFeatures = typeof dataGridFeatures

// The grid never looks into a row, and the generics of TanStack Table are
// invariant, so the parts share this one widened view of the table.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyData = any
type DataGridInstance = Table<DataGridFeatures, AnyData>
type DataGridColumn = Column<DataGridFeatures, AnyData, unknown>
type DataGridRowModel = Row<DataGridFeatures, AnyData>

type DataGridLayout = {
  /** Smaller cells. */
  dense?: boolean
  /** Lines between columns. */
  cellBorder?: boolean
  /** Lines between rows. Without them the rows are rounded. Defaults to true. */
  rowBorder?: boolean
  /** Tints every other row. Its rows are rounded and have no lines, unless `cellBorder` is on. */
  striped?: boolean
  headerBackground?: boolean
  /** Keeps the header in view while `DataGridContainer` scrolls. */
  headerSticky?: boolean
  /** `fixed` follows the column sizes, `auto` the content. Defaults to `fixed`. */
  width?: "fixed" | "auto"
  columnsResizable?: boolean
  columnsPinnable?: boolean
  /** Adds Move to the column menu. */
  columnsMovable?: boolean
  /** Adds a handle to each header to drag its column. */
  columnsDraggable?: boolean
  /** Adds the list of columns to the column menu. */
  columnsVisibility?: boolean
  rowsPinnable?: boolean
}

const defaultLabels = {
  empty: "No results.",
  loading: "Loading...",
  allRowsLoaded: "All records loaded",
  sortAscending: "Asc",
  sortDescending: "Desc",
  pinStart: "Pin to Start",
  pinEnd: "Pin to End",
  unpinColumn: (column: string) => `Unpin ${column}`,
  moveStart: "Move to Start",
  moveEnd: "Move to End",
  columns: "Columns",
  toggleColumns: "Toggle Columns",
  resizeColumn: (column: string) => `Resize ${column}`,
  dragColumn: (column: string) => `Move ${column}`,
  dragHint: "Press Space to pick up, the arrow keys to move and Space to drop.",
  selectAll: "Select all rows",
  selectRow: "Select row",
  expandRow: "Expand row",
  collapseRow: "Collapse row",
  pinRow: "Pin row to top",
  unpinRow: "Unpin row",
  dragRow: "Move row",
  dragUnavailable: "This row cannot be moved",
  pagination: "Pagination",
  rowsPerPage: "Rows per page",
  pageInfo: (from: number, to: number, total: number) =>
    `${from} - ${to} of ${total}`,
  previousPage: "Go to previous page",
  nextPage: "Go to next page",
  goToPage: (page: number) => `Go to page ${page}`,
  selectedCount: (count: number) => `${count} selected`,
  clearSelection: "Clear",
  searchOptions: "Search...",
  noOptions: "No options found.",
  clearFilter: "Clear Filters"
}

type DataGridLabels = typeof defaultLabels

type DataGridContextValue = {
  readonly table: DataGridInstance
  readonly layout: DataGridLayout
  readonly labels: DataGridLabels
  readonly isLoading: boolean
  readonly emptyMessage: JSX.Element
  readonly expandedContent: ((row: AnyData) => JSX.Element) | undefined
  readonly rowClass: ((row: AnyData) => string | undefined) | undefined
  readonly onRowClick: ((row: AnyData) => void) | undefined
  readonly onRowOrderChange: ((ids: string[]) => void) | undefined
  scroller: Accessor<HTMLElement | null>
  setScroller: (element: HTMLElement) => void
  /** Moves the focus to the scrolling box, for a control that goes away. */
  focusScroller: () => void
  headerHeight: Accessor<number>
  setHeaderHeight: (height: number) => void
  /** How tall the rows are that stay at the top and at the bottom. */
  pinnedRowsHeight: Accessor<{ top: number; bottom: number }>
  setPinnedRowsHeight: (side: "top" | "bottom", height: number) => void
  /** The side a column sticks to. None sticks while they would fill most of a narrow grid. */
  pinnedSide: (column: DataGridColumn) => "start" | "end" | false
  /** How wide the columns are that stick to a side. */
  pinnedSize: (side: "start" | "end") => number
  /** Where the line stands that shows the new edge of a column being resized. */
  guide: Accessor<ResizeGuide | null>
  setGuide: (guide: ResizeGuide | null) => void
  /** Scrolls a cell into view that a virtual table may not have rendered. */
  reveal: { current: ((row: number, columnId: string) => void) | null }
}

/** `x` counts in pixels from the left edge of the container. */
type ResizeGuide = { columnId: string; x: number }

const DataGridContext = createContext<DataGridContextValue>()

/** The table, layout and labels of the grid around a component. */
const useDataGrid = () => useContext(DataGridContext)

// The columns a table renders: the pinned ones, and those in between that a
// column window lets through, with the widths it leaves out on either side.
type DataGridView = {
  start: Accessor<DataGridColumn[]>
  center: Accessor<DataGridColumn[]>
  end: Accessor<DataGridColumn[]>
  before: Accessor<number>
  after: Accessor<number>
}

const DataGridViewContext = createContext<DataGridView>()

type DataGridCellPartProps = {
  row: DataGridRowModel
  column: DataGridColumn
  rowIndex: number
  class: string
  style: JSX.CSSProperties
  children: JSX.Element
}

/** Lets a wrapper such as `DataGridCells` render the body cells its own way. */
const DataGridCellContext =
  createContext<Component<DataGridCellPartProps> | null>(null)

function getColumnTitle(column: Column<DataGridFeatures, AnyData, unknown>) {
  const { header, meta } = column.columnDef
  return meta?.title ?? (typeof header === "string" ? header : column.id)
}

/** Focuses what `selector` finds in the grid around `from`, once a move has rendered it anew. */
function refocus(from: EventTarget | null, selector: string) {
  const grid = (from as Element | null)?.closest("[data-slot=data-grid]")
  requestAnimationFrame(() =>
    grid?.querySelector<HTMLElement>(selector)?.focus()
  )
}

const alignment = {
  start: "text-start",
  center: "text-center",
  end: "text-end"
}

function alignClass(column: DataGridColumn) {
  const align = column.columnDef.meta?.align
  return align && alignment[align]
}

function pinnedStyle(
  column: DataGridColumn,
  grid: DataGridContextValue
): JSX.CSSProperties {
  const side = grid.pinnedSide(column)
  if (side === "start")
    return { "inset-inline-start": `${column.getStart("start")}px` }
  if (side === "end")
    return { "inset-inline-end": `${column.getAfter("end")}px` }
  return {}
}

// Every style shares these sizes, so a row is as high in each of them.
const cellBase =
  "text-start align-middle whitespace-nowrap data-pinned:sticky data-pinned:z-10 [&:has([role=checkbox])]:pe-0"
const headSize = (dense?: boolean) => (dense ? "h-8 px-2" : "h-10 px-3")
const cellSize = (dense?: boolean) => (dense ? "px-2 py-1.5" : "px-3 py-2")

// A row names its color in `--data-grid-row` and its cells paint it, so pinned
// cells stay opaque and Firefox rounds the row too.
const rowColor =
  "[--data-grid-row:color-mix(in_oklab,var(--muted)_var(--data-grid-tint),var(--data-grid-surface))]"
const cellColor =
  "bg-(--data-grid-row) transition-colors data-pinned:bg-[var(--data-grid-row,var(--data-grid-surface))]"

/** Whether rows have round ends instead of lines between them. */
const isRounded = ({ cellBorder, rowBorder, striped }: DataGridLayout) =>
  !cellBorder && (!!striped || rowBorder === false)

const roundedClass =
  "first:rounded-s-(--data-grid-radius) last:rounded-e-(--data-grid-radius)"

/** The lines beside a column. Each boundary between two columns has one at most. */
function edgeClass(column: DataGridColumn, grid: DataGridContextValue) {
  const { cellBorder } = grid.layout
  const side = grid.pinnedSide(column)
  if (side === "start")
    return (cellBorder || column.getIsLastColumn("start")) && "border-e"
  if (side === "end")
    return cn(
      column.getIsFirstColumn("end") && "border-s",
      cellBorder && !column.getIsLastColumn("end") && "border-e"
    )
  // The first column that sticks to the end draws the line before it.
  const place = grid.pinnedSize("end") ? "center" : undefined
  return cellBorder && !column.getIsLastColumn(place) && "border-e"
}

/** What body and footer cells of a column have in common. */
const columnCellClass = (column: DataGridColumn, grid: DataGridContextValue) =>
  cn(
    cellBase,
    cellSize(grid.layout.dense),
    edgeClass(column, grid),
    alignClass(column)
  )

// MARK: Reordering

type OrderOptions = {
  value: string[]
  onValueChange?:
    | ((value: string[], details: ChangeDetails<ReorderReason>) => void)
    | undefined
  orientation: ReorderOrientation
  label?: ((key: string) => string | undefined) | undefined
}

type OrderState = {
  value: string[]
  orientation: ReorderOrientation
  draft: ReorderDraft | null
}

const configureOrder = (options: OrderOptions) => ({
  value: options.value,
  orientation: options.orientation
})

// One definition for both axes: the table orders its headers, the body its rows.
const defineOrder = (name: string) =>
  definePrimitive({
    name,
    options: {
      value: "list",
      onValueChange: "callback",
      orientation: "string",
      label: "callback"
    },
    controlled: ["value"],
    state: (options: OrderOptions): OrderState => ({
      ...configureOrder(options),
      draft: null
    }),
    sync: configureOrder,
    api: (context) => {
      const change = createChange(context)
      return {
        reorder: createReorder(context, {
          slot: "item",
          key: "value",
          draft: "draft",
          orientation: () => context.store.get().orientation,
          label: (key) => context.options().label?.(key),
          set: (value, details) => change("value", value, details)
        })
      }
    },
    slots: (slot) => ({
      root: slot<object, { order: string[] }>({
        state: (state, { api }) => ({ order: api.reorder.order(state) })
      }),
      item: slot<{ value: string }>({
        props: { value: "string" },
        attrs: (state, { api, key }) => ({
          "data-dragging": api.reorder.dragging(state, key) ? "" : undefined,
          "data-moving": api.reorder.moving(state, key) ? "" : undefined
        }),
        bind: (el, part) => part.api.reorder.bind(el, part)
      }),
      handle: slot<{ value: string }>({
        props: { value: "string" },
        attrs: () => ({ type: "button" }),
        on: {
          keydown: (event, { api, key }) => api.reorder.keydown(event, key),
          pointerdown: (event, { api, key }) =>
            api.reorder.pointerdown(event, key)
        }
      })
    })
  })

const {
  Root: SortableTable,
  Item: SortableHead,
  Handle: ColumnHandlePart
} = createParts(defineOrder("data-grid-table"), {
  root: "table",
  item: "th",
  handle: "button"
})

const {
  Root: SortableBody,
  Item: SortableRow,
  Handle: RowHandlePart
} = createParts(defineOrder("data-grid-body"), {
  root: "tbody",
  item: "tr",
  handle: "button"
})

const handleClass =
  "cn-sortable-handle inline-flex shrink-0 border border-transparent focus-visible:border-ring cursor-grab touch-none items-center text-muted-foreground outline-none select-none"

const GripIcon = (props: { class?: string }) => (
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
    class={props.class}
  >
    <circle cx="9" cy="12" r="1" />
    <circle cx="9" cy="5" r="1" />
    <circle cx="9" cy="19" r="1" />
    <circle cx="15" cy="12" r="1" />
    <circle cx="15" cy="5" r="1" />
    <circle cx="15" cy="19" r="1" />
  </svg>
)

// MARK: Root

type DataGridProps<
  TFeatures extends TableFeatures,
  TData extends RowData
> = Omit<ComponentProps<"div">, "class"> & {
  class?: string
  /** A table created with `dataGridFeatures`, or features that extend them. */
  table: Table<TFeatures, TData>
  tableLayout?: DataGridLayout
  labels?: Partial<DataGridLabels>
  /** Shows skeleton rows, or dims the rows already there. */
  isLoading?: boolean
  emptyMessage?: JSX.Element
  /** What an expanded row shows below it. */
  expandedContent?: (row: TData) => JSX.Element
  rowClass?: (row: TData) => string | undefined
  /** Runs on a click that no control in the row takes. */
  onRowClick?: (row: TData) => void
  /** Receives the row ids in their new order. Needed for `DataGridRowHandle`. */
  onRowOrderChange?: (ids: string[]) => void
}

const DataGrid = <TFeatures extends TableFeatures, TData extends RowData>(
  props: DataGridProps<TFeatures, TData>
) => {
  const others = omit(
    props,
    "class",
    "emptyMessage",
    "expandedContent",
    "isLoading",
    "labels",
    "onRowClick",
    "onRowOrderChange",
    "rowClass",
    "table",
    "tableLayout"
  )
  const [scroller, setScroller] = createSignal<HTMLElement | null>(null, {
    ownedWrite: true
  })
  const [headerHeight, setHeaderHeight] = createSignal(0)
  const [pinnedRowsHeight, setPinnedRowsHeight] = createSignal(
    { top: 0, bottom: 0 },
    { ownedWrite: true }
  )
  const [guide, setGuide] = createSignal<ResizeGuide | null>(null)
  const [width, setWidth] = createSignal(0)
  createEffect(scroller, (element) => {
    if (!element) return
    const observer = new ResizeObserver(() => setWidth(element.clientWidth))
    observer.observe(element)
    return () => observer.disconnect()
  })
  const labels = createMemo(() => ({ ...defaultLabels, ...props.labels }))
  const context: DataGridContextValue = {
    get table() {
      return props.table as unknown as DataGridInstance
    },
    get layout() {
      return props.tableLayout ?? {}
    },
    get labels() {
      return labels()
    },
    get isLoading() {
      return props.isLoading ?? false
    },
    get emptyMessage() {
      return props.emptyMessage ?? labels().empty
    },
    get expandedContent() {
      return props.expandedContent
    },
    get rowClass() {
      return props.rowClass
    },
    get onRowClick() {
      return props.onRowClick
    },
    get onRowOrderChange() {
      return props.onRowOrderChange
    },
    scroller,
    setScroller,
    focusScroller() {
      const element = scroller()
      if (!element) return
      if (!element.hasAttribute("tabindex")) {
        element.tabIndex = -1
        const restore = () => element.removeAttribute("tabindex")
        element.addEventListener("blur", restore, { once: true })
      }
      element.focus({ preventScroll: true })
    },
    headerHeight,
    setHeaderHeight,
    pinnedRowsHeight,
    setPinnedRowsHeight: (side, height) =>
      setPinnedRowsHeight((heights) => ({ ...heights, [side]: height })),
    pinnedSide: (column) => canStick() && column.getIsPinned(),
    pinnedSize: (side) => (canStick() ? pinned()[side] : 0),
    guide,
    setGuide,
    reveal: { current: null }
  }
  const pinned = createMemo(() => ({
    start: context.table.getStartTotalSize(),
    end: context.table.getEndTotalSize()
  }))
  const canStick = createMemo(
    () => !width() || pinned().start + pinned().end <= width() * 0.6
  )
  return (
    <DataGridContext value={context}>
      <div
        data-slot="data-grid"
        {...others}
        class={cn(
          "cn-data-grid flex w-full min-w-0 flex-col gap-2.5",
          props.class
        )}
      />
    </DataGridContext>
  )
}

/**
 * The box that scrolls. Give it a `max-h-*` class for a sticky header or
 * virtual rows. Inside a `Card` it takes the color of the card.
 */
const DataGridContainer = (props: ComponentProps<typeof ScrollAreaRoot>) => {
  const grid = useDataGrid()
  const others = omit(props, "children", "class")
  const refetching = () =>
    grid.isLoading && grid.table.getRowModel().rows.length > 0
  const stickyTop = () =>
    grid.pinnedRowsHeight().top +
    (grid.layout.headerSticky ? grid.headerHeight() : 0)
  return (
    <ScrollAreaRoot
      type="auto"
      {...others}
      render={(part) => <div {...part} data-slot="data-grid-container" />}
      class={cn(
        "isolate flex w-full flex-col overflow-hidden",
        // The header and the pinned cells would cover a ring of the viewport.
        "after:pointer-events-none after:absolute after:inset-0 after:z-40 after:rounded-[inherit] after:ring-ring/50 after:ring-inset has-[>[data-slot=data-grid-viewport]:focus-visible]:after:ring-3",
        "[--data-grid-surface:var(--background)] in-data-[slot=card]:[--data-grid-surface:var(--card)]",
        props.class
      )}
    >
      <ScrollAreaViewport
        render={(part) => <div {...part} data-slot="data-grid-viewport" />}
        ref={grid.setScroller}
        style={{
          "scroll-padding-block": `${stickyTop()}px ${grid.pinnedRowsHeight().bottom}px`,
          "scroll-padding-inline": `${grid.pinnedSize("start")}px ${grid.pinnedSize("end")}px`
        }}
        // The browser counts what lies under a pinned column as in view.
        onFocusIn={(event) => {
          const target = event.target as Element
          const popup = target.closest("[popover],dialog")
          if (
            target !== event.currentTarget &&
            !(popup && event.currentTarget.contains(popup)) &&
            target.matches(":focus-visible") &&
            !target.closest("[data-pinned]")
          )
            target.scrollIntoView({ block: "nearest", inline: "nearest" })
        }}
        class="@container h-auto min-h-0 flex-auto focus-visible:ring-0"
      >
        <ScrollAreaContent>{props.children}</ScrollAreaContent>
      </ScrollAreaViewport>
      {/* Pinned cells and headers are layers too, so the scrollbar lies above them. */}
      <ScrollBar
        class="z-40 data-[orientation=vertical]:h-auto"
        // Stays between the round corners, the header and the other scrollbar.
        style={{
          "margin-top": grid.layout.headerSticky
            ? `${grid.headerHeight()}px`
            : "var(--data-grid-radius)",
          "margin-bottom":
            "max(var(--data-grid-radius) - var(--scroll-area-corner-height, 0px), 0px)"
        }}
      />
      {/* Takes a line of its own, so it never covers the last row. */}
      <ScrollBar
        orientation="horizontal"
        class="static! shrink-0"
        style={{
          "margin-inline": `max(${grid.pinnedSize("start")}px, var(--data-grid-radius)) max(${grid.pinnedSize("end")}px, var(--data-grid-radius))`
        }}
      />
      <Show when={grid.guide()}>
        {(guide) => (
          <div
            aria-hidden="true"
            data-slot="data-grid-resize-guide"
            class="pointer-events-none absolute inset-y-0 left-0 z-40 w-px bg-primary/85"
            style={{ translate: `${guide().x}px` }}
          >
            <div
              class="-ms-0.5 w-[5px] rounded-b-[min(var(--data-grid-control-radius),4px)] bg-primary shadow-xs"
              style={{ height: `${grid.headerHeight()}px` }}
            />
          </div>
        )}
      </Show>
      <Show when={refetching()}>
        <div
          role="status"
          class="absolute start-1/2 top-1/2 z-40 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-(--data-grid-radius) border bg-card px-4 py-2 text-sm font-medium text-muted-foreground rtl:translate-x-1/2"
        >
          <Spinner
            aria-hidden="true"
            role={undefined}
            class="size-5 opacity-60"
          />
          {grid.labels.loading}
        </div>
      </Show>
    </ScrollAreaRoot>
  )
}

// MARK: Table

// Fills the free width beside the columns, and the place of columns that a
// column window leaves out.
const FillerCell = (props: { class?: string | false | undefined }) => {
  const grid = useDataGrid()
  return (
    <td
      aria-hidden="true"
      class={cn(
        "bg-(--data-grid-row) p-0 transition-colors",
        isRounded(grid.layout) && roundedClass,
        props.class
      )}
    />
  )
}

// Renders something for each column in view, and for the space around them.
const DataGridColumns = (props: {
  column: (column: DataGridColumn) => JSX.Element
  gap?: (width: number | undefined) => JSX.Element
}) => {
  const grid = useDataGrid()
  const view = useContext(DataGridViewContext)
  const gap = (width?: number) => props.gap?.(width) ?? <FillerCell />
  return (
    <>
      <For each={view.start()}>{(column) => props.column(column)}</For>
      <Show when={view.before()}>{gap(view.before())}</Show>
      <For each={view.center()}>{(column) => props.column(column)}</For>
      <Show when={view.after()}>{gap(view.after())}</Show>
      {/* Takes the free width, so a resized column keeps the size it was given. */}
      <Show when={grid.layout.columnsResizable}>{gap()}</Show>
      <For each={view.end()}>{(column) => props.column(column)}</For>
    </>
  )
}

const useColumnCount = () => {
  const grid = useDataGrid()
  const view = useContext(DataGridViewContext)
  return () =>
    view.start().length +
    view.center().length +
    view.end().length +
    (view.before() ? 1 : 0) +
    (view.after() ? 1 : 0) +
    (grid.layout.columnsResizable ? 1 : 0)
}

const DataGridResizeHandle = (props: {
  header: Header<DataGridFeatures, AnyData, unknown>
}) => {
  const grid = useDataGrid()
  let stop: (() => void) | undefined
  onCleanup(() => {
    stop?.()
    if (stop) grid.setGuide(null)
  })
  const column = () => props.header.column
  // TanStack Table's own minimum of 20 pixels leaves no room for a title.
  const minSize = () => {
    const { minSize = 0, size = 60 } = column().columnDef
    return Math.max(minSize, Math.min(size, 60))
  }
  const clamp = (size: number) => {
    const { maxSize = Number.MAX_SAFE_INTEGER } = column().columnDef
    return Math.min(maxSize, Math.max(minSize(), size))
  }
  const resize = (size: number) => {
    const { id } = column()
    grid.table.setColumnSizing((sizing) => ({ ...sizing, [id]: size }))
  }
  // An end-pinned column grows away from the edge it sticks to.
  const atStart = () => grid.pinnedSide(column()) === "end"
  const drag = (event: PointerEvent & { currentTarget: HTMLElement }) => {
    if (event.button || !event.isPrimary) return
    event.preventDefault()
    const el = event.currentTarget
    const columnId = column().id
    const startSize = column().getSize()
    const sign = isRTL(el) === atStart() ? 1 : -1
    const edge = el.closest("th")!.getBoundingClientRect()
    const root = el.closest("[data-slot=data-grid-container]")
    const line =
      (sign > 0 ? edge.right : edge.left) -
      (root?.getBoundingClientRect().left ?? 0)
    let size = startSize
    const show = () =>
      grid.setGuide({ columnId, x: line + sign * (size - startSize) })
    show()
    stop = bindDrag(el, event, {
      cancelOnEscape: true,
      onMove: ({ x }) => {
        size = clamp(startSize + sign * (x - event.clientX))
        show()
      },
      onEnd: (_event, canceled) => {
        stop = undefined
        grid.setGuide(null)
        if (!canceled && size !== startSize) resize(size)
      }
    })
  }
  // The line of the column is enough where there is one.
  const isQuiet = () =>
    grid.layout.cellBorder ||
    grid.pinnedSide(column()) ||
    column().getIsLastColumn("center")
  return (
    <div
      data-slot="data-grid-resize-handle"
      role="separator"
      aria-orientation="vertical"
      aria-label={grid.labels.resizeColumn(getColumnTitle(column()))}
      aria-valuenow={column().getSize()}
      aria-valuemin={minSize()}
      aria-valuemax={column().columnDef.maxSize ?? 1000}
      tabindex="0"
      onPointerDown={drag}
      onDblClick={() => column().resetSize()}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
        event.preventDefault()
        const step = event.shiftKey ? 50 : 10
        const forward =
          (event.key === "ArrowRight") !== isRTL(event.currentTarget)
        resize(clamp(column().getSize() + (forward ? step : -step)))
      }}
      class={cn(
        "absolute inset-y-0 z-10 flex cursor-col-resize touch-none justify-center outline-none select-none after:w-px after:bg-border hover:after:w-0.5 hover:after:bg-ring focus-visible:after:w-0.5 focus-visible:after:bg-ring",
        isQuiet() && "not-hover:not-focus-visible:after:bg-transparent",
        grid.layout.dense ? "w-3" : "w-5",
        atStart()
          ? grid.layout.dense
            ? "-start-1.5"
            : "-start-2.5"
          : column().getIsLastColumn()
            ? "end-0 justify-end"
            : grid.layout.dense
              ? "-end-1.5"
              : "-end-2.5"
      )}
    />
  )
}

type HeadCell = {
  header: Header<DataGridFeatures, AnyData, unknown>
  colSpan: number
  rowSpan: number
}

const DataGridHead = (props: { cell: HeadCell; sortable: boolean }) => {
  const grid = useDataGrid()
  const column = () => props.cell.header.column
  const isLeaf = () => !column().columns.length
  const draggable = () => props.sortable && !column().getIsPinned()
  const attributes = {
    get scope() {
      return isLeaf() ? "col" : "colgroup"
    },
    get colspan() {
      return props.cell.colSpan > 1 ? props.cell.colSpan : undefined
    },
    get rowspan() {
      return props.cell.rowSpan > 1 ? props.cell.rowSpan : undefined
    },
    get "aria-sort"() {
      if (!isLeaf() || !column().getCanSort()) return undefined
      const sorted = column().getIsSorted()
      return sorted
        ? sorted === "asc"
          ? "ascending"
          : "descending"
        : undefined
    },
    get "data-pinned"() {
      return (isLeaf() && grid.pinnedSide(column())) || undefined
    },
    get style() {
      return isLeaf() ? pinnedStyle(column(), grid) : {}
    },
    get class() {
      return cn(
        "cn-data-grid-head relative truncate",
        cellBase,
        headSize(grid.layout.dense),
        "data-pinned:z-20",
        grid.layout.headerBackground
          ? "bg-muted"
          : "data-pinned:bg-(--data-grid-surface)",
        edgeClass(
          // The list also holds the headers of the groups in between.
          props.cell.header
            .getLeafHeaders()
            .findLast((header) => !header.subHeaders.length)?.column ??
            column(),
          grid
        ),
        // The handle reaches over the edge between two columns.
        grid.layout.columnsResizable && "overflow-visible",
        !isLeaf() && "border-b text-center",
        "data-dragging:z-30 data-dragging:translate-x-(--drag-x) data-dragging:bg-(--data-grid-surface) data-dragging:shadow-md data-moving:not-data-dragging:bg-muted",
        alignClass(column()),
        column().columnDef.meta?.headerClass
      )
    }
  } as const
  const content = () => (
    <>
      <FlexRender header={props.cell.header} />
      <Show
        when={
          grid.layout.columnsResizable && isLeaf() && column().getCanResize()
        }
      >
        <DataGridResizeHandle header={props.cell.header} />
      </Show>
    </>
  )
  return (
    <Show
      when={draggable()}
      fallback={
        <th data-slot="data-grid-table-item" {...attributes}>
          {content()}
        </th>
      }
    >
      <SortableHead value={column().id} {...attributes}>
        <div class="flex items-center gap-0.5">
          <ColumnHandlePart
            value={column().id}
            aria-label={grid.labels.dragColumn(getColumnTitle(column()))}
            aria-description={grid.labels.dragHint}
            class={cn(
              handleClass,
              "-ms-1 opacity-60 hover:opacity-100 focus-visible:opacity-100 [&_svg]:size-3.5"
            )}
          >
            <GripIcon />
          </ColumnHandlePart>
          <div class="min-w-0 flex-1 truncate">{content()}</div>
        </div>
      </SortableHead>
    </Show>
  )
}

const DataGridHeader = () => {
  const grid = useDataGrid()
  const groups = () => grid.table.getHeaderGroups()
  const leaves = createMemo(
    () =>
      new Map(
        groups()
          .at(-1)
          ?.headers.map((header) => [header.column.id, header])
      )
  )
  // A column outside every group starts at the top row and spans down to its
  // own, instead of leaving empty cells above it.
  const rows = createMemo(() => {
    const covered = new Set<string>()
    return groups().map((group) =>
      group.headers.flatMap((header): HeadCell[] => {
        if (covered.has(header.id)) return []
        let shown = header
        while (shown.isPlaceholder && shown.subHeaders[0])
          shown = shown.subHeaders[0]
        if (shown !== header) {
          for (let next = header.subHeaders[0]; next; next = next.subHeaders[0])
            covered.add(next.id)
        }
        return [
          {
            header: shown,
            colSpan: header.colSpan,
            rowSpan: shown.depth - header.depth + 1
          }
        ]
      })
    )
  })
  let head!: HTMLTableSectionElement
  onSettled(() => {
    const observer = new ResizeObserver(() =>
      grid.setHeaderHeight(head.offsetHeight)
    )
    observer.observe(head)
    return () => observer.disconnect()
  })
  return (
    <thead
      ref={head}
      data-slot="data-grid-header"
      class={cn(
        // Its controls lie in the scroll padding, so the browser would scroll up
        // to show one that gets the focus. The margin takes that back.
        grid.layout.headerSticky &&
          "sticky top-0 z-30 bg-(--data-grid-surface) **:-scroll-mt-40"
      )}
    >
      <Show
        when={groups().length > 1}
        fallback={
          <tr
            data-slot="data-grid-header-row"
            // A dragged header takes its line along, so the row fills the gap.
            class="has-data-dragging:bg-[linear-gradient(to_top,var(--border)_1px,transparent_1px)] [&>*]:border-b"
          >
            <DataGridColumns
              column={(column) => (
                <Show when={leaves().get(column.id)}>
                  {(header) => (
                    <DataGridHead
                      cell={{ header: header(), colSpan: 1, rowSpan: 1 }}
                      sortable={!!grid.layout.columnsDraggable}
                    />
                  )}
                </Show>
              )}
              gap={() => (
                <FillerCell
                  class={grid.layout.headerBackground && "bg-muted"}
                />
              )}
            />
          </tr>
        }
      >
        <For each={rows()}>
          {(cells) => {
            // The filler comes before the columns pinned to the end, as in
            // the rows below.
            const end = cells.findIndex(
              ({ header }) =>
                header.getLeafHeaders()[0]?.column.getIsPinned() === "end"
            )
            const split = end < 0 ? cells.length : end
            const head = (cell: HeadCell) => (
              <DataGridHead cell={cell} sortable={false} />
            )
            return (
              <tr data-slot="data-grid-header-row" class="[&>*]:border-b">
                <For each={cells.slice(0, split)}>{head}</For>
                <Show when={grid.layout.columnsResizable}>
                  <FillerCell
                    class={grid.layout.headerBackground && "bg-muted"}
                  />
                </Show>
                <For each={cells.slice(split)}>{head}</For>
              </tr>
            )
          }}
        </For>
      </Show>
    </thead>
  )
}

const DataGridCell = (props: {
  row: DataGridRowModel
  column: DataGridColumn
  rowIndex: number
}) => {
  const grid = useDataGrid()
  const CellPart = useContext(DataGridCellContext)
  const cell = () =>
    props.row.getAllCellsByColumnId()[props.column.id] as
      | Cell<DataGridFeatures, AnyData, unknown>
      | undefined
  const className = () =>
    cn(
      columnCellClass(props.column, grid),
      cellColor,
      isRounded(grid.layout) && roundedClass,
      // `CellPart` draws lines on the edges of its cell, which this would clip.
      !CellPart && "truncate",
      props.column.columnDef.meta?.cellClass
    )
  const content = () => (
    <Show when={cell()}>{(shown) => <FlexRender cell={shown()} />}</Show>
  )
  return (
    <>
      {CellPart ? (
        <CellPart
          row={props.row}
          column={props.column}
          rowIndex={props.rowIndex}
          style={pinnedStyle(props.column, grid)}
          class={className()}
        >
          {content()}
        </CellPart>
      ) : (
        <td
          data-slot="data-grid-cell"
          data-pinned={grid.pinnedSide(props.column) || undefined}
          style={pinnedStyle(props.column, grid)}
          class={className()}
        >
          {content()}
        </td>
      )}
    </>
  )
}

const interactive =
  "a,button,input,label,select,textarea,summary,[role=checkbox],[role=menuitem],[role=separator],[role=slider],[contenteditable],[popover],dialog"

/** Whether a press belongs to a control or a popup inside of a row or a cell. */
const isOnControl = (event: Event, inside: Element) => {
  const control = (event.target as Element).closest(interactive)
  return !!control && inside.contains(control)
}

const DataGridRow = (props: {
  row: DataGridRowModel
  /** Its place among every row the grid shows, pinned ones included. */
  index: number
  /** Counts the row for screen readers when others are left out. */
  ariaRowIndex?: number | undefined
  ref?: (element: HTMLTableRowElement) => void
}) => {
  const grid = useDataGrid()
  const count = useColumnCount()
  const attributes = {
    get "data-state"() {
      return props.row.getIsSelected() ? "selected" : undefined
    },
    get "data-row-id"() {
      return props.row.id
    },
    get "aria-rowindex"() {
      return props.ariaRowIndex
    },
    get "aria-level"() {
      return props.row.getParentRows().length ? props.row.depth + 1 : undefined
    },
    onClick(event: MouseEvent & { currentTarget: Element }) {
      if (!isOnControl(event, event.currentTarget))
        grid.onRowClick?.(props.row.original)
    },
    get class() {
      return cn(
        "group/row",
        rowColor,
        props.row.getIsPinned()
          ? "[--data-grid-tint:30%] hover:[--data-grid-tint:50%] data-[state=selected]:[--data-grid-tint:50%]"
          : !grid.layout.striped
            ? "hover:[--data-grid-tint:40%] data-[state=selected]:[--data-grid-tint:50%]"
            : props.index % 2 === 0
              ? "[--data-grid-tint:50%] hover:[--data-grid-tint:80%] data-[state=selected]:[--data-grid-tint:100%]"
              : "hover:[--data-grid-tint:40%] data-[state=selected]:[--data-grid-tint:100%]",
        grid.onRowClick && "cursor-pointer",
        "data-dragging:relative data-dragging:z-20 data-dragging:translate-y-(--drag-y) data-dragging:shadow-md data-dragging:[--data-grid-tint:0%] data-moving:not-data-dragging:[--data-grid-tint:100%] dark:data-dragging:[--data-grid-tint:60%]",
        grid.rowClass?.(props.row.original)
      )
    }
  } as const
  const cells = () => (
    <DataGridColumns
      column={(column) => (
        <DataGridCell row={props.row} column={column} rowIndex={props.index} />
      )}
    />
  )
  return (
    <>
      <Show
        when={grid.onRowOrderChange && !props.row.getIsPinned()}
        fallback={
          <tr data-slot="data-grid-body-item" ref={props.ref} {...attributes}>
            {cells()}
          </tr>
        }
      >
        <SortableRow value={props.row.id} {...attributes}>
          {cells()}
        </SortableRow>
      </Show>
      <Show when={grid.expandedContent && props.row.getIsExpanded()}>
        <tr data-slot="data-grid-expanded-row">
          <td colspan={count()} class="p-0">
            {/* As wide as the view, so it stays in place in a wide grid. */}
            <div class="sticky start-0 w-[100cqi]">
              {grid.expandedContent?.(props.row.original)}
            </div>
          </td>
        </tr>
      </Show>
    </>
  )
}

const DataGridPinnedRows = (props: {
  side: "top" | "bottom"
  /** Numbers the rows for screen readers, from this number on. */
  ariaRowIndex?: number
}) => {
  const grid = useDataGrid()
  const rows = () =>
    props.side === "top" ? grid.table.getTopRows() : grid.table.getBottomRows()
  const offset = () =>
    props.side === "top"
      ? 0
      : grid.table.getTopRows().length + grid.table.getCenterRows().length
  const isShown = () => grid.layout.rowsPinnable && rows().length > 0
  const [body, setBody] = createSignal<HTMLElement>()
  createEffect(
    // The ref keeps the element of rows that are no longer pinned.
    () => [isShown() ? body() : undefined, props.side] as const,
    ([element, side]) => {
      if (!element) return
      const observer = new ResizeObserver(() =>
        grid.setPinnedRowsHeight(side, element.offsetHeight)
      )
      observer.observe(element)
      return () => {
        observer.disconnect()
        grid.setPinnedRowsHeight(side, 0)
      }
    }
  )
  return (
    <Show when={isShown()}>
      <tbody
        ref={setBody}
        data-slot="data-grid-pinned-rows"
        data-side={props.side}
        style={{
          top:
            props.side === "top" && grid.layout.headerSticky
              ? `${grid.headerHeight()}px`
              : undefined
        }}
        // Like the header, its cells lie in the scroll padding.
        class="sticky z-20 bg-(--data-grid-surface) **:-scroll-my-60 data-[side=bottom]:bottom-0 data-[side=bottom]:shadow-[0_-2px_0_rgba(0,0,0,0.03)] data-[side=top]:top-0 data-[side=top]:shadow-[0_2px_0_rgba(0,0,0,0.03)] dark:data-[side=bottom]:shadow-[0_-2px_0_rgba(255,255,255,0.06)] dark:data-[side=top]:shadow-[0_2px_0_rgba(255,255,255,0.06)]"
      >
        <For each={rows()} keyed={(row) => row.id}>
          {(row, index) => (
            <DataGridRow
              row={row()}
              index={offset() + index()}
              ariaRowIndex={
                props.ariaRowIndex && props.ariaRowIndex + offset() + index()
              }
            />
          )}
        </For>
      </tbody>
    </Show>
  )
}

/** The rows between the pinned ones. */
const useCenterRows = () => {
  const grid = useDataGrid()
  return createMemo(() =>
    grid.layout.rowsPinnable
      ? grid.table.getCenterRows()
      : grid.table.getRowModel().rows
  )
}

const useCenterOffset = () => {
  const grid = useDataGrid()
  return () => (grid.layout.rowsPinnable ? grid.table.getTopRows().length : 0)
}

/** What the body shows without rows: skeletons while loading, else the empty message. */
const DataGridPlaceholder = () => {
  const grid = useDataGrid()
  const count = useColumnCount()
  return (
    <Show
      when={grid.isLoading}
      fallback={
        <tr data-slot="data-grid-empty">
          <td colspan={count()} class="p-0">
            {/* As wide as the view, so it stays centered in a wide grid. */}
            <div class="sticky start-0 w-[100cqi] py-6 text-center text-muted-foreground">
              {grid.emptyMessage}
            </div>
          </td>
        </tr>
      }
    >
      <Repeat count={Math.min(grid.table.atoms.pagination.get().pageSize, 20)}>
        {() => (
          <tr data-slot="data-grid-skeleton-row">
            <DataGridColumns
              column={(column) => (
                <td
                  data-pinned={grid.pinnedSide(column) || undefined}
                  style={pinnedStyle(column, grid)}
                  class={cn(columnCellClass(column, grid), cellColor)}
                >
                  {column.columnDef.meta?.skeleton?.() ?? (
                    <Skeleton
                      class={cn(
                        "h-4 w-3/4",
                        column.columnDef.meta?.align === "end" && "ms-auto",
                        column.columnDef.meta?.align === "center" && "mx-auto"
                      )}
                    />
                  )}
                </td>
              )}
            />
          </tr>
        )}
      </Repeat>
    </Show>
  )
}

const DataGridBody = () => {
  const grid = useDataGrid()
  const rows = useCenterRows()
  const offset = useCenterOffset()
  const list = (order?: string[]) => {
    if (!order) return rows()
    const byId = new Map(rows().map((row) => [row.id, row]))
    return order.flatMap((id) => byId.get(id) ?? [])
  }
  const attributes = {
    get "aria-busy"() {
      return grid.isLoading ? ("true" as const) : undefined
    },
    get class() {
      return cn(
        grid.isLoading && rows().length && "opacity-50 transition-opacity"
      )
    }
  }
  const content = (order?: Accessor<string[]>) => (
    <For
      each={list(order?.())}
      keyed={(row) => row.id}
      fallback={<DataGridPlaceholder />}
    >
      {(row, index) => <DataGridRow row={row()} index={offset() + index()} />}
    </For>
  )
  return (
    <Show
      when={grid.onRowOrderChange}
      fallback={
        <tbody data-slot="data-grid-body" {...attributes}>
          {content()}
        </tbody>
      }
    >
      <SortableBody
        orientation="vertical"
        value={rows().map((row) => row.id)}
        onValueChange={(ids) => grid.onRowOrderChange?.(ids)}
        {...attributes}
      >
        {(state) => content(() => state.order)}
      </SortableBody>
    </Show>
  )
}

/** A row of `footerContent`. */
const DataGridFooterRow = (props: {
  class?: string
  children: JSX.Element
}) => {
  const grid = useDataGrid()
  return (
    <tr class={cn(props.class)}>
      {props.children}
      <Show when={grid.layout.columnsResizable}>
        <FillerCell />
      </Show>
    </tr>
  )
}

/** A cell of a `DataGridFooterRow`. */
const DataGridFooterCell = (props: {
  /** How many columns it covers. */
  colSpan?: number
  class?: string
  children?: JSX.Element
}) => {
  const grid = useDataGrid()
  return (
    <td
      colspan={props.colSpan}
      class={cn(cellBase, cellSize(grid.layout.dense), props.class)}
    >
      {props.children}
    </td>
  )
}

const DataGridFooter = (props: { children?: JSX.Element }) => {
  const grid = useDataGrid()
  const footers = createMemo(() => {
    const leaves = grid.table.getFooterGroups()[0]?.headers ?? []
    return leaves.some((header) => header.column.columnDef.footer)
      ? new Map(leaves.map((header) => [header.column.id, header]))
      : undefined
  })
  const content = children(() => props.children)
  return (
    <Show when={footers() || content()}>
      <tfoot
        data-slot="data-grid-footer"
        class="font-medium text-secondary-foreground/80 [&>tr>td]:border-t"
      >
        <Show when={footers()}>
          {(cells) => (
            <tr>
              <DataGridColumns
                column={(column) => (
                  <td
                    data-pinned={grid.pinnedSide(column) || undefined}
                    style={pinnedStyle(column, grid)}
                    class={cn(
                      columnCellClass(column, grid),
                      "data-pinned:bg-(--data-grid-surface)"
                    )}
                  >
                    <Show when={cells().get(column.id)}>
                      {(header) => <FlexRender footer={header()} />}
                    </Show>
                  </td>
                )}
              />
            </tr>
          )}
        </Show>
        {content()}
      </tfoot>
    </Show>
  )
}

/** Writes a new order of the unpinned, visible columns, leaving the others in place. */
function orderColumns(table: DataGridInstance, ids: string[]) {
  const moving = new Set(ids)
  const next = [...ids]
  table.setColumnOrder(
    table
      .getAllLeafColumns()
      .map(({ id }) => (moving.has(id) ? next.shift()! : id))
  )
}

type DataGridTableProps = Omit<
  ComponentProps<"table">,
  "children" | "class"
> & {
  class?: string
  /** `DataGridFooterRow`s below the rows, after the `footer` of the columns. */
  footerContent?: JSX.Element
}

/** The table element with its header, footer and column widths around a body. */
const DataGridTableFrame = (
  props: DataGridTableProps & {
    /** The unpinned columns to render, and the width left out around them. */
    view?: Pick<DataGridView, "center" | "before" | "after">
    children: JSX.Element
  }
) => {
  const grid = useDataGrid()
  const others = omit(props, "children", "class", "footerContent", "view")
  const role = useContext(DataGridCellContext) ? "grid" : undefined
  const table = () => grid.table
  const center = () => table().getCenterVisibleLeafColumns()
  const fixed = () => grid.layout.width !== "auto"
  const attributes = {
    get style(): JSX.CSSProperties {
      return fixed()
        ? {
            [grid.layout.columnsResizable ? "width" : "min-width"]:
              `${table().getTotalSize()}px`
          }
        : {}
    },
    get class() {
      return cn(
        // Collapsed borders stay behind when they belong to a sticky header or column.
        "cn-table border-separate border-spacing-0",
        fixed() && "table-fixed",
        grid.layout.columnsResizable && "min-w-full",
        !isRounded(grid.layout) &&
          grid.layout.rowBorder !== false &&
          "[&_tbody_tr:not(:last-child)>td]:border-b",
        props.class
      )
    }
  }
  const content = (order?: Accessor<string[]>) => {
    const ordered = createMemo(() => {
      const columns = props.view?.center() ?? center()
      if (!order) return columns
      const places = new Map(order().map((id, index) => [id, index]))
      return columns.toSorted(
        (a, b) => (places.get(a.id) ?? 0) - (places.get(b.id) ?? 0)
      )
    })
    const view: DataGridView = {
      start: () => table().getStartVisibleLeafColumns(),
      center: ordered,
      end: () => table().getEndVisibleLeafColumns(),
      before: () => props.view?.before() ?? 0,
      after: () => props.view?.after() ?? 0
    }
    return (
      <DataGridViewContext value={view}>
        <Show when={fixed()}>
          <colgroup>
            <DataGridColumns
              column={(column) => (
                <col style={{ width: `${column.getSize()}px` }} />
              )}
              gap={(width) => (
                <col
                  style={{
                    width: width === undefined ? undefined : `${width}px`
                  }}
                />
              )}
            />
          </colgroup>
        </Show>
        <DataGridHeader />
        <Show when={isRounded(grid.layout)}>
          <tbody aria-hidden="true">
            <tr>
              <td class="h-2 p-0" />
            </tr>
          </tbody>
        </Show>
        {props.children}
        <DataGridFooter>{props.footerContent}</DataGridFooter>
      </DataGridViewContext>
    )
  }
  return (
    <Show
      when={grid.layout.columnsDraggable}
      fallback={
        <table
          data-slot="data-grid-table"
          role={role}
          {...others}
          {...attributes}
        >
          {content()}
        </table>
      }
    >
      <SortableTable
        role={role}
        {...others}
        {...attributes}
        orientation="horizontal"
        value={center().map((column) => column.id)}
        label={(id) => {
          const column = table().getColumn(id)
          return column && getColumnTitle(column)
        }}
        onValueChange={(ids) => orderColumns(table(), ids)}
      >
        {(state) => content(() => state.order)}
      </SortableTable>
    </Show>
  )
}

const DataGridTable = (props: DataGridTableProps) => (
  <DataGridTableFrame {...props}>
    <DataGridPinnedRows side="top" />
    <DataGridBody />
    <DataGridPinnedRows side="bottom" />
  </DataGridTableFrame>
)

// MARK: Row controls

type RowControlProps<TData extends RowData> = {
  row: Row<DataGridFeatures, TData>
  class?: string
  "aria-label"?: string
}

const DataGridTableRowSelectAll = (props: {
  class?: string
  "aria-label"?: string
}) => {
  const grid = useDataGrid()
  const all = () => grid.table.getIsAllPageRowsSelected()
  return (
    <Checkbox
      aria-label={props["aria-label"] ?? grid.labels.selectAll}
      class={cn("cn-data-grid-checkbox", props.class)}
      checked={
        !all() && grid.table.getIsSomePageRowsSelected()
          ? "indeterminate"
          : all()
      }
      onCheckedChange={(checked) =>
        grid.table.toggleAllPageRowsSelected(checked === true)
      }
    />
  )
}

/** Selects its row. Shift with a click selects every row since the last one. */
const DataGridTableRowSelect = <TData extends RowData>(
  props: RowControlProps<TData>
) => {
  const grid = useDataGrid()
  return (
    <Checkbox
      aria-label={props["aria-label"] ?? grid.labels.selectRow}
      class={cn("cn-data-grid-checkbox", props.class)}
      disabled={!props.row.getCanSelect()}
      checked={
        !props.row.getIsSelected() && props.row.getIsSomeSelected()
          ? "indeterminate"
          : props.row.getIsSelected()
      }
      onCheckedChange={(checked, details) =>
        props.row.getToggleSelectedHandler()({
          target: { checked: checked === true },
          shiftKey: (details.event as MouseEvent | undefined)?.shiftKey
        })
      }
    />
  )
}

// Taller than a line of text, but the row keeps its height.
const rowButtonClass = (dense?: boolean) =>
  cn(
    "-my-1 shrink-0 rounded-(--data-grid-control-radius) text-muted-foreground hover:bg-transparent hover:text-foreground dark:hover:bg-transparent [&_svg]:size-4",
    dense ? "size-6" : "size-7"
  )

/** Opens the sub-rows of a row or its `expandedContent`. Indents by its depth. */
const DataGridTableRowExpand = <TData extends RowData>(
  props: RowControlProps<TData> & { children?: JSX.Element }
) => {
  const grid = useDataGrid()
  return (
    <span
      class="inline-flex max-w-full min-w-0 items-center gap-1 align-middle"
      style={{ "padding-inline-start": `${props.row.depth * 1.25}rem` }}
    >
      <Show
        when={props.row.getCanExpand()}
        fallback={
          <span class={cn("shrink-0", grid.layout.dense ? "w-6" : "w-7")} />
        }
      >
        <Button
          variant="ghost"
          size="icon-sm"
          class={cn(
            rowButtonClass(grid.layout.dense),
            "aria-expanded:bg-transparent",
            props.class
          )}
          aria-expanded={props.row.getIsExpanded() ? "true" : "false"}
          aria-label={
            props["aria-label"] ??
            (props.row.getIsExpanded()
              ? grid.labels.collapseRow
              : grid.labels.expandRow)
          }
          onClick={() => props.row.toggleExpanded()}
        >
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
            class={cn(
              "transition-transform rtl:rotate-180",
              props.row.getIsExpanded() && "rotate-90 rtl:rotate-90"
            )}
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </Button>
      </Show>
      {props.children}
    </span>
  )
}

/** Pins its row to the top of the grid. Needs `rowsPinnable`. */
const DataGridTableRowPin = <TData extends RowData>(
  props: RowControlProps<TData>
) => {
  const grid = useDataGrid()
  const pinned = () => !!props.row.getIsPinned()
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      class={cn(
        rowButtonClass(grid.layout.dense),
        "aria-pressed:text-primary aria-pressed:hover:text-primary/80",
        props.class
      )}
      data-pin-row={props.row.id}
      aria-pressed={pinned() ? "true" : "false"}
      aria-label={
        props["aria-label"] ??
        (pinned() ? grid.labels.unpinRow : grid.labels.pinRow)
      }
      onClick={(event) => {
        props.row.pin(pinned() ? false : "top")
        refocus(
          event.currentTarget,
          `[data-pin-row="${CSS.escape(props.row.id)}"]`
        )
      }}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill={pinned() ? "currentColor" : "none"}
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        class={cn("transition-transform", pinned() && "rotate-45")}
      >
        <path d="M12 17v5" />
        <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
      </svg>
    </Button>
  )
}

/** Drags its row. Needs `onRowOrderChange` on the grid. */
const DataGridRowHandle = <TData extends RowData>(
  props: RowControlProps<TData> & { disabled?: boolean }
) => {
  const grid = useDataGrid()
  return (
    <Show when={!props.row.getIsPinned()}>
      <RowHandlePart
        value={props.row.id}
        disabled={props.disabled}
        aria-label={
          props["aria-label"] ??
          (props.disabled ? grid.labels.dragUnavailable : grid.labels.dragRow)
        }
        aria-description={props.disabled ? undefined : grid.labels.dragHint}
        class={cn(
          handleClass,
          "opacity-70 hover:opacity-100 focus-visible:opacity-100 disabled:cursor-not-allowed disabled:opacity-30",
          props.class
        )}
      >
        <GripIcon class="rotate-90" />
      </RowHandlePart>
    </Show>
  )
}

export {
  DataGrid,
  DataGridCellContext,
  DataGridContainer,
  dataGridFeatures,
  DataGridFooterCell,
  DataGridFooterRow,
  DataGridPinnedRows,
  DataGridPlaceholder,
  DataGridRow,
  DataGridRowHandle,
  DataGridTable,
  DataGridTableFrame,
  DataGridTableRowExpand,
  DataGridTableRowPin,
  DataGridTableRowSelect,
  DataGridTableRowSelectAll,
  getColumnTitle,
  isOnControl,
  orderColumns,
  refocus,
  useCenterOffset,
  useCenterRows,
  useColumnCount,
  useDataGrid,
  type DataGridCellEdit,
  type DataGridCellEditorProps,
  type DataGridCellPartProps,
  type DataGridColumn,
  type DataGridColumnMeta,
  type DataGridFeatures,
  type DataGridLabels,
  type DataGridLayout,
  type DataGridProps,
  type DataGridRowModel,
  type DataGridTableProps,
  type DataGridView
}
