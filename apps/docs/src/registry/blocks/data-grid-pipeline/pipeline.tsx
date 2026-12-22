import { createTable, type RowSelectionState } from "@tanstack/solid-table"
import { createUndoStack, matchesShortcut } from "@ui-sdk/core"
import { createMemo, createSignal, For, Show } from "solid-js"

import { columns } from "~/registry/blocks/data-grid-pipeline/columns"
import {
  createDeals,
  formatMoney,
  regions,
  stages,
  type Deal
} from "~/registry/lib/data-grid-demo"
import {
  createFilterQuery,
  createFilterRule,
  matchesFilterQuery,
  type FilterField,
  type FilterQuery
} from "~/registry/lib/filter-query"
import { Button } from "~/registry/ui/button"
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures
} from "~/registry/ui/data-grid"
import {
  applyCellChanges,
  DataGridCells,
  type DataGridSelection
} from "~/registry/ui/data-grid-cells"
import { DataGridColumnVisibility } from "~/registry/ui/data-grid-controls"
import { DataGridTableVirtual } from "~/registry/ui/data-grid-virtual"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "~/registry/ui/dropdown-menu"
import { Filters } from "~/registry/ui/filters"
import { Input } from "~/registry/ui/input"
import { Tabs, TabsList, TabsTrigger } from "~/registry/ui/tabs"

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }))

const fields: FilterField[] = [
  { id: "company", label: "Company" },
  { id: "stage", label: "Stage", type: "select", options: toOptions(stages) },
  {
    id: "value",
    label: "Value",
    type: "number",
    format: (value) => formatMoney(Number(value))
  },
  {
    id: "probability",
    label: "Probability",
    type: "number",
    format: (value) => `${value}%`
  },
  { id: "closeDate", label: "Close Date", type: "date" },
  { id: "owner", label: "Owner" },
  {
    id: "region",
    label: "Region",
    type: "select",
    options: toOptions(regions)
  }
]

const views: { value: string; label: string; query: FilterQuery }[] = [
  { value: "all", label: "All Deals", query: createFilterQuery() },
  {
    value: "open",
    label: "Open",
    query: createFilterQuery([
      createFilterRule({
        path: ["stage"],
        operator: "is_none_of",
        value: ["Won", "Lost"]
      })
    ])
  },
  {
    value: "commit",
    label: "Likely to Close",
    query: createFilterQuery([
      createFilterRule({ path: ["stage"], operator: "is", value: "Proposal" }),
      createFilterRule({ path: ["probability"], operator: "gte", value: 70 })
    ])
  }
]

const initialDeals = createDeals(2000)
const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0)

export default function Pipeline() {
  const [deals, setDeals] = createSignal(initialDeals)
  const [view, setView] = createSignal("all")
  const [query, setQuery] = createSignal(createFilterQuery())
  const [rowSelection, setRowSelection] = createSignal<RowSelectionState>({})
  const [cells, setCells] = createSignal<DataGridSelection | null>(null)
  const history = createUndoStack(initialDeals)

  const save = (next: Deal[]) => {
    history.record(next)
    setDeals(next)
  }
  const travel = (event: KeyboardEvent) => {
    const redo = matchesShortcut(event, "mod+shift+z")
    if (!redo && !matchesShortcut(event, "mod+z")) return
    // Typing in a field has its own undo.
    if (event.target instanceof HTMLInputElement) return
    event.preventDefault()
    const next = redo ? history.redo() : history.undo()
    if (next) setDeals(next)
  }

  const shown = createMemo(() =>
    deals().filter((deal) => matchesFilterQuery(deal, query()))
  )
  const table = createTable({
    features: dataGridFeatures,
    columns,
    get data() {
      return shown()
    },
    getRowId: (deal) => deal.id,
    manualPagination: true,
    initialState: {
      columnPinning: { start: ["select", "company"], end: [] },
      sorting: [{ id: "value", desc: true }]
    },
    state: {
      get rowSelection() {
        return rowSelection()
      }
    },
    onRowSelectionChange: setRowSelection
  })

  const rows = () => table.getRowModel().rows.map((row) => row.original)
  const selected = () => deals().filter((deal) => rowSelection()[deal.id])
  const numbers = createMemo(() => {
    const { rowIds = [], columnIds = [] } = cells() ?? {}
    const ids = new Set(rowIds)
    return rows()
      .filter((deal) => ids.has(deal.id))
      .flatMap((deal) =>
        columnIds.flatMap((id) => {
          const value = deal[id as keyof Deal]
          return typeof value === "number" ? value : []
        })
      )
  })
  const setStage = (stage: Deal["stage"]) =>
    save(
      deals().map((deal) =>
        rowSelection()[deal.id] ? { ...deal, stage } : deal
      )
    )
  const remove = () => {
    save(deals().filter((deal) => !rowSelection()[deal.id]))
    setRowSelection({})
  }

  return (
    <main
      class="flex h-svh w-full min-w-0 flex-col gap-4 p-4 md:p-6"
      onKeyDown={travel}
    >
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-semibold">Pipeline</h1>
          <p class="text-sm text-muted-foreground tabular-nums">
            {rows().length.toLocaleString("en-US")} deals worth{" "}
            {formatMoney(sum(rows().map((deal) => deal.value)))}
          </p>
        </div>
        <Tabs
          value={view()}
          onValueChange={(value) => {
            const next = views.find((one) => one.value === value)
            if (!next) return
            setView(next.value)
            setQuery(next.query)
          }}
        >
          <TabsList aria-label="Saved views">
            <For each={views}>
              {(one) => (
                <TabsTrigger value={one.value}>{one.label}</TabsTrigger>
              )}
            </For>
          </TabsList>
        </Tabs>
      </header>
      <DataGrid
        table={table}
        class="min-h-0 flex-1"
        emptyMessage="No deal matches these filters."
        tableLayout={{
          cellBorder: true,
          dense: true,
          headerSticky: true,
          columnsMovable: true,
          columnsPinnable: true,
          columnsResizable: true,
          columnsVisibility: true
        }}
      >
        <div class="flex flex-wrap items-center gap-2">
          <Input
            type="search"
            aria-label="Search deals"
            placeholder="Search deals..."
            class="h-8 w-52"
            onInput={(event) =>
              table.setGlobalFilter(event.currentTarget.value)
            }
          />
          <Filters fields={fields} query={query()} onQueryChange={setQuery} />
          <div class="ms-auto flex items-center gap-2">
            <Show when={selected().length}>
              <span class="text-sm text-muted-foreground tabular-nums">
                {selected().length} selected
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={(part) => (
                    <Button {...part} variant="outline" size="sm">
                      Set Stage
                    </Button>
                  )}
                />
                <DropdownMenuContent align="end" class="w-36">
                  <For each={stages}>
                    {(stage) => (
                      <DropdownMenuItem onClick={() => setStage(stage)}>
                        {stage}
                      </DropdownMenuItem>
                    )}
                  </For>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="destructive" size="sm" onClick={remove}>
                Delete
              </Button>
            </Show>
            <DataGridColumnVisibility />
          </div>
        </div>
        <DataGridCells
          class="min-h-0 flex-1"
          onCellsChange={(changes) =>
            save(applyCellChanges(deals(), changes, (deal) => deal.id))
          }
          onSelectionChange={setCells}
        >
          <DataGridContainer class="h-full">
            <DataGridTableVirtual virtualizeColumns estimateSize={33} />
          </DataGridContainer>
        </DataGridCells>
        <footer class="flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-muted-foreground tabular-nums">
          <span>Type to edit, drag to select, Ctrl+C and Ctrl+V to copy.</span>
          <Show when={numbers().length > 1}>
            <span>
              Count {numbers().length} · Average{" "}
              {(sum(numbers()) / numbers().length).toLocaleString("en-US", {
                maximumFractionDigits: 1
              })}{" "}
              · Sum {sum(numbers()).toLocaleString("en-US")}
            </span>
          </Show>
        </footer>
      </DataGrid>
    </main>
  )
}
