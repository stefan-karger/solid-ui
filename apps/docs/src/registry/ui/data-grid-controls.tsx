// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import type { Column, RowData } from "@tanstack/solid-table"
import { For, omit, onSettled, Show } from "solid-js"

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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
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
import { Separator } from "~/registry/ui/separator"
import { Skeleton } from "~/registry/ui/skeleton"

const icons = {
  ascending: ["m5 12 7-7 7 7", "M12 19V5"],
  descending: ["M12 5v14", "m19 12-7 7-7-7"],
  unsorted: ["m7 15 5 5 5-5", "m7 9 5-5 5 5"],
  pinStart: ["M3 19V5", "m13 6-6 6 6 6", "M7 12h14"],
  pinEnd: ["M17 12H3", "m11 18 6-6-6-6", "M21 5v14"],
  unpin: [
    "M12 17v5",
    "M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89",
    "m2 2 20 20",
    "M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11"
  ],
  moveStart: ["m12 19-7-7 7-7", "M19 12H5"],
  moveEnd: ["M5 12h14", "m12 5 7 7-7 7"],
  columns: [
    "M20 7h-9",
    "M14 17H5",
    "M14 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
    "M4 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0"
  ],
  add: ["M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0", "M8 12h8", "M12 8v8"],
  more: [
    "M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0",
    "M18 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0",
    "M4 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0"
  ],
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
    class="size-3.25"
  />
)

// Shows a column by its icon and title.
const ColumnTitle = (props: {
  column: DataGridColumn
  title?: JSX.Element
}) => (
  <>
    <Show when={props.column.columnDef.meta?.icon}>
      {(icon) => (
        <span class="shrink-0 opacity-60 [&_svg]:size-3.5">{icon()()}</span>
      )}
    </Show>
    <span class="truncate">{props.title ?? getColumnTitle(props.column)}</span>
  </>
)

/** The columns to show, as items that leave the menu open. */
const ColumnItems = () => {
  const grid = useDataGrid()
  const columns = () =>
    grid.table.getAllLeafColumns().filter((column) => column.getCanHide())
  const isLast = (column: DataGridColumn) =>
    column.getIsVisible() &&
    columns().filter((other) => other.getIsVisible()).length === 1
  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>{grid.labels.toggleColumns}</DropdownMenuLabel>
      <For each={columns()}>
        {(column) => (
          <DropdownMenuCheckboxItem
            value={column.id}
            // The last one stays, so the grid never ends up empty.
            disabled={isLast(column)}
            checked={column.getIsVisible()}
            onCheckedChange={(checked) =>
              column.toggleVisibility(checked === true)
            }
          >
            <ColumnTitle column={column} />
          </DropdownMenuCheckboxItem>
        )}
      </For>
    </DropdownMenuGroup>
  )
}

/** An item that is checked while it applies, and undoes itself when chosen again. */
const ToggleItem = (props: {
  icon: keyof typeof icons
  checked: boolean
  onToggle: (checked: boolean) => void
  children: JSX.Element
}) => (
  <DropdownMenuCheckboxItem
    closeOnSelect
    checked={props.checked}
    onCheckedChange={(checked) => props.onToggle(checked === true)}
    class="*:first:text-primary!"
  >
    <Icon
      name={props.icon}
      class={cn(
        "size-3.5 text-muted-foreground",
        props.icon.startsWith("pin") && "rtl:rotate-180"
      )}
    />
    {props.children}
  </DropdownMenuCheckboxItem>
)

type DataGridColumnHeaderProps<TData extends RowData, TValue> = {
  column: Column<DataGridFeatures, TData, TValue>
  /** Defaults to the title of the column. */
  title?: JSX.Element
  /** Shows a filter at the top of the menu. */
  filter?: () => JSX.Element
  class?: string
}

/** A header with sorting, and a menu for what `tableLayout` allows. */
const DataGridColumnHeader = <TData extends RowData, TValue>(
  props: DataGridColumnHeaderProps<TData, TValue>
) => {
  const grid = useDataGrid()
  const column = () => props.column as unknown as DataGridColumn
  const canSort = () => column().getCanSort()
  const canPin = () => !!grid.layout.columnsPinnable && column().getCanPin()
  const canMove = () => !!grid.layout.columnsMovable
  const canHide = () => !!grid.layout.columnsVisibility
  const siblings = () =>
    grid.table.getCenterVisibleLeafColumns().map(({ id }) => id)
  const focusMenu = () =>
    refocus(grid.scroller(), `[data-column-menu="${CSS.escape(column().id)}"]`)
  const move = (step: 1 | -1) => {
    const ids = siblings()
    const index = ids.indexOf(column().id)
    ids.splice(index + step, 0, ...ids.splice(index, 1))
    orderColumns(grid.table, ids)
    focusMenu()
  }
  const pin = (side: "start" | "end" | false) => {
    column().pin(side)
    focusMenu()
  }
  const sort = (direction: "asc" | "desc", checked: boolean) =>
    checked
      ? column().toggleSorting(direction === "desc")
      : column().clearSorting()
  const buttonClass = () =>
    cn(
      "cn-data-grid-head-title -mx-2 h-6 max-w-[calc(100%+1rem)] min-w-0 shrink justify-start gap-1.5 rounded-(--data-grid-control-radius) px-2 text-[length:inherit] tracking-[inherit] hover:bg-secondary hover:text-foreground has-[>svg]:px-2 aria-expanded:bg-secondary aria-expanded:text-foreground dark:hover:bg-secondary",
      grid.layout.dense && "focus-visible:ring-inset",
      props.class
    )
  const content = () => (
    <>
      <ColumnTitle column={column()} title={props.title} />
      <Show when={canSort()}>
        <SortIcon sorted={column().getIsSorted()} />
      </Show>
    </>
  )
  const align = () => column().columnDef.meta?.align
  return (
    <div
      class={cn(
        "flex min-w-0 items-center",
        align() === "end" && "justify-end",
        align() === "center" && "justify-center"
      )}
    >
      <Show
        when={canPin() || canMove() || canHide() || props.filter}
        fallback={
          <Show
            when={canSort()}
            fallback={
              <span
                class={cn(
                  "cn-data-grid-head-title inline-flex min-w-0 items-center gap-1.5",
                  props.class
                )}
              >
                <ColumnTitle column={column()} title={props.title} />
              </span>
            }
          >
            <Button
              variant="ghost"
              size="sm"
              class={buttonClass()}
              disabled={grid.isLoading}
              focusableWhenDisabled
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
          <DropdownMenuContent align="start" class="w-40">
            <Show when={props.filter}>
              {(filter) => (
                // Keys typed into the filter would move through the items.
                <div onKeyDown={(event) => event.stopPropagation()}>
                  {filter()()}
                </div>
              )}
            </Show>
            <Show when={canSort()}>
              <Show when={props.filter}>
                <DropdownMenuSeparator />
              </Show>
              <ToggleItem
                icon="ascending"
                checked={column().getIsSorted() === "asc"}
                onToggle={(checked) => sort("asc", checked)}
              >
                {grid.labels.sortAscending}
              </ToggleItem>
              <ToggleItem
                icon="descending"
                checked={column().getIsSorted() === "desc"}
                onToggle={(checked) => sort("desc", checked)}
              >
                {grid.labels.sortDescending}
              </ToggleItem>
            </Show>
            <Show when={canPin()}>
              <Show when={canSort() || props.filter}>
                <DropdownMenuSeparator />
              </Show>
              <ToggleItem
                icon="pinStart"
                checked={column().getIsPinned() === "start"}
                onToggle={(checked) => pin(checked && "start")}
              >
                {grid.labels.pinStart}
              </ToggleItem>
              <ToggleItem
                icon="pinEnd"
                checked={column().getIsPinned() === "end"}
                onToggle={(checked) => pin(checked && "end")}
              >
                {grid.labels.pinEnd}
              </ToggleItem>
            </Show>
            <Show when={canMove()}>
              <Show when={canSort() || canPin() || props.filter}>
                <DropdownMenuSeparator />
              </Show>
              <DropdownMenuItem
                disabled={
                  !!column().getIsPinned() || siblings()[0] === column().id
                }
                onClick={() => move(-1)}
              >
                <Icon name="moveStart" class="size-3.5 rtl:rotate-180" />
                {grid.labels.moveStart}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={
                  !!column().getIsPinned() || siblings().at(-1) === column().id
                }
                onClick={() => move(1)}
              >
                <Icon name="moveEnd" class="size-3.5 rtl:rotate-180" />
                {grid.labels.moveEnd}
              </DropdownMenuItem>
            </Show>
            <Show when={canHide()}>
              <Show when={canSort() || canPin() || canMove() || props.filter}>
                <DropdownMenuSeparator />
              </Show>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Icon name="columns" class="size-3.5" />
                  {grid.labels.columns}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent class="w-auto min-w-40">
                  <ColumnItems />
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </Show>
          </DropdownMenuContent>
        </DropdownMenu>
      </Show>
      <Show when={canPin() && column().getIsPinned()}>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={grid.labels.unpinColumn(getColumnTitle(column()))}
          onClick={() => pin(false)}
          class={cn(
            "ms-2 -me-1.5 rounded-(--data-grid-control-radius) hover:bg-secondary dark:hover:bg-secondary [&_svg]:size-3.5 [&_svg]:opacity-50 hover:[&_svg]:opacity-100",
            grid.layout.dense ? "size-6 focus-visible:ring-inset" : "size-7"
          )}
        >
          <Icon name="unpin" />
        </Button>
      </Show>
    </div>
  )
}

/** The size of a control in a toolbar. */
type ControlSize = "sm" | "default"

/** A menu that shows and hides columns. */
const DataGridColumnVisibility = (props: {
  size?: ControlSize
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
            size={props.size}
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
      <DropdownMenuContent align="end" class="w-auto min-w-40">
        <ColumnItems />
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
  size?: ControlSize
  class?: string
}) => {
  const grid = useDataGrid()
  const column = () => props.column as unknown as DataGridColumn
  const title = () => props.title ?? getColumnTitle(column())
  const selected = () => (column().getFilterValue() as string[]) ?? []
  const labels = () =>
    props.options
      .filter((option) => selected().includes(option.value))
      .map((option) => option.label)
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
            size={props.size}
            class={cn(props.class)}
          />
        )}
      >
        <Icon name="add" />
        {title()}
        <Show when={selected().length}>
          <Separator orientation="vertical" class="mx-1 my-auto h-4" />
          <Badge variant="secondary" class="px-1 font-normal lg:hidden">
            {selected().length}
          </Badge>
          <span class="hidden gap-1 lg:flex">
            <For
              each={
                selected().length > 2
                  ? [grid.labels.selectedCount(selected().length)]
                  : labels()
              }
            >
              {(label) => (
                <Badge variant="secondary" class="px-1 font-normal">
                  {label}
                </Badge>
              )}
            </For>
          </span>
        </Show>
      </PopoverTrigger>
      <PopoverContent align="start" class="w-50 p-0" aria-label={title()}>
        <Command class="cn-command-flush">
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
                      aria-hidden="true"
                      data-checked={
                        selected().includes(option.value) ? "" : undefined
                      }
                      class="cn-checkbox cn-data-grid-checkbox shrink-0 data-checked:[&_svg]:text-primary-foreground"
                    >
                      <Show when={selected().includes(option.value)}>
                        <span class="cn-checkbox-indicator">
                          <Icon name="check" />
                        </span>
                      </Show>
                    </span>
                    {option.icon?.()}
                    <span class="flex-1 truncate">{option.label}</span>
                    <span class="font-mono text-xs text-muted-foreground">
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

type PageItem = { type: "page" | "gap"; page: number }

/**
 * The pages to show: up to seven, or both ends and a run around the current
 * page. Always as many, so the buttons stay in place. A gap leads to the
 * nearest page it hides.
 */
function pageItems(page: number, count: number): PageItem[] {
  const pages = (start: number, length: number) =>
    Array.from({ length }, (_, index): PageItem => ({
      type: "page",
      page: start + index
    }))
  const gap = (page: number): PageItem => ({ type: "gap", page })
  if (count <= 7) return pages(0, count)
  if (page <= 3) return [...pages(0, 5), gap(5), ...pages(count - 1, 1)]
  if (page >= count - 4)
    return [...pages(0, 1), gap(count - 6), ...pages(count - 5, 5)]
  return [
    ...pages(0, 1),
    gap(page - 2),
    ...pages(page - 1, 3),
    gap(page + 2),
    ...pages(count - 1, 1)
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
  const isFirstLoad = () =>
    grid.isLoading && !grid.table.getRowModel().rows.length
  // Longer numbers widen the square button of the style.
  const PageButton = (button: {
    label: string
    page: number
    disabled?: boolean
    class?: string
    children: JSX.Element
  }) => {
    const isCurrent = () => button.page === pagination().pageIndex
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        class={cn(
          "w-auto min-w-fit px-1.5 text-muted-foreground tabular-nums",
          isCurrent() &&
            "bg-accent text-accent-foreground dark:bg-accent dark:hover:bg-accent",
          button.class
        )}
        aria-label={button.label}
        aria-current={isCurrent() ? "page" : undefined}
        disabled={button.disabled || grid.isLoading}
        // Keeps the focus while the next page loads.
        focusableWhenDisabled={grid.isLoading}
        onClick={() => grid.table.setPageIndex(button.page)}
      >
        {button.children}
      </Button>
    )
  }
  return (
    <nav
      aria-label={grid.labels.pagination}
      data-slot="data-grid-pagination"
      {...others}
      class={cn(
        "@container/pagination w-full text-sm text-muted-foreground",
        props.class
      )}
    >
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        <Show when={!isFirstLoad()} fallback={<Skeleton class="h-8 w-44" />}>
          <div class="flex items-center gap-2.5">
            {/* The pages need the room of the text. */}
            <span aria-hidden="true" class="@max-xl/pagination:hidden">
              {grid.labels.rowsPerPage}
            </span>
            <Select
              value={String(pagination().pageSize)}
              disabled={grid.isLoading}
              onValueChange={(size) =>
                size && grid.table.setPageSize(Number(size))
              }
            >
              <SelectTrigger
                size="sm"
                aria-label={grid.labels.rowsPerPage}
                class="cn-data-grid-page-select w-fit min-w-16"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent class="min-w-(--anchor-width)">
                <For each={props.sizes ?? [5, 10, 25, 50, 100]}>
                  {(size) => (
                    <SelectItem value={String(size)}>{size}</SelectItem>
                  )}
                </For>
              </SelectContent>
            </Select>
          </div>
        </Show>
        <Show when={!isFirstLoad()} fallback={<Skeleton class="h-8 w-60" />}>
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="tabular-nums" aria-live="polite">
              {grid.labels.pageInfo(from(), to(), total())}
            </span>
            <Show when={pages() > 1}>
              <div class="flex items-center gap-1">
                <PageButton
                  label={grid.labels.previousPage}
                  page={pagination().pageIndex - 1}
                  disabled={!grid.table.getCanPreviousPage()}
                >
                  <Icon name="previous" class="rtl:rotate-180" />
                </PageButton>
                <For
                  each={pageItems(pagination().pageIndex, pages())}
                  keyed={false}
                >
                  {(item) => (
                    <PageButton
                      label={grid.labels.goToPage(item().page + 1)}
                      page={item().page}
                      // On a phone only the current page fits.
                      class="not-aria-[current=page]:@max-sm/pagination:hidden"
                    >
                      <Show
                        when={item().type === "page"}
                        fallback={<Icon name="more" />}
                      >
                        {item().page + 1}
                      </Show>
                    </PageButton>
                  )}
                </For>
                <PageButton
                  label={grid.labels.nextPage}
                  page={pagination().pageIndex + 1}
                  disabled={!grid.table.getCanNextPage()}
                >
                  <Icon name="next" class="rtl:rotate-180" />
                </PageButton>
              </div>
            </Show>
          </div>
        </Show>
      </div>
    </nav>
  )
}

/** Floats over the end of the grid while rows are selected. Holds what to do with them. */
const DataGridSelectionBar = (props: {
  class?: string
  children?: JSX.Element
}) => {
  const grid = useDataGrid()
  const count = () => Object.keys(grid.table.atoms.rowSelection.get()).length
  const Bar = () => {
    let bar!: HTMLDivElement
    let hasFocus = false
    // Its last action empties the selection, and the focus would go with it.
    onSettled(() => () => {
      const { activeElement, body } = bar.ownerDocument
      if (hasFocus && (activeElement === body || bar.contains(activeElement)))
        grid.focusScroller()
    })
    return (
      <div
        ref={bar}
        data-slot="data-grid-selection-bar"
        onFocusIn={() => (hasFocus = true)}
        onFocusOut={(event) => {
          if (event.relatedTarget) hasFocus = false
        }}
        class={cn(
          "sticky inset-x-0 bottom-4 z-40 mx-auto flex w-fit max-w-[calc(100%-2rem)] flex-wrap items-center gap-2 rounded-(--data-grid-radius) border bg-popover px-3 py-2 text-popover-foreground shadow-lg",
          props.class
        )}
      >
        <span role="status" class="text-sm font-medium tabular-nums">
          {grid.labels.selectedCount(count())}
        </span>
        {props.children}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => grid.table.resetRowSelection(true)}
        >
          {grid.labels.clearSelection}
        </Button>
      </div>
    )
  }
  return (
    <Show when={count()}>
      <Bar />
    </Show>
  )
}

export {
  DataGridColumnFilter,
  DataGridColumnHeader,
  DataGridColumnVisibility,
  DataGridPagination,
  DataGridSelectionBar,
  pageItems,
  type DataGridColumnHeaderProps,
  type DataGridFilterOption,
  type DataGridPaginationProps
}
