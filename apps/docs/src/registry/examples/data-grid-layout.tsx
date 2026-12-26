import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { createSignal, For } from "solid-js"

import {
  createDeals,
  DealIcon,
  formatMoney,
  PersonCell,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import { DataGridColumnHeader } from "~/registry/ui/data-grid-controls"
import { ToggleGroup, ToggleGroupItem } from "~/registry/ui/toggle-group"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", {
    meta: { title: "Company", icon: () => <DealIcon name="company" /> }
  }),
  column.accessor("owner", {
    cell: (info) => <PersonCell name={info.getValue()} />,
    meta: { title: "Owner", icon: () => <DealIcon name="person" /> }
  }),
  column.accessor("value", {
    cell: (info) => formatMoney(info.getValue()),
    meta: {
      title: "Value",
      icon: () => <DealIcon name="value" />,
      align: "end",
      cellClass: "tabular-nums"
    }
  })
])

const data = createDeals(5)
const options = [
  { value: "dense", label: "Dense" },
  { value: "striped", label: "Striped" },
  { value: "cellBorder", label: "Cell Borders" },
  { value: "headerBackground", label: "Header" },
  { value: "noRowBorder", label: "No Lines" }
]

export default function DataGridLayout() {
  const [layout, setLayout] = createSignal(["dense", "cellBorder"])
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
    defaultColumn: {
      header: (info) => <DataGridColumnHeader column={info.column} />
    },
    getRowId: (deal) => deal.id
  })
  return (
    <DataGrid
      table={table}
      tableLayout={{
        width: "auto",
        dense: layout().includes("dense"),
        striped: layout().includes("striped"),
        cellBorder: layout().includes("cellBorder"),
        headerBackground: layout().includes("headerBackground"),
        rowBorder: !layout().includes("noRowBorder")
      }}
    >
      <ToggleGroup
        multiple
        size="sm"
        variant="outline"
        spacing={1}
        class="flex-wrap"
        aria-label="Table layout"
        value={layout()}
        onValueChange={setLayout}
      >
        <For each={options}>
          {(option) => (
            <ToggleGroupItem value={option.value}>
              {option.label}
            </ToggleGroupItem>
          )}
        </For>
      </ToggleGroup>
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
    </DataGrid>
  )
}
