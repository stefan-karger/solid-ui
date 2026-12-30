import { createColumnHelper, createTable } from "@tanstack/solid-table"

import {
  createDeals,
  formatDate,
  formatMoney,
  StageBadge,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  DataGridTableRowExpand,
  type DataGridFeatures
} from "~/registry/ui/data-grid"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("company", {
    header: "Company",
    size: 220,
    cell: (info) => (
      <DataGridTableRowExpand row={info.row}>
        <span class="truncate">{info.getValue()}</span>
      </DataGridTableRowExpand>
    )
  }),
  column.accessor("stage", {
    header: "Stage",
    cell: (info) => <StageBadge stage={info.getValue()} />
  }),
  column.accessor("value", {
    header: "Value",
    cell: (info) => formatMoney(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums" }
  })
])

const data = createDeals(5)

const DealDetails = (props: { deal: Deal }) => (
  <dl class="grid grid-cols-2 gap-4 bg-muted/40 py-4 ps-12 pe-4 text-sm sm:grid-cols-4 [&_dt]:mb-1 [&_dt]:text-xs">
    <div>
      <dt class="text-muted-foreground">Contact</dt>
      <dd class="font-medium">{props.deal.contact}</dd>
    </div>
    <div>
      <dt class="text-muted-foreground">Owner</dt>
      <dd class="font-medium">{props.deal.owner}</dd>
    </div>
    <div>
      <dt class="text-muted-foreground">Close Date</dt>
      <dd class="font-medium">{formatDate(props.deal.closeDate)}</dd>
    </div>
    <div>
      <dt class="text-muted-foreground">Probability</dt>
      <dd class="font-medium">{props.deal.probability}%</dd>
    </div>
  </dl>
)

export default function DataGridExpand() {
  const table = createTable({
    features: dataGridFeatures,
    columns,
    data,
    getRowId: (deal) => deal.id,
    getRowCanExpand: () => true,
    initialState: { expanded: { [data[0]!.id]: true } }
  })
  return (
    <DataGrid
      table={table}
      expandedContent={(deal) => <DealDetails deal={deal} />}
    >
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>
    </DataGrid>
  )
}
