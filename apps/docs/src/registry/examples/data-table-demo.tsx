import {
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  createTable,
  filterFns,
  FlexRender,
  globalFilteringFeature,
  columnFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures
} from "@tanstack/solid-table"
import { For, Show } from "solid-js"

import { Button } from "~/registry/ui/button"
import { Input } from "~/registry/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "~/registry/ui/table"

type Payment = { id: string; email: string; status: string; amount: number }

const data: Payment[] = [
  { id: "p1", email: "mara@example.com", status: "Paid", amount: 316 },
  { id: "p2", email: "tomas@example.com", status: "Pending", amount: 242 },
  { id: "p3", email: "aiko@example.com", status: "Paid", amount: 837 },
  { id: "p4", email: "ben@example.com", status: "Failed", amount: 721 },
  { id: "p5", email: "clara@example.com", status: "Paid", amount: 150 },
  { id: "p6", email: "dev@example.com", status: "Pending", amount: 498 },
  { id: "p7", email: "elif@example.com", status: "Paid", amount: 605 }
]

// Only the features listed here end up in your bundle.
const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns,
  sortFns
})

const column = createColumnHelper<typeof features, Payment>()

const columns = column.columns([
  column.accessor("status", { header: "Status" }),
  column.accessor("email", {
    header: (info) => (
      <button
        type="button"
        class="inline-flex items-center gap-1 rounded-sm [text-transform:inherit] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        onClick={() => info.column.toggleSorting()}
      >
        Email
        <Show when={info.column.getIsSorted()}>
          {(direction) => (
            <span aria-hidden="true">{direction() === "asc" ? "↑" : "↓"}</span>
          )}
        </Show>
      </button>
    )
  }),
  column.accessor("amount", {
    header: () => <div class="text-end">Amount</div>,
    cell: (info) => (
      <div class="text-end tabular-nums">${info.getValue()}.00</div>
    )
  })
])

const ariaSort = {
  asc: "ascending",
  desc: "descending",
  none: undefined
} as const

export default function DataTableDemo() {
  const table = createTable({
    features,
    columns,
    data,
    getRowId: (payment) => payment.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 4 } }
  })
  return (
    <div class="flex w-full flex-col gap-4">
      <Input
        type="search"
        aria-label="Search payments"
        placeholder="Search payments..."
        class="max-w-xs"
        onInput={(event) => table.setGlobalFilter(event.currentTarget.value)}
      />
      <div class="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <For each={table.getHeaderGroups()}>
              {(group) => (
                <TableRow>
                  <For each={group.headers}>
                    {(header) => (
                      <TableHead
                        aria-sort={
                          ariaSort[header.column.getIsSorted() || "none"]
                        }
                      >
                        <FlexRender header={header} />
                      </TableHead>
                    )}
                  </For>
                </TableRow>
              )}
            </For>
          </TableHeader>
          <TableBody>
            <For
              each={table.getRowModel().rows}
              keyed={(row) => row.id}
              fallback={
                <TableRow>
                  <TableCell colspan={columns.length} class="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              }
            >
              {(row) => (
                <TableRow>
                  <For each={row().getAllCells()}>
                    {(cell) => (
                      <TableCell>
                        <FlexRender cell={cell} />
                      </TableCell>
                    )}
                  </For>
                </TableRow>
              )}
            </For>
          </TableBody>
        </Table>
      </div>
      <div class="flex justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
