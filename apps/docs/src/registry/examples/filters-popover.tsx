import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { createMemo, createSignal } from "solid-js"

import {
  CountryCell,
  createDeals,
  dealFields,
  formatMoney,
  StageBadge,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  createFilterGroup,
  createFilterQuery,
  createFilterRule,
  matchesFilterQuery
} from "~/registry/lib/filter-query"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle
} from "~/registry/ui/card"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import { FilterBuilderPopover, Filters } from "~/registry/ui/filters"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", {
    header: "Company",
    size: 180,
    footer: "Total",
    meta: { cellClass: "font-medium" }
  }),
  column.accessor("stage", {
    header: "Stage",
    size: 120,
    cell: (info) => <StageBadge stage={info.getValue()} />
  }),
  column.accessor("country", {
    header: "Country",
    size: 130,
    cell: (info) => <CountryCell country={info.getValue()} />
  }),
  column.accessor("value", {
    header: "Value",
    size: 110,
    cell: (info) => formatMoney(info.getValue()),
    footer: (info) =>
      formatMoney(
        info.table
          .getCoreRowModel()
          .rows.reduce((sum, row) => sum + row.original.value, 0)
      ),
    meta: { align: "end", cellClass: "tabular-nums" }
  })
])

const deals = createDeals(48)

export default function FiltersPopover() {
  const [query, setQuery] = createSignal(
    createFilterQuery([
      createFilterRule({
        path: ["stage"],
        operator: "is_none_of",
        value: ["Lost"]
      }),
      createFilterGroup(
        [
          createFilterRule({ path: ["value"], operator: "gte", value: 100000 }),
          createFilterRule({ path: ["region"], operator: "is", value: "APAC" })
        ],
        "or"
      )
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
    getRowId: (deal) => deal.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 6 } }
  })
  return (
    <DataGrid table={table}>
      <Card class="w-full gap-3 pt-3.5 pb-0">
        <CardHeader class="px-3">
          <CardTitle>Deals</CardTitle>
          <CardDescription class="tabular-nums">
            {data().length} of {deals.length}
          </CardDescription>
          <CardAction>
            <Filters
              fields={dealFields}
              query={query()}
              onQueryChange={setQuery}
            >
              <FilterBuilderPopover align="end" reorderable />
            </Filters>
          </CardAction>
        </CardHeader>
        <DataGridContainer class="border-t">
          <DataGridTable />
        </DataGridContainer>
      </Card>
    </DataGrid>
  )
}
