import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { createSignal, For } from "solid-js"

import {
  createDeals,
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
import { ToggleGroup, ToggleGroupItem } from "~/registry/ui/toggle-group"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", { header: "Company" }),
  column.accessor("owner", { header: "Owner" }),
  column.accessor("stage", { header: "Stage" }),
  column.accessor("value", {
    header: "Value",
    cell: (info) => formatMoney(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums" }
  })
])

const data = createDeals(5)
const options = [
  { value: "dense", label: "Dense" },
  { value: "striped", label: "Striped" },
  { value: "cellBorder", label: "Cell Borders" },
  { value: "headerBackground", label: "Header" }
]

export default function DataGridLayout() {
  const [layout, setLayout] = createSignal(["dense", "cellBorder"])
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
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
        headerBackground: layout().includes("headerBackground")
      }}
    >
      <ToggleGroup
        multiple
        size="sm"
        variant="outline"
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
