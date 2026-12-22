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
  createChange,
  createReorder,
  definePrimitive,
  type ChangeDetails,
  type ReorderDraft,
  type ReorderOrientation,
  type ReorderReason
} from "@ui-sdk/core"
import { createParts } from "@ui-sdk/solid/primitive"
import {
  createContext,
  createMemo,
  createSignal,
  For,
  omit,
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
import { Skeleton } from "~/registry/ui/skeleton"

type DataGridColumnMeta = {
  /** Names the column in menus and for screen readers. Defaults to a string `header`, then the id. */
  title?: string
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
  /** The only texts the cell takes, suggested while typing. */
  options?: string[]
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
  /** Lines between rows. Defaults to true. */
  rowBorder?: boolean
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
  /** Adds Hide to the column menu. */
  columnsVisibility?: boolean
  rowsPinnable?: boolean
}

const defaultLabels = {
  empty: "No results.",
  sortAscending: "Sort Ascending",
  sortDescending: "Sort Descending",
  clearSorting: "Clear Sorting",
  pinStart: "Pin to Start",
  pinEnd: "Pin to End",
  unpin: "Unpin",
  moveStart: "Move Toward Start",
  moveEnd: "Move Toward End",
  hideColumn: "Hide Column",
  columns: "Columns",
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
  rowsPerPage: "Rows per page",
  pageInfo: (from: number, to: number, total: number) =>
    `${from} to ${to} of ${total}`,
  previousPage: "Go to previous page",
  nextPage: "Go to next page",
  goToPage: (page: number) => `Go to page ${page}`,
  selectedCount: (count: number) => `${count} selected`,
  searchOptions: "Search...",
  noOptions: "No options found.",
  clearFilter: "Clear Filter"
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
  headerHeight: Accessor<number>
  setHeaderHeight: (height: number) => void
  /** Scrolls a cell into view that a virtual table may not have rendered. */
  reveal: { current: ((row: number, columnId: string) => void) | null }
}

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

function pinnedStyle(column: DataGridColumn): JSX.CSSProperties {
  const side = column.getIsPinned()
  if (side === "start")
    return { "inset-inline-start": `${column.getStart("start")}px` }
  if (side === "end")
    return { "inset-inline-end": `${column.getAfter("end")}px` }
  return {}
}

const pinnedClass =
  "data-pinned:sticky data-pinned:z-10 data-pinned:bg-(--data-grid-surface) data-[pinned=end]:border-s data-[pinned=start]:border-e"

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
  "cn-sortable-handle inline-flex shrink-0 cursor-grab touch-none items-center text-muted-foreground outline-none select-none"

const GripIcon = () => (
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
    headerHeight,
    setHeaderHeight,
    reveal: { current: null }
  }
  return (
    <DataGridContext value={context}>
      <div
        data-slot="data-grid"
        {...others}
        class={cn(
          "cn-data-grid flex w-full min-w-0 flex-col [--data-grid-surface:var(--background)]",
          props.class
        )}
      />
    </DataGridContext>
  )
}

/** The bordered box that scrolls. Give it a `max-h-*` class for a sticky header or virtual rows. */
const DataGridContainer = (
  props: Omit<ComponentProps<"div">, "class"> & { class?: string }
) => {
  const grid = useDataGrid()
  return (
    <div
      data-slot="data-grid-container"
      ref={grid.setScroller}
      {...props}
      style={{
        "scroll-padding-top": grid.layout.headerSticky
          ? `${grid.headerHeight()}px`
          : undefined,
        "scroll-padding-inline": `${grid.table.getStartTotalSize()}px ${grid.table.getEndTotalSize()}px`
      }}
      class={cn(
        "cn-data-grid-container relative w-full overflow-auto border",
        props.class
      )}
    />
  )
}

// MARK: Table

// Renders something for each column in view, and for the space around them.
const DataGridColumns = (props: {
  column: (column: DataGridColumn) => JSX.Element
  gap: (width: number | undefined) => JSX.Element
}) => {
  const grid = useDataGrid()
  const view = useContext(DataGridViewContext)
  return (
    <>
      <For each={view.start()}>{(column) => props.column(column)}</For>
      <Show when={view.before()}>{props.gap(view.before())}</Show>
      <For each={view.center()}>{(column) => props.column(column)}</For>
      <Show when={view.after()}>{props.gap(view.after())}</Show>
      {/* Takes the free width, so a resized column keeps the size it was given. */}
      <Show when={grid.layout.columnsResizable}>{props.gap(undefined)}</Show>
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
  const column = () => props.header.column
  const resizeBy = (delta: number) => {
    const { id, columnDef } = column()
    const { minSize = 20, maxSize = Number.MAX_SAFE_INTEGER } = columnDef
    const size = Math.max(minSize, column().getSize() + delta)
    grid.table.setColumnSizing((sizing) => ({
      ...sizing,
      [id]: Math.min(maxSize, size)
    }))
  }
  return (
    <div
      data-slot="data-grid-resize-handle"
      role="separator"
      aria-orientation="vertical"
      aria-label={grid.labels.resizeColumn(getColumnTitle(column()))}
      aria-valuenow={column().getSize()}
      aria-valuemin={column().columnDef.minSize ?? 20}
      aria-valuemax={column().columnDef.maxSize ?? 1000}
      tabindex="0"
      data-resizing={column().getIsResizing() ? "" : undefined}
      onMouseDown={(event) => props.header.getResizeHandler()(event)}
      onTouchStart={(event) => props.header.getResizeHandler()(event)}
      onDblClick={() => column().resetSize()}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
        event.preventDefault()
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
        const step = event.shiftKey ? 50 : 10
        resizeBy((event.key === "ArrowRight") === rtl ? -step : step)
      }}
      class={cn(
        "absolute inset-y-0 z-10 flex w-3 cursor-col-resize touch-none justify-center outline-none select-none after:my-2 after:w-px after:bg-border hover:after:w-0.5 hover:after:bg-ring focus-visible:after:w-0.5 focus-visible:after:bg-ring data-resizing:after:w-0.5 data-resizing:after:bg-primary",
        // An end-pinned column grows away from the edge it sticks to.
        column().getIsPinned() === "end" ? "-start-1.5" : "-end-1.5"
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
      return (isLeaf() && column().getIsPinned()) || undefined
    },
    get style() {
      return isLeaf() ? pinnedStyle(column()) : {}
    },
    get class() {
      return cn(
        "cn-table-head relative truncate",
        pinnedClass,
        "data-pinned:z-20",
        grid.layout.dense && "h-8",
        grid.layout.cellBorder && "border-e last:border-e-0",
        grid.layout.headerBackground &&
          "bg-muted/50 data-pinned:bg-[color-mix(in_oklab,var(--muted)_50%,var(--data-grid-surface))]",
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
            class={cn(handleClass, "-ms-1 [&_svg]:size-3.5")}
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
        "cn-table-header",
        grid.layout.headerSticky && "sticky top-0 z-30 bg-(--data-grid-surface)"
      )}
    >
      <Show
        when={groups().length > 1}
        fallback={
          <tr data-slot="data-grid-header-row" class="[&>*]:border-b">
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
              gap={() => <td aria-hidden="true" class="p-0" />}
            />
          </tr>
        }
      >
        <For each={rows()}>
          {(cells) => (
            <tr data-slot="data-grid-header-row" class="[&>*]:border-b">
              <For each={cells}>
                {(cell) => <DataGridHead cell={cell} sortable={false} />}
              </For>
              <Show when={grid.layout.columnsResizable}>
                <td aria-hidden="true" class="p-0" />
              </Show>
            </tr>
          )}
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
      "cn-table-cell truncate",
      pinnedClass,
      "group-hover/row:data-pinned:bg-[color-mix(in_oklab,var(--muted)_50%,var(--data-grid-surface))] group-data-[state=selected]/row:data-pinned:bg-muted",
      grid.layout.striped &&
        props.rowIndex % 2 === 1 &&
        "data-pinned:bg-[color-mix(in_oklab,var(--muted)_40%,var(--data-grid-surface))]",
      grid.layout.dense && "py-1",
      grid.layout.cellBorder && "border-e last:border-e-0",
      alignClass(props.column),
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
          style={pinnedStyle(props.column)}
          class={className()}
        >
          {content()}
        </CellPart>
      ) : (
        <td
          data-slot="data-grid-cell"
          data-pinned={props.column.getIsPinned() || undefined}
          style={pinnedStyle(props.column)}
          class={className()}
        >
          {content()}
        </td>
      )}
    </>
  )
}

// A click on a control in the row belongs to that control alone.
const interactive =
  "a,button,input,label,select,textarea,summary,[role=checkbox],[role=menuitem],[role=separator],[contenteditable]"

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
      const target = event.target as Element
      if (!grid.onRowClick || target.closest(interactive)) return
      grid.onRowClick(props.row.original)
    },
    get class() {
      return cn(
        "cn-table-row group/row",
        grid.layout.rowBorder === false && "border-0",
        grid.layout.striped && props.index % 2 === 1 && "bg-muted/40",
        grid.onRowClick && "cursor-pointer",
        "data-dragging:relative data-dragging:z-20 data-dragging:translate-y-(--drag-y) data-dragging:bg-(--data-grid-surface) data-dragging:shadow-md data-moving:not-data-dragging:bg-muted",
        grid.rowClass?.(props.row.original)
      )
    }
  } as const
  const cells = () => (
    <DataGridColumns
      column={(column) => (
        <DataGridCell row={props.row} column={column} rowIndex={props.index} />
      )}
      gap={() => <td aria-hidden="true" class="p-0" />}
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
        <tr data-slot="data-grid-expanded-row" class="cn-table-row">
          <td colspan={count()} class="p-0">
            {grid.expandedContent?.(props.row.original)}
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
  return (
    <Show when={grid.layout.rowsPinnable && rows().length}>
      <tbody
        data-slot="data-grid-pinned-rows"
        data-side={props.side}
        style={{
          top:
            props.side === "top" && grid.layout.headerSticky
              ? `${grid.headerHeight()}px`
              : undefined
        }}
        class="cn-table-body sticky z-20 bg-(--data-grid-surface) data-[side=bottom]:bottom-0 data-[side=bottom]:shadow-[0_-1px_0_var(--border)] data-[side=top]:top-0 data-[side=top]:shadow-[0_1px_0_var(--border)]"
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
          <td
            colspan={count()}
            class="cn-table-cell h-24 text-center text-muted-foreground"
          >
            {grid.emptyMessage}
          </td>
        </tr>
      }
    >
      <Repeat count={Math.min(grid.table.atoms.pagination.get().pageSize, 20)}>
        {() => (
          <tr data-slot="data-grid-skeleton-row" class="cn-table-row">
            <DataGridColumns
              column={(column) => (
                <td class={cn("cn-table-cell", grid.layout.dense && "py-1")}>
                  {column.columnDef.meta?.skeleton?.() ?? (
                    <Skeleton class="h-4 w-3/4" />
                  )}
                </td>
              )}
              gap={() => <td aria-hidden="true" class="p-0" />}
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
        "cn-table-body",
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

const DataGridFooter = () => {
  const grid = useDataGrid()
  const footers = createMemo(() => {
    const leaves = grid.table.getFooterGroups()[0]?.headers ?? []
    return leaves.some((header) => header.column.columnDef.footer)
      ? new Map(leaves.map((header) => [header.column.id, header]))
      : undefined
  })
  return (
    <Show when={footers()}>
      {(cells) => (
        <tfoot data-slot="data-grid-footer" class="cn-table-footer">
          <tr>
            <DataGridColumns
              column={(column) => (
                <td
                  data-pinned={column.getIsPinned() || undefined}
                  style={pinnedStyle(column)}
                  class={cn("cn-table-cell", pinnedClass, alignClass(column))}
                >
                  <Show when={cells().get(column.id)}>
                    {(header) => <FlexRender footer={header()} />}
                  </Show>
                </td>
              )}
              gap={() => <td aria-hidden="true" class="p-0" />}
            />
          </tr>
        </tfoot>
      )}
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
  const others = omit(props, "children", "class", "view")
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
        "cn-table border-separate border-spacing-0 [&_tbody_tr:not(:last-child)>td]:border-b",
        fixed() && "table-fixed",
        grid.layout.columnsResizable && "min-w-full",
        grid.layout.rowBorder === false &&
          "[&_tbody_tr:not(:last-child)>td]:border-b-0",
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
        {props.children}
        <DataGridFooter />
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
      class={cn(props.class)}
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
      class={cn(props.class)}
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
        fallback={<span class="size-6 shrink-0" />}
      >
        <Button
          variant="ghost"
          size="icon-xs"
          class={cn("shrink-0", props.class)}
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
      size="icon-xs"
      class={cn(props.class)}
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
      >
        <path d="M12 17v5" />
        <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
      </svg>
    </Button>
  )
}

/** Drags its row. Needs `onRowOrderChange` on the grid. */
const DataGridRowHandle = <TData extends RowData>(
  props: RowControlProps<TData>
) => {
  const grid = useDataGrid()
  return (
    <Show when={!props.row.getIsPinned()}>
      <RowHandlePart
        value={props.row.id}
        aria-label={props["aria-label"] ?? grid.labels.dragRow}
        aria-description={grid.labels.dragHint}
        class={cn(handleClass, props.class)}
      >
        <GripIcon />
      </RowHandlePart>
    </Show>
  )
}

export {
  DataGrid,
  DataGridCellContext,
  DataGridContainer,
  dataGridFeatures,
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
  orderColumns,
  refocus,
  useCenterOffset,
  useCenterRows,
  useColumnCount,
  useDataGrid,
  type DataGridCellEdit,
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
