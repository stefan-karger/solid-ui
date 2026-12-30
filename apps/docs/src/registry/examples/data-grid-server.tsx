import {
  createColumnHelper,
  createTable,
  type PaginationState,
  type SortingState
} from "@tanstack/solid-table"
import { createEffect, createSignal } from "solid-js"

import {
  CountryCell,
  createDeals,
  DealIcon,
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
import {
  DataGridColumnHeader,
  DataGridPagination
} from "~/registry/ui/data-grid-controls"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from "~/registry/ui/input-group"

type Request = {
  search: string
  sorting: SortingState
  pagination: PaginationState
}

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", {
    size: 200,
    meta: { title: "Company", cellClass: "font-medium" }
  }),
  column.accessor("country", {
    size: 150,
    cell: (info) => <CountryCell country={info.getValue()} />,
    meta: { title: "Country" }
  }),
  column.accessor("value", {
    size: 120,
    cell: (info) => formatMoney(info.getValue()),
    meta: { title: "Value", align: "end", cellClass: "tabular-nums" }
  })
])

const database = createDeals(500)

// Stands in for your server: it searches, sorts and returns one page.
function fetchDeals({ search, sorting, pagination }: Request) {
  const text = search.toLowerCase()
  const [sort] = sorting
  const found = database.filter(({ company, country }) =>
    `${company} ${country}`.toLowerCase().includes(text)
  )
  if (sort) {
    const key = sort.id as keyof Deal
    found.sort(
      (a, b) =>
        (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (sort.desc ? -1 : 1)
    )
  }
  const start = pagination.pageIndex * pagination.pageSize
  return {
    total: found.length,
    rows: found.slice(start, start + pagination.pageSize)
  }
}

const firstRequest: Request = {
  search: "",
  sorting: [],
  pagination: { pageIndex: 0, pageSize: 5 }
}

export default function DataGridServer() {
  const [request, setRequest] = createSignal(firstRequest)
  const [page, setPage] = createSignal(fetchDeals(firstRequest))
  const [loading, setLoading] = createSignal(false)
  const table = createTable({
    features: dataGridFeatures,
    columns,
    get data() {
      return page().rows
    },
    get rowCount() {
      return page().total
    },
    defaultColumn: {
      header: (info) => <DataGridColumnHeader column={info.column} />
    },
    getRowId: (deal) => deal.id,
    manualPagination: true,
    manualSorting: true,
    state: {
      get pagination() {
        return request().pagination
      },
      get sorting() {
        return request().sorting
      }
    },
    onPaginationChange: (update) =>
      setRequest((old) => ({
        ...old,
        pagination:
          typeof update === "function" ? update(old.pagination) : update
      })),
    onSortingChange: (update) =>
      setRequest((old) => ({
        ...old,
        sorting: typeof update === "function" ? update(old.sorting) : update,
        pagination: { ...old.pagination, pageIndex: 0 }
      }))
  })
  createEffect(
    request,
    (next) => {
      setLoading(true)
      // The timer also waits for a pause in typing.
      const timer = setTimeout(() => {
        setPage(fetchDeals(next))
        setLoading(false)
      }, 500)
      return () => clearTimeout(timer)
    },
    { defer: true }
  )
  return (
    <DataGrid table={table} isLoading={loading()}>
      <InputGroup class="w-56">
        <InputGroupAddon>
          <DealIcon name="search" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="Search deals"
          placeholder="Search 500 deals..."
          onInput={(event) => {
            const search = event.currentTarget.value
            setRequest((old) => ({
              ...old,
              search,
              pagination: { ...old.pagination, pageIndex: 0 }
            }))
          }}
        />
      </InputGroup>
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
      <DataGridPagination />
    </DataGrid>
  )
}
