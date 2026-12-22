import { createColumnHelper, createTable } from "@tanstack/solid-table"

import {
  CountryCell,
  createDeals,
  DealIcon,
  formatMoney,
  regions,
  StageBadge,
  StageDot,
  stages,
  type Deal
} from "~/registry/lib/data-grid-demo"
import { Card, CardFooter, CardHeader } from "~/registry/ui/card"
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from "~/registry/ui/input-group"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", {
    size: 180,
    meta: { title: "Company", cellClass: "font-medium" }
  }),
  column.accessor("stage", {
    size: 120,
    filterFn: "arrHas",
    cell: (info) => <StageBadge stage={info.getValue()} />,
    meta: { title: "Stage" }
  }),
  column.accessor("region", {
    size: 130,
    filterFn: "arrHas",
    cell: (info) => <CountryCell country={info.row.original.country} />,
    meta: { title: "Region" }
  }),
  column.accessor("value", {
    size: 100,
    cell: (info) => formatMoney(info.getValue()),
    meta: { title: "Value", align: "end", cellClass: "tabular-nums" }
  })
])

const data = createDeals(60)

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
      <Card class="w-full gap-3 py-3.5">
        <CardHeader class="flex flex-wrap items-center gap-2 px-3">
          <InputGroup class="w-40">
            <InputGroupAddon>
              <DealIcon name="search" />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Search deals"
              placeholder="Search..."
              onInput={(event) =>
                table.setGlobalFilter(event.currentTarget.value)
              }
            />
          </InputGroup>
          <DataGridColumnFilter
            column={table.getColumn("stage")!}
            options={stages.map((stage) => ({
              value: stage,
              label: stage,
              icon: () => <StageDot stage={stage} />
            }))}
          />
          <DataGridColumnFilter
            column={table.getColumn("region")!}
            options={regions.map((region) => ({
              value: region,
              label: region
            }))}
          />
          <DataGridColumnVisibility class="ms-auto" />
        </CardHeader>
        <DataGridContainer class="border-y">
          <DataGridTable />
        </DataGridContainer>
        <CardFooter class="border-none bg-transparent px-3 py-0">
          <DataGridPagination />
        </CardFooter>
      </Card>
    </DataGrid>
  )
}
