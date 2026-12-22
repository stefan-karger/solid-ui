import {
  createColumnHelper,
  createTable,
  type SortingState
} from "@tanstack/solid-table"
import { createSignal } from "solid-js"

import {
  createDeals,
  formatDate,
  formatMoney,
  type Deal
} from "~/registry/lib/data-grid-demo"
import { Badge } from "~/registry/ui/badge"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  DataGridTableRowSelect,
  DataGridTableRowSelectAll,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import {
  DataGridColumnHeader,
  DataGridPagination
} from "~/registry/ui/data-grid-controls"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.display({
    id: "select",
    size: 44,
    enableHiding: false,
    enableResizing: false,
    header: () => <DataGridTableRowSelectAll />,
    cell: (info) => <DataGridTableRowSelect row={info.row} />
  }),
  column.accessor("company", {
    size: 200,
    header: (info) => (
      <DataGridColumnHeader column={info.column} title="Company" />
    ),
    meta: { title: "Company", cellClass: "font-medium" }
  }),
  column.accessor("contact", {
    size: 160,
    header: (info) => (
      <DataGridColumnHeader column={info.column} title="Contact" />
    ),
    meta: { title: "Contact" }
  }),
  column.accessor("stage", {
    size: 130,
    header: (info) => (
      <DataGridColumnHeader column={info.column} title="Stage" />
    ),
    cell: (info) => <Badge variant="outline">{info.getValue()}</Badge>,
    meta: { title: "Stage" }
  }),
  column.accessor("value", {
    size: 120,
    header: (info) => (
      <DataGridColumnHeader column={info.column} title="Value" />
    ),
    cell: (info) => formatMoney(info.getValue()),
    meta: { title: "Value", align: "end", cellClass: "tabular-nums" }
  }),
  column.accessor("closeDate", {
    size: 140,
    header: (info) => (
      <DataGridColumnHeader column={info.column} title="Close Date" />
    ),
    cell: (info) => formatDate(info.getValue()),
    meta: { title: "Close Date" }
  })
])

const data = createDeals(48)

export default function DataGridDemo() {
  const [sorting, setSorting] = createSignal<SortingState>([
    { id: "value", desc: true }
  ])
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
    getRowId: (deal) => deal.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
    state: {
      get sorting() {
        return sorting()
      }
    },
    onSortingChange: setSorting
  })
  return (
    <DataGrid
      table={table}
      tableLayout={{
        columnsPinnable: true,
        columnsMovable: true,
        columnsResizable: true,
        columnsVisibility: true
      }}
      class="gap-3"
    >
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
      <DataGridPagination />
    </DataGrid>
  )
}
