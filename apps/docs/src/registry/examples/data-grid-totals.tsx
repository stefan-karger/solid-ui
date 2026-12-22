import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { For } from "solid-js"

import {
  createDeals,
  formatMoney,
  StageBadge,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridFooterCell,
  DataGridFooterRow,
  DataGridTable,
  type DataGridFeatures
} from "~/registry/ui/data-grid"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", { header: "Company", size: 190 }),
  column.accessor("stage", {
    header: "Stage",
    size: 120,
    cell: (info) => <StageBadge stage={info.getValue()} />
  }),
  column.accessor("probability", {
    header: "Chance",
    size: 90,
    cell: (info) => `${info.getValue()}%`,
    meta: { align: "end", cellClass: "tabular-nums" }
  }),
  column.accessor("value", {
    header: "Value",
    size: 110,
    cell: (info) => formatMoney(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums" }
  })
])

const data = createDeals(5)
const sum = (value: (deal: Deal) => number) =>
  data.reduce((total, deal) => total + value(deal), 0)
const totals = [
  { label: "Total", value: sum((deal) => deal.value) },
  {
    label: "Weighted",
    value: sum((deal) => (deal.value * deal.probability) / 100)
  }
]

export default function DataGridTotals() {
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
    getRowId: (deal) => deal.id
  })
  return (
    <DataGrid table={table}>
      <DataGridContainer>
        <DataGridTable
          footerContent={
            <For each={totals}>
              {(total) => (
                <DataGridFooterRow>
                  <DataGridFooterCell
                    colSpan={3}
                    class="text-end text-muted-foreground"
                  >
                    {total.label}
                  </DataGridFooterCell>
                  <DataGridFooterCell class="text-end tabular-nums">
                    {formatMoney(total.value)}
                  </DataGridFooterCell>
                </DataGridFooterRow>
              )}
            </For>
          }
        />
      </DataGridContainer>
    </DataGrid>
  )
}
