import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { createSignal } from "solid-js"

import {
  createDeals,
  formatMoney,
  PersonCell,
  StageBadge,
  type Deal
} from "~/registry/lib/data-grid-demo"
import { Button } from "~/registry/ui/button"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  DataGridTableRowSelect,
  DataGridTableRowSelectAll,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import { DataGridSelectionBar } from "~/registry/ui/data-grid-controls"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.display({
    id: "select",
    size: 40,
    header: () => <DataGridTableRowSelectAll />,
    cell: (info) => <DataGridTableRowSelect row={info.row} />
  }),
  column.accessor("owner", {
    header: "Owner",
    size: 180,
    cell: (info) => <PersonCell name={info.getValue()} />
  }),
  column.accessor("stage", {
    header: "Stage",
    size: 120,
    cell: (info) => <StageBadge stage={info.getValue()} />
  }),
  column.accessor("value", {
    header: "Value",
    size: 110,
    cell: (info) => formatMoney(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums" }
  })
])

export default function DataGridSelectionDemo() {
  const [data, setData] = createSignal(createDeals(8))
  const table = createTable({
    features: dataGridFeatures,
    columns,
    get data() {
      return data()
    },
    getRowId: (deal) => deal.id,
    initialState: { rowSelection: { "D-1002": true, "D-1003": true } }
  })
  const change = (update: (deal: Deal) => Deal[]) =>
    setData((deals) =>
      deals.flatMap((deal) =>
        table.getRow(deal.id).getIsSelected() ? update(deal) : deal
      )
    )
  return (
    <DataGrid table={table}>
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
      <DataGridSelectionBar>
        <Button
          variant="outline"
          size="sm"
          onClick={() => change((deal) => [{ ...deal, stage: "Won" }])}
        >
          Mark as Won
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            change(() => [])
            table.resetRowSelection(true)
          }}
        >
          Delete
        </Button>
      </DataGridSelectionBar>
    </DataGrid>
  )
}
