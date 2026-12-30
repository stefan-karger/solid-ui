// Names and options follow ReUI's Data Grid (https://reui.io), MIT License, Copyright (c) 2025 Keenthemes Inc.
import { createVirtualizer, type Virtualizer } from "@ui-sdk/core"
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  omit,
  onCleanup,
  onSettled,
  Show,
  untrack
} from "solid-js"

import { cn } from "~/lib/utils"
import {
  DataGridPinnedRows,
  DataGridPlaceholder,
  DataGridRow,
  DataGridTableFrame,
  useCenterOffset,
  useCenterRows,
  useColumnCount,
  useDataGrid,
  type DataGridRowModel,
  type DataGridTableProps
} from "~/registry/ui/data-grid"
import { Spinner } from "~/registry/ui/spinner"

type DataGridTableVirtualProps = DataGridTableProps & {
  /** The height of a row before it is measured, in pixels. Defaults to 40. */
  estimateSize?: number
  /** How many rows and columns to render past each edge. Defaults to 6. */
  overscan?: number
  /** Leaves out the columns that are out of view too. Needs `width: "fixed"`. */
  virtualizeColumns?: boolean
  /** Runs once for each number of rows, as the last ones come into view. */
  onFetchMore?: () => void
  /** Shows a spinner below the last row. */
  isFetchingMore?: boolean
  /** Whether more rows can follow. With `false` the list says that it ends. */
  hasMore?: boolean
  /** How many rows before the last one `onFetchMore` runs. Defaults to 10. */
  fetchMoreOffset?: number
}

// The items to render. They follow both the scroller and the list itself.
const useWindow = (virtual: Virtualizer, source: () => unknown) => {
  const [version, setVersion] = createSignal(0, { ownedWrite: true })
  onCleanup(virtual.subscribe(() => setVersion((count) => count + 1)))
  return createMemo(() => {
    version()
    source()
    const items = virtual.items()
    const last = items.at(-1)
    return {
      items,
      before: items[0]?.start ?? 0,
      after: last ? virtual.size() - last.start - last.size : 0
    }
  })
}

const VirtualRow = (props: {
  row: DataGridRowModel
  index: number
  ariaRowIndex: number
  measure: (index: number, element: HTMLElement) => () => void
  /** Its place among the rows that `measure` counts. */
  measureIndex: number
}) => {
  let element!: HTMLElement
  // A row keeps its element when others come or go above it.
  createEffect(
    () => [props.measure, props.measureIndex] as const,
    ([measure, index]) => measure(index, element)
  )
  return (
    <DataGridRow
      ref={(row) => (element = row)}
      row={props.row}
      index={props.index}
      ariaRowIndex={props.ariaRowIndex}
    />
  )
}

const Spacer = (props: { size: number }) => (
  <Show when={props.size > 0}>
    <tr aria-hidden="true">
      <td class="border-0! p-0" style={{ height: `${props.size}px` }} />
    </tr>
  </Show>
)

/** Tells below the last row whether more are on their way. */
const EndRow = (props: { isFetching: boolean }) => {
  const grid = useDataGrid()
  const count = useColumnCount()
  return (
    <tr data-slot="data-grid-end-row">
      <td colspan={count()} class="border-0! p-0">
        <div
          role="status"
          class="sticky start-0 flex w-[100cqi] items-center justify-center gap-2 py-3 text-xs text-muted-foreground"
        >
          <Show when={props.isFetching} fallback={grid.labels.allRowsLoaded}>
            <Spinner aria-hidden="true" role={undefined} />
            {grid.labels.loading}
          </Show>
        </div>
      </td>
    </tr>
  )
}

/**
 * Renders only the rows in view. Give `DataGridContainer` a height, and the
 * table `manualPagination: true` so it hands over every row.
 */
const DataGridTableVirtual = (props: DataGridTableVirtualProps) => {
  const others = omit(
    props,
    "estimateSize",
    "fetchMoreOffset",
    "hasMore",
    "isFetchingMore",
    "onFetchMore",
    "overscan",
    "virtualizeColumns"
  )
  const grid = useDataGrid()
  const rows = useCenterRows()
  const offset = useCenterOffset()
  const columns = createMemo(() => grid.table.getCenterVisibleLeafColumns())
  const headerRows = () => grid.table.getHeaderGroups().length
  const overscan = untrack(() => props.overscan) ?? 6
  let body: HTMLElement | undefined
  let connected = false

  const rowWindow = createVirtualizer({
    count: () => untrack(rows).length,
    key: (index) => untrack(rows)[index]?.id ?? String(index),
    estimate: () => untrack(() => props.estimateSize) ?? 40,
    overscan,
    // The header and the rows pinned to the top come before the body.
    get scrollMargin() {
      return body?.offsetTop ?? 0
    },
    onEnd: () => props.onFetchMore?.(),
    // Rows rendered before the scroller connects say nothing about the view.
    get endThreshold() {
      return connected ? (untrack(() => props.fetchMoreOffset) ?? 10) : -1
    }
  })
  const columnWindow = createVirtualizer({
    count: () => untrack(columns).length,
    key: (index) => untrack(columns)[index]?.id ?? String(index),
    estimate: (index) => untrack(() => columns()[index]?.getSize()) ?? 0,
    horizontal: true,
    overscan,
    get scrollMargin() {
      return untrack(() => grid.table.getStartTotalSize())
    }
  })
  const rowItems = useWindow(rowWindow, rows)
  const columnItems = useWindow(columnWindow, columns)
  const [columnsWindowed, setColumnsWindowed] = createSignal(false)

  createEffect(grid.scroller, (scroller) => {
    if (!scroller) return
    connected = true
    const disconnect = rowWindow.connect(scroller)
    return () => {
      connected = false
      disconnect()
    }
  })
  // A group spans its columns, so all of them stay below more than one row of
  // headers.
  const columnScroller = createMemo(() =>
    props.virtualizeColumns && headerRows() === 1 ? grid.scroller() : null
  )
  createEffect(columnScroller, (scroller) => {
    // A scroller counts below zero from right to left, which the window
    // cannot read, so every column stays there too.
    if (!scroller || getComputedStyle(scroller).direction === "rtl") return
    setColumnsWindowed(true)
    const disconnect = columnWindow.connect(scroller)
    return () => {
      setColumnsWindowed(false)
      disconnect()
    }
  })
  createEffect(
    () => [rows(), offset(), grid.headerHeight(), grid.pinnedRowsHeight()],
    () => rowWindow.refresh()
  )
  createEffect(
    () => columns().map((column) => column.getSize()),
    () => columnWindow.reset()
  )
  const reveal = (row: number, columnId: string) => {
    const index = row - offset()
    if (index >= 0 && index < rows().length) rowWindow.scrollToIndex(index)
    const place = columns().findIndex(({ id }) => id === columnId)
    if (columnsWindowed() && place >= 0) columnWindow.scrollToIndex(place)
  }
  onSettled(() => {
    grid.reveal.current = reveal
    return () => {
      grid.reveal.current = null
    }
  })

  const view = {
    center: () => {
      if (!columnsWindowed()) return columns()
      return columnItems().items.flatMap(({ index }) => columns()[index] ?? [])
    },
    before: () => (columnsWindowed() ? columnItems().before : 0),
    after: () => (columnsWindowed() ? columnItems().after : 0)
  }
  return (
    <DataGridTableFrame
      {...others}
      view={view}
      aria-rowcount={headerRows() + grid.table.getRowModel().rows.length}
    >
      <DataGridPinnedRows side="top" ariaRowIndex={headerRows() + 1} />
      <tbody
        ref={(element) => (body = element)}
        data-slot="data-grid-body"
        aria-busy={grid.isLoading || props.isFetchingMore ? "true" : undefined}
        class={cn(
          grid.isLoading && rows().length && "opacity-50 transition-opacity"
        )}
      >
        <Show when={rows().length} fallback={<DataGridPlaceholder />}>
          <Spacer size={rowItems().before} />
          <For each={rowItems().items} keyed={(item) => item.key}>
            {(item) => (
              <Show when={rows()[item().index]}>
                {(row) => (
                  <VirtualRow
                    row={row()}
                    index={offset() + item().index}
                    ariaRowIndex={headerRows() + offset() + item().index + 1}
                    measure={rowWindow.measure}
                    measureIndex={item().index}
                  />
                )}
              </Show>
            )}
          </For>
          <Spacer size={rowItems().after} />
          <Show when={props.isFetchingMore || props.hasMore === false}>
            <EndRow isFetching={!!props.isFetchingMore} />
          </Show>
        </Show>
      </tbody>
      <DataGridPinnedRows side="bottom" ariaRowIndex={headerRows() + 1} />
    </DataGridTableFrame>
  )
}

export { DataGridTableVirtual, type DataGridTableVirtualProps }
