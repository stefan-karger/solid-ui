import {
  createColumnHelper,
  createTable,
  type ColumnOrderState
} from "@tanstack/solid-table"
import { createSignal } from "solid-js"

import {
  createDeals,
  formatMoney,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridRowHandle,
  DataGridTable,
  type DataGridFeatures
} from "~/registry/ui/data-grid"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.display({
    id: "handle",
    size: 40,
    cell: (info) => <DataGridRowHandle row={info.row} />
  }),
  column.accessor("company", { header: "Company", size: 180 }),
  column.accessor("owner", { header: "Owner", size: 130 }),
  column.accessor("stage", { header: "Stage", size: 120 }),
  column.accessor("value", {
    header: "Value",
    size: 120,
    cell: (info) => formatMoney(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums" }
  })
])

export default function DataGridReorder() {
  const [data, setData] = createSignal(createDeals(6))
  const [columnOrder, setColumnOrder] = createSignal<ColumnOrderState>([])
  const table = createTable({
    features: dataGridFeatures,
    columns,
    get data() {
      return data()
    },
    getRowId: (deal) => deal.id,
    // A pinned column keeps its place.
    initialState: { columnPinning: { start: ["handle"], end: [] } },
    state: {
      get columnOrder() {
        return columnOrder()
      }
    },
    onColumnOrderChange: setColumnOrder
  })
  return (
    <DataGrid
      table={table}
      tableLayout={{ columnsDraggable: true }}
      onRowOrderChange={(ids) =>
        setData((deals) =>
          ids.map((id) => deals.find((deal) => deal.id === id)!)
        )
      }
    >
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
    </DataGrid>
  )
}
