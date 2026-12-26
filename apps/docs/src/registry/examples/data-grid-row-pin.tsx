import { createColumnHelper, createTable } from "@tanstack/solid-table"

import {
  createDeals,
  formatMoney,
  PersonCell,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  DataGridTableRowPin,
  type DataGridFeatures
} from "~/registry/ui/data-grid"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.display({
    id: "pin",
    size: 52,
    cell: (info) => <DataGridTableRowPin row={info.row} />
  }),
  column.accessor("company", { header: "Company", size: 190 }),
  column.accessor("owner", {
    header: "Owner",
    size: 170,
    cell: (info) => <PersonCell name={info.getValue()} />
  }),
  column.accessor("value", {
    header: "Value",
    size: 120,
    cell: (info) => formatMoney(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums" }
  })
])

const data = createDeals(20)

export default function DataGridRowPin() {
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
    getRowId: (deal) => deal.id,
    initialState: {
      rowPinning: { top: ["D-1003", "D-1008"], bottom: [] },
      pagination: { pageIndex: 0, pageSize: 20 }
    }
  })
  return (
    <DataGrid
      table={table}
      tableLayout={{ headerSticky: true, rowsPinnable: true }}
    >
      <DataGridContainer class="max-h-80">
        <DataGridTable />
      </DataGridContainer>
    </DataGrid>
  )
}
