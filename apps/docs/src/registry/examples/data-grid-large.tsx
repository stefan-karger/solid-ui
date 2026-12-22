import { createColumnHelper, createTable } from "@tanstack/solid-table"

import {
  createDeals,
  formatDate,
  formatMoney,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import { DataGridColumnHeader } from "~/registry/ui/data-grid-controls"
import { DataGridTableVirtual } from "~/registry/ui/data-grid-virtual"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("id", { size: 100, meta: { title: "ID" } }),
  column.accessor("company", { size: 200, meta: { title: "Company" } }),
  column.accessor("contact", { size: 160, meta: { title: "Contact" } }),
  column.accessor("value", {
    size: 120,
    cell: (info) => formatMoney(info.getValue()),
    meta: { title: "Value", align: "end", cellClass: "tabular-nums" }
  }),
  column.accessor("closeDate", {
    size: 140,
    cell: (info) => formatDate(info.getValue()),
    meta: { title: "Close Date" }
  })
])

const data = createDeals(10_000)

export default function DataGridLarge() {
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
    defaultColumn: {
      header: (info) => <DataGridColumnHeader column={info.column} />
    },
    getRowId: (deal) => deal.id,
    // Hands every row to the virtual table instead of a page of them.
    manualPagination: true
  })
  return (
    <DataGrid table={table} tableLayout={{ headerSticky: true }}>
      <DataGridContainer class="max-h-96">
        <DataGridTableVirtual />
      </DataGridContainer>
    </DataGrid>
  )
}
