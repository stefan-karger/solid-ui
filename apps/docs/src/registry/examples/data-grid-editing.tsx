import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { createUndoStack } from "@ui-sdk/core"
import { createSignal } from "solid-js"

import {
  createDeals,
  formatMoney,
  regions,
  stages,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import {
  applyCellChanges,
  DataGridCells,
  type DataGridCellChange,
  type DataGridSelection
} from "~/registry/ui/data-grid-cells"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("id", { header: "ID", size: 90 }),
  column.accessor("company", {
    header: "Company",
    size: 190,
    meta: { cellEdit: {} }
  }),
  column.accessor("stage", {
    header: "Stage",
    size: 120,
    meta: { cellEdit: { options: [...stages] } }
  }),
  column.accessor("region", {
    header: "Region",
    size: 120,
    meta: { cellEdit: { options: regions } }
  }),
  column.accessor("value", {
    header: "Value",
    size: 120,
    cell: (info) => formatMoney(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums", cellEdit: { empty: 0 } }
  })
])

const deals = createDeals(8)

export default function DataGridEditing() {
  const [data, setData] = createSignal(deals)
  const [selection, setSelection] = createSignal<DataGridSelection | null>(null)
  const history = createUndoStack(deals)
  const table = createTable({
    features: dataGridFeatures,
    columns,
    get data() {
      return data()
    },
    getRowId: (deal) => deal.id
  })
  const save = (changes: DataGridCellChange[]) => {
    const next = applyCellChanges(data(), changes, (deal) => deal.id)
    history.record(next)
    setData(next)
  }
  const total = () => {
    const { rowIds = [], columnIds = [] } = selection() ?? {}
    if (!columnIds.includes("value")) return
    return data()
      .filter((deal) => rowIds.includes(deal.id))
      .reduce((sum, deal) => sum + deal.value, 0)
  }
  return (
    <DataGrid table={table} tableLayout={{ cellBorder: true, dense: true }}>
      <DataGridCells
        onCellsChange={save}
        onSelectionChange={setSelection}
        onKeyDown={(event) => {
          if (!(event.ctrlKey || event.metaKey) || event.key !== "z") return
          const previous = history.undo()
          if (previous) setData(previous)
        }}
      >
        <DataGridContainer>
          <DataGridTable />
        </DataGridContainer>
      </DataGridCells>
      <p class="text-sm text-muted-foreground tabular-nums">
        {total() === undefined
          ? "Select values to see their sum."
          : `Sum: ${formatMoney(total()!)}`}
      </p>
    </DataGrid>
  )
}
