import {
  createColumnHelper,
  createTable,
  type SortingState
} from "@tanstack/solid-table"
import { createSignal } from "solid-js"

import {
  createDeals,
  DealIcon,
  formatMoney,
  PersonCell,
  StageBadge,
  type Deal
} from "~/registry/lib/data-grid-demo"
import { Button } from "~/registry/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "~/registry/ui/card"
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
    size: 40,
    enableHiding: false,
    enableResizing: false,
    header: () => <DataGridTableRowSelectAll />,
    cell: (info) => <DataGridTableRowSelect row={info.row} />
  }),
  column.accessor("contact", {
    size: 240,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => (
      <PersonCell name={info.getValue()} detail={info.row.original.email} />
    ),
    meta: { title: "Contact" }
  }),
  column.accessor("stage", {
    size: 130,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => <StageBadge stage={info.getValue()} />,
    meta: { title: "Stage" }
  }),
  column.accessor("value", {
    size: 120,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => formatMoney(info.getValue()),
    meta: { title: "Value", align: "end", cellClass: "tabular-nums" }
  })
])

const data = createDeals(24)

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
    >
      <Card class="w-full gap-3 py-3.5">
        <CardHeader class="px-3">
          <CardTitle>Deals</CardTitle>
          <CardDescription>{data.length} open this quarter</CardDescription>
          <CardAction>
            <Button size="sm">
              <DealIcon name="add" />
              Add Deal
            </Button>
          </CardAction>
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
