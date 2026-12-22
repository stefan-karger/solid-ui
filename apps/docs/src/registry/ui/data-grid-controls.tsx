// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import type { Column, RowData } from "@tanstack/solid-table"
import { For, omit, Show } from "solid-js"

import { cn } from "~/lib/utils"
import { Badge } from "~/registry/ui/badge"
import { Button } from "~/registry/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator
} from "~/registry/ui/command"
import {
  getColumnTitle,
  orderColumns,
  refocus,
  useDataGrid,
  type DataGridColumn,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "~/registry/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "~/registry/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "~/registry/ui/select"

const icons = {
  ascending: ["m5 12 7-7 7 7", "M12 19V5"],
  descending: ["M12 5v14", "m19 12-7 7-7-7"],
  unsorted: ["m7 15 5 5 5-5", "m7 9 5-5 5 5"],
  clear: ["M18 6 6 18", "m6 6 12 12"],
  pinStart: ["M3 19V5", "m13 6-6 6 6 6", "M7 12h14"],
  pinEnd: ["M17 12H3", "m11 18 6-6-6-6", "M21 5v14"],
  moveStart: ["m12 19-7-7 7-7", "M19 12H5"],
  moveEnd: ["M5 12h14", "m12 5 7 7-7 7"],
  hide: [
    "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
    "M14.084 14.158a3 3 0 0 1-4.242-4.242",
    "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
    "m2 2 20 20"
  ],
  columns: ["M3 5h18v14H3z", "M9 5v14", "M15 5v14"],
  filter: ["M2 5h20", "M6 12h12", "M9 19h6"],
  check: ["M20 6 9 17l-5-5"],
  previous: ["m15 18-6-6 6-6"],
  next: ["m9 18 6-6-6-6"]
}

const Icon = (props: { name: keyof typeof icons; class?: string }) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class={props.class}
  >
    <For each={icons[props.name]}>{(path) => <path d={path} />}</For>
  </svg>
)

const SortIcon = (props: { sorted: false | "asc" | "desc" }) => (
  <Icon
    name={
      props.sorted
        ? props.sorted === "asc"
          ? "ascending"
          : "descending"
        : "unsorted"
    }
    class={cn("size-3.5", !props.sorted && "opacity-50")}
  />
)

type DataGridColumnHeaderProps<TData extends RowData, TValue> = {
  column: Column<DataGridFeatures, TData, TValue>
  /** Defaults to the title of the column. */
  title?: JSX.Element
  class?: string
}

/** A header with sorting, and a menu for what `tableLayout` allows. */
const DataGridColumnHeader = <TData extends RowData, TValue>(
  props: DataGridColumnHeaderProps<TData, TValue>
) => {
  const grid = useDataGrid()
  const column = () => props.column as unknown as DataGridColumn
  const title = () => props.title ?? getColumnTitle(column())
  const canSort = () => column().getCanSort()
  const canPin = () => !!grid.layout.columnsPinnable && column().getCanPin()
  const canMove = () => !!grid.layout.columnsMovable && !column().getIsPinned()
  const canHide = () => !!grid.layout.columnsVisibility && column().getCanHide()
  const siblings = () =>
    grid.table.getCenterVisibleLeafColumns().map(({ id }) => id)
  const move = (step: 1 | -1) => {
    const ids = siblings()
    const index = ids.indexOf(column().id)
    ids.splice(index + step, 0, ...ids.splice(index, 1))
    orderColumns(grid.table, ids)
  }
  const pin = (event: Event, side: "start" | "end" | false) => {
    column().pin(side)
    refocus(
      event.currentTarget,
      `[data-column-menu="${CSS.escape(column().id)}"]`
    )
  }
  const buttonClass = () =>
    cn(
      "-mx-2 h-7 max-w-[calc(100%+1rem)] min-w-0 justify-start gap-1 px-2 has-[>svg]:px-2",
      props.class
    )
  const content = () => (
    <>
      <span class="truncate">{title()}</span>
      <Show when={canSort()}>
        <SortIcon sorted={column().getIsSorted()} />
      </Show>
    </>
  )
  return (
    <Show
      when={canPin() || canMove() || canHide()}
      fallback={
        <Show
          when={canSort()}
          fallback={<span class={cn(props.class)}>{title()}</span>}
        >
          <Button
            variant="ghost"
            size="sm"
            class={buttonClass()}
            onClick={(event) => column().getToggleSortingHandler()?.(event)}
          >
            {content()}
          </Button>
        </Show>
      }
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={(part) => (
            <Button
              {...part}
              variant="ghost"
              size="sm"
              data-column-menu={column().id}
              class={buttonClass()}
            />
          )}
        >
          {content()}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" class="w-52">
          <Show when={canSort()}>
            <DropdownMenuItem onClick={() => column().toggleSorting(false)}>
              <Icon name="ascending" />
              {grid.labels.sortAscending}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => column().toggleSorting(true)}>
              <Icon name="descending" />
              {grid.labels.sortDescending}
            </DropdownMenuItem>
            <Show when={column().getIsSorted()}>
              <DropdownMenuItem onClick={() => column().clearSorting()}>
                <Icon name="clear" />
                {grid.labels.clearSorting}
              </DropdownMenuItem>
            </Show>
          </Show>
          <Show when={canPin()}>
            <Show when={canSort()}>
              <DropdownMenuSeparator />
            </Show>
            <Show
              when={!column().getIsPinned()}
              fallback={
                <DropdownMenuItem onClick={(event) => pin(event, false)}>
                  <Icon name="clear" />
                  {grid.labels.unpin}
                </DropdownMenuItem>
              }
            >
              <DropdownMenuItem onClick={(event) => pin(event, "start")}>
                <Icon name="pinStart" class="rtl:rotate-180" />
                {grid.labels.pinStart}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(event) => pin(event, "end")}>
                <Icon name="pinEnd" class="rtl:rotate-180" />
                {grid.labels.pinEnd}
              </DropdownMenuItem>
            </Show>
          </Show>
          <Show when={canMove()}>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={siblings()[0] === column().id}
              onClick={() => move(-1)}
            >
              <Icon name="moveStart" class="rtl:rotate-180" />
              {grid.labels.moveStart}
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={siblings().at(-1) === column().id}
              onClick={() => move(1)}
            >
              <Icon name="moveEnd" class="rtl:rotate-180" />
              {grid.labels.moveEnd}
            </DropdownMenuItem>
          </Show>
          <Show when={canHide()}>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => column().toggleVisibility(false)}>
              <Icon name="hide" />
              {grid.labels.hideColumn}
            </DropdownMenuItem>
          </Show>
        </DropdownMenuContent>
      </DropdownMenu>
    </Show>
  )
}

/** A menu that shows and hides columns. */
const DataGridColumnVisibility = (props: {
  class?: string
  children?: JSX.Element
}) => {
  const grid = useDataGrid()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={(part) => (
          <Button
            {...part}
            variant="outline"
            size="sm"
            class={cn(props.class)}
          />
        )}
      >
        {props.children ?? (
          <>
            <Icon name="columns" />
            {grid.labels.columns}
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" class="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{grid.labels.columns}</DropdownMenuLabel>
          <For
            each={grid.table
              .getAllLeafColumns()
              .filter((column) => column.getCanHide())}
          >
            {(column) => (
              <DropdownMenuCheckboxItem
                value={column.id}
                checked={column.getIsVisible()}
                onCheckedChange={(checked) =>
                  column.toggleVisibility(checked === true)
                }
              >
                {getColumnTitle(column)}
              </DropdownMenuCheckboxItem>
            )}
          </For>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

type DataGridFilterOption = {
  value: string
  label: string
  icon?: () => JSX.Element
}

/**
 * Filters a column by its values, with a count for each. The column needs
 * `filterFn: "arrHas"`.
 */
const DataGridColumnFilter = <TData extends RowData, TValue>(props: {
  column: Column<DataGridFeatures, TData, TValue>
  options: DataGridFilterOption[]
  title?: string
  class?: string
}) => {
  const grid = useDataGrid()
  const column = () => props.column as unknown as DataGridColumn
  const title = () => props.title ?? getColumnTitle(column())
  const selected = () => (column().getFilterValue() as string[]) ?? []
  const counts = () => column().getFacetedUniqueValues()
  const toggle = (value: string) => {
    const next = selected().includes(value)
      ? selected().filter((other) => other !== value)
      : [...selected(), value]
    column().setFilterValue(next.length ? next : undefined)
  }
  return (
    <Popover>
      <PopoverTrigger
        render={(part) => (
          <Button
            {...part}
            variant="outline"
            size="sm"
            class={cn("border-dashed", props.class)}
          />
        )}
      >
        <Icon name="filter" />
        {title()}
        <Show when={selected().length}>
          <Badge variant="secondary" class="font-normal">
            {selected().length > 2
              ? grid.labels.selectedCount(selected().length)
              : props.options
                  .filter((option) => selected().includes(option.value))
                  .map((option) => option.label)
                  .join(", ")}
          </Badge>
        </Show>
      </PopoverTrigger>
      <PopoverContent align="start" class="w-56 p-0" aria-label={title()}>
        <Command>
          <CommandInput
            aria-label={title()}
            placeholder={grid.labels.searchOptions}
          />
          <CommandList>
            <CommandEmpty>{grid.labels.noOptions}</CommandEmpty>
            <CommandGroup>
              <For each={props.options}>
                {(option) => (
                  <CommandItem
                    value={option.value}
                    keywords={[option.label]}
                    onSelect={() => toggle(option.value)}
                  >
                    <span
                      class={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input [&_svg]:size-3.5",
                        selected().includes(option.value) &&
                          "border-primary bg-primary text-primary-foreground [&_svg]:text-primary-foreground"
                      )}
                    >
                      <Show when={selected().includes(option.value)}>
                        <Icon name="check" />
                      </Show>
                    </span>
                    {option.icon?.()}
                    <span class="flex-1 truncate">{option.label}</span>
                    <span class="text-xs text-muted-foreground tabular-nums">
                      {counts().get(option.value) ?? 0}
                    </span>
                  </CommandItem>
                )}
              </For>
            </CommandGroup>
            <Show when={selected().length}>
              <CommandSeparator />
              <CommandGroup>
                <CommandItem
                  value="clear-filter"
                  class="justify-center"
                  onSelect={() => column().setFilterValue(undefined)}
                >
                  {grid.labels.clearFilter}
                </CommandItem>
              </CommandGroup>
            </Show>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

/** The page numbers to show: both ends and the run around the current page. */
function pageItems(page: number, count: number): (number | "gap")[] {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index)
  const start = Math.max(1, Math.min(page - 1, count - 5))
  const end = Math.min(count - 2, Math.max(page + 1, 4))
  return [
    0,
    ...(start > 1 ? (["gap"] as const) : []),
    ...Array.from({ length: end - start + 1 }, (_, index) => start + index),
    ...(end < count - 2 ? (["gap"] as const) : []),
    count - 1
  ]
}

type DataGridPaginationProps = Omit<
  ComponentProps<"nav">,
  "children" | "class"
> & {
  class?: string
  /** The page sizes to choose from. */
  sizes?: number[]
}

const DataGridPagination = (props: DataGridPaginationProps) => {
  const others = omit(props, "class", "sizes")
  const grid = useDataGrid()
  const pagination = () => grid.table.atoms.pagination.get()
  const total = () => grid.table.getRowCount()
  const pages = () => grid.table.getPageCount()
  const from = () =>
    total() ? pagination().pageIndex * pagination().pageSize + 1 : 0
  const to = () =>
    Math.min((pagination().pageIndex + 1) * pagination().pageSize, total())
  return (
    <nav
      aria-label="Pagination"
      data-slot="data-grid-pagination"
      {...others}
      class={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-muted-foreground",
        props.class
      )}
    >
      <div class="flex items-center gap-2">
        <span>{grid.labels.rowsPerPage}</span>
        <Select
          value={String(pagination().pageSize)}
          onValueChange={(size) => size && grid.table.setPageSize(Number(size))}
        >
          <SelectTrigger size="sm" aria-label={grid.labels.rowsPerPage}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <For each={props.sizes ?? [5, 10, 25, 50, 100]}>
              {(size) => <SelectItem value={String(size)}>{size}</SelectItem>}
            </For>
          </SelectContent>
        </Select>
      </div>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span class="tabular-nums" aria-live="polite">
          {grid.labels.pageInfo(from(), to(), total())}
        </span>
        <Show when={pages() > 1}>
          <div class="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={grid.labels.previousPage}
              disabled={!grid.table.getCanPreviousPage()}
              onClick={() => grid.table.previousPage()}
            >
              <Icon name="previous" class="rtl:rotate-180" />
            </Button>
            <For
              each={pageItems(pagination().pageIndex, pages())}
              keyed={false}
            >
              {(item) => (
                <Show
                  when={item() !== "gap"}
                  fallback={
                    <span aria-hidden="true" class="w-7 text-center">
                      …
                    </span>
                  }
                >
                  <Button
                    variant={
                      item() === pagination().pageIndex ? "outline" : "ghost"
                    }
                    size="icon-sm"
                    class="w-auto min-w-7 px-1.5 tabular-nums"
                    aria-label={grid.labels.goToPage(Number(item()) + 1)}
                    aria-current={
                      item() === pagination().pageIndex ? "page" : undefined
                    }
                    onClick={() => grid.table.setPageIndex(Number(item()))}
                  >
                    {Number(item()) + 1}
                  </Button>
                </Show>
              )}
            </For>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={grid.labels.nextPage}
              disabled={!grid.table.getCanNextPage()}
              onClick={() => grid.table.nextPage()}
            >
              <Icon name="next" class="rtl:rotate-180" />
            </Button>
          </div>
        </Show>
      </div>
    </nav>
  )
}

export {
  DataGridColumnFilter,
  DataGridColumnHeader,
  DataGridColumnVisibility,
  DataGridPagination,
  pageItems,
  type DataGridColumnHeaderProps,
  type DataGridFilterOption,
  type DataGridPaginationProps
}
