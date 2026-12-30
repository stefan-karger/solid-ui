import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { createSignal } from "solid-js"

import {
  CountryCell,
  createDeals,
  formatMoney,
  type Deal
} from "~/registry/lib/data-grid-demo"
import { Card } from "~/registry/ui/card"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import { DataGridTableVirtual } from "~/registry/ui/data-grid-virtual"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("id", { header: "ID", size: 90 }),
  column.accessor("company", { header: "Company", size: 200 }),
  column.accessor("country", {
    header: "Country",
    size: 140,
    cell: (info) => <CountryCell country={info.getValue()} />
  }),
  column.accessor("value", {
    header: "Value",
    size: 120,
    cell: (info) => formatMoney(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums" }
  })
])

const everyDeal = createDeals(300)

export default function DataGridInfinite() {
  const [data, setData] = createSignal(everyDeal.slice(0, 50))
  const [fetching, setFetching] = createSignal(false)
  const table = createTable({
    features: dataGridFeatures,
    columns,
    get data() {
      return data()
    },
    getRowId: (deal) => deal.id,
    manualPagination: true
  })
  const fetchMore = () => {
    if (fetching() || data().length === everyDeal.length) return
    setFetching(true)
    // Stands in for a request to your server.
    setTimeout(() => {
      setData((deals) => everyDeal.slice(0, deals.length + 50))
      setFetching(false)
    }, 600)
  }
  return (
    <DataGrid table={table} tableLayout={{ headerSticky: true }}>
      <Card class="w-full gap-0 p-0">
        <DataGridContainer class="max-h-80">
          <DataGridTableVirtual
            onFetchMore={fetchMore}
            isFetchingMore={fetching()}
            hasMore={data().length < everyDeal.length}
          />
        </DataGridContainer>
      </Card>
      <p class="text-sm text-muted-foreground tabular-nums">
        {data().length} of {everyDeal.length} deals loaded
      </p>
    </DataGrid>
  )
}
