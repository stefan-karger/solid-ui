import { createColumnHelper, createTable } from "@tanstack/solid-table"

import {
  createDeals,
  formatDate,
  formatMoney,
  type Deal
} from "~/registry/lib/data-grid-demo"
import { Button } from "~/registry/ui/button"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import { DataGridColumnHeader } from "~/registry/ui/data-grid-controls"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", {
    size: 170,
    meta: { title: "Company", cellClass: "font-medium" }
  }),
  column.accessor("contact", { size: 160, meta: { title: "Contact" } }),
  column.accessor("email", { size: 230, meta: { title: "Email" } }),
  column.accessor("region", { size: 120, meta: { title: "Region" } }),
  column.accessor("closeDate", {
    size: 150,
    cell: (info) => formatDate(info.getValue()),
    meta: { title: "Close Date" }
  }),
  column.accessor("value", {
    size: 130,
    cell: (info) => formatMoney(info.getValue()),
    meta: { title: "Value", align: "end", cellClass: "tabular-nums" }
  }),
  column.display({
    id: "actions",
    size: 80,
    header: () => <span class="sr-only">Actions</span>,
    cell: (info) => (
      <Button
        variant="ghost"
        size="xs"
        aria-label={`Open ${info.row.original.company}`}
      >
        Open
      </Button>
    )
  })
])

const data = createDeals(30)

export default function DataGridPinned() {
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
    defaultColumn: {
      header: (info) => <DataGridColumnHeader column={info.column} />
    },
    getRowId: (deal) => deal.id,
    initialState: {
      columnPinning: { start: ["company"], end: ["actions"] },
      pagination: { pageIndex: 0, pageSize: 30 }
    }
  })
  return (
    <DataGrid
      table={table}
      tableLayout={{ columnsPinnable: true, headerSticky: true }}
    >
      <DataGridContainer class="max-h-80">
        <DataGridTable />
      </DataGridContainer>
    </DataGrid>
  )
}
