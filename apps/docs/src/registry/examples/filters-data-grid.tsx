import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { createMemo, createSignal } from "solid-js"

import {
  createDeals,
  formatDate,
  formatMoney,
  regions,
  stages,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  createFilterQuery,
  createFilterRule,
  matchesFilterQuery,
  type FilterField
} from "~/registry/lib/filter-query"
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

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }))

const fields: FilterField[] = [
  { id: "company", label: "Company", placeholder: "Northwind" },
  {
    id: "stage",
    label: "Stage",
    type: "select",
    options: toOptions(stages)
  },
  {
    id: "region",
    label: "Region",
    type: "select",
    options: toOptions(regions)
  },
  { id: "value", label: "Value", type: "number", placeholder: "50000" },
  { id: "closeDate", label: "Close Date", type: "date" }
]

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", { size: 190, meta: { title: "Company" } }),
  column.accessor("stage", { size: 120, meta: { title: "Stage" } }),
  column.accessor("region", { size: 120, meta: { title: "Region" } }),
  column.accessor("closeDate", {
    size: 140,
    cell: (info) => formatDate(info.getValue()),
    meta: { title: "Close Date" }
  }),
  column.accessor("value", {
    size: 120,
    cell: (info) => formatMoney(info.getValue()),
    meta: { title: "Value", align: "end", cellClass: "tabular-nums" }
  })
])

const deals = createDeals(200)

export default function FiltersDataGrid() {
  const [query, setQuery] = createSignal(
    createFilterQuery([
      createFilterRule({ path: ["region"], operator: "is", value: "EMEA" })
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
      <Filters fields={fields} query={query()} onQueryChange={setQuery} />
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
      <DataGridPagination />
    </DataGrid>
  )
}
