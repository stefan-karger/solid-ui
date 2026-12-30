import { createTable, type RowSelectionState } from "@tanstack/solid-table"
import { createUndoStack, matchesShortcut } from "@ui-sdk/core"
import { createMemo, createSignal, For, Show } from "solid-js"

import { columns } from "~/registry/blocks/data-grid-pipeline/columns"
import {
  createDeals,
  dealFields,
  DealIcon,
  formatMoney,
  StageDot,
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
import { Card, CardFooter, CardHeader } from "~/registry/ui/card"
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
import {
  DataGridColumnVisibility,
  DataGridSelectionBar
} from "~/registry/ui/data-grid-controls"
import { DataGridTableVirtual } from "~/registry/ui/data-grid-virtual"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "~/registry/ui/dropdown-menu"
import { Filters } from "~/registry/ui/filters"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from "~/registry/ui/input-group"
import { Kbd } from "~/registry/ui/kbd"
import { Popover, PopoverContent, PopoverTrigger } from "~/registry/ui/popover"
import { Tabs, TabsList, TabsTrigger } from "~/registry/ui/tabs"

const fields: FilterField[] = [
  ...dealFields,
  {
    id: "probability",
    label: "Probability",
    icon: () => <DealIcon name="percent" />,
    type: "number",
    format: (value) => `${value}%`
  }
]

const shortcuts = [
  { keys: ["Enter"], label: "Edit the cell, or just type" },
  { keys: ["Shift", "↓"], label: "Select more cells" },
  { keys: ["Ctrl", "C"], label: "Copy, and Ctrl V to paste" },
  { keys: ["Ctrl", "D"], label: "Fill the selection down" },
  { keys: ["Ctrl", "Z"], label: "Undo, with Shift redo" }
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

const contentOf = ({ combinator, rules }: FilterQuery) =>
  JSON.stringify([combinator, rules])

const initialDeals = createDeals(2000)
const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0)

export default function Pipeline() {
  const [deals, setDeals] = createSignal(initialDeals)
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

  const view = () =>
    views.find((one) => contentOf(one.query) === contentOf(query()))?.value ??
    null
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

  const rows = () => table.getRowModel().rows
  const numbers = createMemo(() => {
    const { rowIds = [], columnIds = [] } = cells() ?? {}
    const ids = new Set(rowIds)
    return rows()
      .filter((row) => ids.has(row.id))
      .flatMap((row) =>
        columnIds.flatMap((id) => {
          const value = row.getValue(id)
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
            {formatMoney(sum(rows().map((row) => row.original.value)))}
          </p>
        </div>
        <Tabs
          value={view()}
          onValueChange={(value) => {
            const next = views.find((one) => one.value === value)
            if (next) setQuery(next.query)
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
        class="relative min-h-0 flex-1"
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
        <Card class="min-h-0 w-full flex-1 gap-3 py-3.5">
          <CardHeader class="flex flex-wrap items-start gap-2 px-3">
            <InputGroup class="w-52 max-lg:flex-1">
              <InputGroupAddon>
                <DealIcon name="search" />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label="Search deals"
                placeholder="Search deals..."
                onInput={(event) =>
                  table.setGlobalFilter(event.currentTarget.value)
                }
              />
            </InputGroup>
            <Filters
              class="flex-1 max-lg:order-last max-lg:basis-full"
              fields={fields}
              query={query()}
              onQueryChange={setQuery}
            />
            <DataGridColumnVisibility />
          </CardHeader>
          <DataGridCells
            class="min-h-0 flex-1"
            onCellsChange={(changes) =>
              save(applyCellChanges(deals(), changes, (deal) => deal.id))
            }
            onSelectionChange={setCells}
          >
            <DataGridContainer class="h-full border-y">
              <DataGridTableVirtual virtualizeColumns estimateSize={36} />
            </DataGridContainer>
          </DataGridCells>
          <CardFooter class="min-h-7 flex-wrap justify-between gap-x-6 gap-y-1 border-none bg-transparent px-3 py-0 text-sm text-muted-foreground tabular-nums">
            <span>
              {rows().length.toLocaleString("en-US")} of{" "}
              {deals().length.toLocaleString("en-US")} deals
            </span>
            <span class="flex items-center gap-3">
              <Show when={numbers().length > 1}>
                <span>
                  Count {numbers().length} · Average{" "}
                  {(sum(numbers()) / numbers().length).toLocaleString("en-US", {
                    maximumFractionDigits: 1
                  })}{" "}
                  · Sum {sum(numbers()).toLocaleString("en-US")}
                </span>
              </Show>
              <Popover>
                <PopoverTrigger
                  aria-label="Keyboard shortcuts"
                  render={(part) => (
                    <Button {...part} variant="ghost" size="icon-sm">
                      ?
                    </Button>
                  )}
                />
                <PopoverContent align="end" aria-label="Keyboard shortcuts">
                  <ul class="flex flex-col gap-2 text-sm">
                    <For each={shortcuts}>
                      {(shortcut) => (
                        <li class="flex items-center justify-between gap-4">
                          {shortcut.label}
                          <span class="flex gap-1">
                            <For each={shortcut.keys}>
                              {(key) => <Kbd>{key}</Kbd>}
                            </For>
                          </span>
                        </li>
                      )}
                    </For>
                  </ul>
                </PopoverContent>
              </Popover>
            </span>
          </CardFooter>
        </Card>
        <DataGridSelectionBar class="absolute bottom-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={(part) => (
                <Button {...part} variant="outline" size="sm">
                  Set Stage
                </Button>
              )}
            />
            <DropdownMenuContent align="center" class="w-36">
              <For each={stages}>
                {(stage) => (
                  <DropdownMenuItem onClick={() => setStage(stage)}>
                    <StageDot stage={stage} />
                    {stage}
                  </DropdownMenuItem>
                )}
              </For>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="destructive" size="sm" onClick={remove}>
            Delete
          </Button>
        </DataGridSelectionBar>
      </DataGrid>
    </main>
  )
}
