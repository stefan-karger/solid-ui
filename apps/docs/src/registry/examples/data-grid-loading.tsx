import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { createSignal } from "solid-js"

import {
  createDeals,
  formatMoney,
  PersonCell,
  StageBadge,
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
import { Skeleton } from "~/registry/ui/skeleton"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("owner", {
    header: "Owner",
    cell: (info) => <PersonCell name={info.getValue()} />,
    meta: {
      skeleton: () => (
        <span class="flex items-center gap-2.5">
          <Skeleton class="size-6 rounded-full" />
          <Skeleton class="h-4 w-24" />
        </span>
      )
    }
  }),
  column.accessor("stage", {
    header: "Stage",
    cell: (info) => <StageBadge stage={info.getValue()} />,
    meta: { skeleton: () => <Skeleton class="h-5 w-16 rounded-full" /> }
  }),
  column.accessor("value", {
    header: "Value",
    cell: (info) => formatMoney(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums" }
  })
])

export default function DataGridLoading() {
  const [loading, setLoading] = createSignal(true)
  const [data, setData] = createSignal<Deal[]>([])
  const table = createTable({
    features: dataGridFeatures,
    columns,
    get data() {
      return data()
    },
    getRowId: (deal) => deal.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } }
  })
  const show = (rows: Deal[], isLoading: boolean) => {
    setData(rows)
    setLoading(isLoading)
  }
  return (
    <DataGrid
      table={table}
      isLoading={loading()}
      emptyMessage="No deals yet. Add your first one."
    >
      <div class="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => show([], true)}>
          First Load
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => show(createDeals(5), true)}
        >
          Refetch
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => show(createDeals(5), false)}
        >
          Loaded
        </Button>
        <Button size="sm" variant="outline" onClick={() => show([], false)}>
          Empty
        </Button>
      </div>
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
    </DataGrid>
  )
}
