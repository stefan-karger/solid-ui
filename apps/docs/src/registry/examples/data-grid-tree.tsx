import { createColumnHelper, createTable } from "@tanstack/solid-table"

import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  DataGridTableRowExpand,
  type DataGridFeatures
} from "~/registry/ui/data-grid"

type Account = {
  name: string
  budget: number
  spent: number
  children?: Account[]
}

const data: Account[] = [
  {
    name: "Marketing",
    budget: 120_000,
    spent: 84_500,
    children: [
      { name: "Events", budget: 60_000, spent: 48_200 },
      {
        name: "Advertising",
        budget: 60_000,
        spent: 36_300,
        children: [
          { name: "Search", budget: 40_000, spent: 25_100 },
          { name: "Print", budget: 20_000, spent: 11_200 }
        ]
      }
    ]
  },
  {
    name: "Operations",
    budget: 90_000,
    spent: 71_000,
    children: [
      { name: "Software", budget: 50_000, spent: 43_800 },
      { name: "Travel", budget: 40_000, spent: 27_200 }
    ]
  }
]

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
})

const column = createColumnHelper<DataGridFeatures, Account>()

const columns = column.columns([
  column.accessor("name", {
    header: "Account",
    size: 240,
    cell: (info) => (
      <DataGridTableRowExpand row={info.row}>
        <span class="truncate">{info.getValue()}</span>
      </DataGridTableRowExpand>
    )
  }),
  column.accessor("budget", {
    header: "Budget",
    size: 120,
    cell: (info) => money.format(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums" }
  }),
  column.accessor("spent", {
    header: "Spent",
    size: 120,
    cell: (info) => money.format(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums" }
  })
])

export default function DataGridTree() {
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
    getRowId: (account) => account.name,
    getSubRows: (account) => account.children,
    initialState: { expanded: { Marketing: true } }
  })
  return (
    <DataGrid table={table}>
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
    </DataGrid>
  )
}
