import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { createMemo, createSignal } from "solid-js"

import {
  createDeals,
  dealFields,
  formatMoney,
  PersonCell,
  StageBadge,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  createFilterQuery,
  createFilterRule,
  matchesFilterQuery
} from "~/registry/lib/filter-query"
import { Card, CardFooter, CardHeader } from "~/registry/ui/card"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import {
  DataGridColumnHeader,
  DataGridPagination
} from "~/registry/ui/data-grid-controls"
import { Filters } from "~/registry/ui/filters"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", {
    size: 170,
    meta: { title: "Company", cellClass: "font-medium" }
  }),
  column.accessor("stage", {
    size: 116,
    cell: (info) => <StageBadge stage={info.getValue()} />,
    meta: { title: "Stage" }
  }),
  column.accessor("owner", {
    size: 150,
    cell: (info) => <PersonCell name={info.getValue()} />,
    meta: { title: "Owner" }
  }),
  column.accessor("value", {
    size: 100,
    cell: (info) => formatMoney(info.getValue()),
    meta: { title: "Value", align: "end", cellClass: "tabular-nums" }
  })
])

const deals = createDeals(200)

export default function FiltersDataGrid() {
  const [query, setQuery] = createSignal(
    createFilterQuery([
      createFilterRule({
        path: ["stage"],
        operator: "is_any_of",
        value: ["Proposal", "Won"]
      })
    ])
  )
  const data = createMemo(() =>
    deals.filter((deal) => matchesFilterQuery(deal, query()))
  )
  const table = createTable({
    features: dataGridFeatures,
    columns,
    get data() {
      return data()
    },
    defaultColumn: {
      header: (info) => <DataGridColumnHeader column={info.column} />
    },
    getRowId: (deal) => deal.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } }
  })
  return (
    <DataGrid table={table}>
      <Card class="w-full gap-3 py-3.5">
        <CardHeader class="px-3">
          <Filters
            fields={dealFields}
            query={query()}
            onQueryChange={setQuery}
          />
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
