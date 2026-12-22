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
  DataGridTable,
  type DataGridFeatures
} from "~/registry/ui/data-grid"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", {
    header: "Company",
    size: 190,
    footer: "Total"
  }),
  column.group({
    id: "people",
    header: "People",
    columns: column.columns([
      column.accessor("contact", { header: "Contact", size: 150 }),
      column.accessor("owner", { header: "Owner", size: 130 })
    ])
  }),
  column.group({
    id: "forecast",
    header: "Forecast",
    columns: column.columns([
      column.accessor("closeDate", {
        header: "Close Date",
        size: 130,
        cell: (info) => formatDate(info.getValue())
      }),
      column.accessor("value", {
        header: "Value",
        size: 120,
        cell: (info) => formatMoney(info.getValue()),
        footer: (info) =>
          formatMoney(
            info.table
              .getFilteredRowModel()
              .rows.reduce((sum, row) => sum + row.original.value, 0)
          ),
        meta: { align: "end", cellClass: "tabular-nums" }
      })
    ])
  })
])

const data = createDeals(6)

export default function DataGridGroups() {
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
    getRowId: (deal) => deal.id
  })
  return (
    <DataGrid table={table} tableLayout={{ cellBorder: true }}>
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
    </DataGrid>
  )
}
