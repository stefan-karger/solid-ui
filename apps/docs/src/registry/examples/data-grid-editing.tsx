import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { createUndoStack } from "@ui-sdk/core"
import { createSignal } from "solid-js"

import {
  createDeals,
  DealIcon,
  formatDate,
  formatMoney,
  parseDay,
  StageBadge,
  stages,
  type Deal
} from "~/registry/lib/data-grid-demo"
import { Button } from "~/registry/ui/button"
import { Calendar } from "~/registry/ui/calendar"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle
} from "~/registry/ui/card"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridFooterCell,
  DataGridFooterRow,
  DataGridTable,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import {
  applyCellChanges,
  DataGridCells,
  type DataGridSelection
} from "~/registry/ui/data-grid-cells"

const column = createColumnHelper<DataGridFeatures, Deal>()

const columns = column.columns([
  column.accessor("id", {
    header: "ID",
    size: 74,
    meta: { cellClass: "text-muted-foreground tabular-nums" }
  }),
  column.accessor("company", {
    header: "Company",
    size: 160,
    meta: { cellEdit: {} }
  }),
  column.accessor("stage", {
    header: "Stage",
    size: 112,
    cell: (info) => <StageBadge stage={info.getValue()} />,
    meta: { cellEdit: { options: [...stages] } }
  }),
  column.accessor("closeDate", {
    header: "Close Date",
    size: 112,
    cell: (info) => formatDate(info.getValue()),
    meta: {
      cellEdit: {
        parse: parseDay,
        editor: (props) => (
          <Calendar
            value={props.value}
            onValueChange={(day) => day && props.commit(day)}
          />
        )
      }
    }
  }),
  column.accessor("value", {
    header: "Value",
    size: 96,
    cell: (info) => formatMoney(info.getValue()),
    meta: { align: "end", cellClass: "tabular-nums", cellEdit: { empty: 0 } }
  })
])

const deals = createDeals(7)

export default function DataGridEditing() {
  const [data, setData] = createSignal(deals)
  const [selection, setSelection] = createSignal<DataGridSelection | null>(null)
  const history = createUndoStack(deals)
  const table = createTable({
    features: dataGridFeatures,
    columns,
    get data() {
      return data()
    },
    getRowId: (deal) => deal.id
  })
  const save = (next: Deal[]) => {
    history.record(next)
    setData(next)
  }
  const total = () => {
    const { rowIds = [], columnIds = [] } = selection() ?? {}
    if (!columnIds.includes("value")) return
    return data()
      .filter((deal) => rowIds.includes(deal.id))
      .reduce((sum, deal) => sum + deal.value, 0)
  }
  const add = () =>
    save([
      ...data(),
      {
        ...deals[0]!,
        id: `D-${1001 + data().length}`,
        company: "",
        stage: "Lead",
        value: 0
      }
    ])
  return (
    <DataGrid table={table} tableLayout={{ cellBorder: true, dense: true }}>
      <Card class="w-full gap-3 pt-3.5 pb-0">
        <CardHeader class="px-3">
          <CardTitle>Forecast</CardTitle>
          <CardDescription class="tabular-nums">
            {total() === undefined
              ? "Select values to see their sum."
              : `Sum: ${formatMoney(total()!)}`}
          </CardDescription>
        </CardHeader>
        <DataGridCells
          onCellsChange={(changes) =>
            save(applyCellChanges(data(), changes, (deal) => deal.id))
          }
          onSelectionChange={setSelection}
          onKeyDown={(event) => {
            if (!(event.ctrlKey || event.metaKey) || event.key !== "z") return
            const previous = history.undo()
            if (previous) setData(previous)
          }}
        >
          <DataGridContainer class="border-t">
            <DataGridTable
              footerContent={
                <DataGridFooterRow>
                  <DataGridFooterCell colSpan={columns.length} class="p-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      class="w-full justify-start text-muted-foreground"
                      onClick={add}
                    >
                      <DealIcon name="add" />
                      Add Deal
                    </Button>
                  </DataGridFooterCell>
                </DataGridFooterRow>
              }
            />
          </DataGridContainer>
        </DataGridCells>
      </Card>
    </DataGrid>
  )
}
