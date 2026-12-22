import { createColumnHelper, createTable } from "@tanstack/solid-table"

import {
  createDeals,
  formatMoney,
  regions,
  stages,
  type Deal
} from "~/registry/lib/data-grid-demo"
import { Badge } from "~/registry/ui/badge"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import {
  DataGridColumnFilter,
  DataGridColumnHeader,
  DataGridColumnVisibility,
  DataGridPagination
} from "~/registry/ui/data-grid-controls"
import { Input } from "~/registry/ui/input"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", { size: 190, meta: { title: "Company" } }),
  column.accessor("stage", {
    size: 130,
    filterFn: "arrHas",
    cell: (info) => <Badge variant="outline">{info.getValue()}</Badge>,
    meta: { title: "Stage" }
  }),
  column.accessor("region", {
    size: 120,
    filterFn: "arrHas",
    meta: { title: "Region" }
  }),
  column.accessor("value", {
    size: 120,
    cell: (info) => formatMoney(info.getValue()),
    meta: { title: "Value", align: "end", cellClass: "tabular-nums" }
  })
])

const data = createDeals(60)
const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }))

export default function DataGridToolbar() {
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
    defaultColumn: {
      header: (info) => <DataGridColumnHeader column={info.column} />
    },
    getRowId: (deal) => deal.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } }
  })
  return (
    <DataGrid table={table}>
      <div class="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          aria-label="Search deals"
          placeholder="Search deals..."
          class="h-8 w-48"
          onInput={(event) => table.setGlobalFilter(event.currentTarget.value)}
        />
        <DataGridColumnFilter
          column={table.getColumn("stage")!}
          options={toOptions(stages)}
        />
        <DataGridColumnFilter
          column={table.getColumn("region")!}
          options={toOptions(regions)}
        />
        <DataGridColumnVisibility class="ms-auto" />
      </div>
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
      <DataGridPagination />
    </DataGrid>
  )
}
