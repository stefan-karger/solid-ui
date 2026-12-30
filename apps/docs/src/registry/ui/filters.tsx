// The behavior follows the Filters of ReUI (https://reui.io), MIT License, Copyright (c) 2025 Keenthemes Inc.
// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import {
  addDays,
  endOfMonth,
  formatDate,
  isISODate,
  startOfMonth,
  todayDate
} from "@ui-sdk/core/date"
import * as ToolbarPrimitive from "@ui-sdk/solid/toolbar"
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  Match,
  omit,
  onSettled,
  Show,
  Switch,
  untrack,
  useContext,
  type Accessor,
  type Setter
} from "solid-js"

import { cn } from "~/lib/utils"
import {
  cloneFilterNode,
  coerceFilterValue,
  createFilterGroup,
  createFilterRule,
  getFilterFields,
  getFilterMessage,
  getFilterOperators,
  getFilterRules,
  getOppositeOperator,
  isFilterRuleComplete,
  sortFilterRange,
  updateFilterNode,
  type FilterChange,
  type FilterEditorProps,
  type FilterField,
  type FilterGroup,
  type FilterNode,
  type FilterOperator,
  type FilterOperatorName,
  type FilterOption,
  type FilterQuery,
  type FilterRule
} from "~/registry/lib/filter-query"
import { Badge } from "~/registry/ui/badge"
import { Button, buttonVariants } from "~/registry/ui/button"
import { ButtonGroup, ButtonGroupText } from "~/registry/ui/button-group"
import { Calendar } from "~/registry/ui/calendar"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator
} from "~/registry/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from "~/registry/ui/dropdown-menu"
import { Input } from "~/registry/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "~/registry/ui/popover"
import { Sortable, SortableHandle, SortableItem } from "~/registry/ui/sortable"

const defaultLabels = {
  filters: "Filters",
  addFilter: "Add Filter",
  addGroup: "Add Group",
  clear: "Clear",
  clearAll: "Clear All",
  advanced: "Advanced Filter",
  searchFields: "Search fields...",
  searchOptions: "Search...",
  noResults: "No results found.",
  chooseValue: "Choose value",
  where: "Where",
  and: "And",
  or: "Or",
  yes: "Yes",
  no: "No",
  range: (from: string, to: string) => `${from} to ${to}`,
  rangeSeparator: "to",
  from: (field: string) => `${field} from`,
  to: (field: string) => `${field} to`,
  min: "Min",
  max: "Max",
  dateToday: "Today",
  dateLast7Days: "Last 7 Days",
  dateLast30Days: "Last 30 Days",
  dateThisMonth: "This Month",
  apply: "Apply",
  discard: "Discard",
  selectedCount: (count: number) => `${count} selected`,
  groupCount: (count: number) =>
    count === 1 ? "1 condition" : `${count} conditions`,
  field: (field: string) => `Field: ${field}`,
  operator: (field: string) => `Condition for ${field}`,
  value: (field: string) => `Value for ${field}`,
  combinator: "How to combine the conditions",
  menu: (field: string) => `Actions for ${field}`,
  reorder: (field: string) => `Reorder ${field}`,
  duplicate: "Duplicate",
  negate: "Negate",
  wrapInGroup: "Wrap in Group",
  ungroup: "Ungroup",
  remove: "Remove",
  removeGroup: "Remove Group",
  builderEmpty: "No filters yet",
  builderEmptyHint: "Add a filter to narrow down what you see."
}

type FiltersLabels = typeof defaultLabels

const icons = {
  add: ["M5 12h14", "M12 5v14"],
  addFilter: ["M12 5H2", "M6 12h12", "M9 19h6", "M16 5h6", "M19 8V2"],
  addGroup: [
    "M12 10v6",
    "M9 13h6",
    "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
  ],
  filter: ["M2 5h20", "M6 12h12", "M9 19h6"],
  remove: ["M18 6 6 18", "m6 6 12 12"],
  trash: [
    "M10 11v6",
    "M14 11v6",
    "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
    "M3 6h18",
    "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
  ],
  duplicate: [
    "M8 10a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2Z",
    "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
  ],
  negate: ["M8 3 4 7l4 4", "M4 7h16", "m16 21 4-4-4-4", "M20 17H4"],
  wrap: [
    "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
    "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
    "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"
  ],
  ungroup: [
    "M5 4h6a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z",
    "M11 14h8a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1Z"
  ],
  menu: [
    "M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0",
    "M11 5a1 1 0 1 0 2 0a1 1 0 1 0-2 0",
    "M11 19a1 1 0 1 0 2 0a1 1 0 1 0-2 0"
  ],
  swap: [
    "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
    "M21 3v5h-5",
    "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
    "M8 16H3v5"
  ],
  open: ["m6 9 6 6 6-6"],
  next: ["m9 18 6-6-6-6"],
  check: ["M20 6 9 17l-5-5"],
  invalid: ["M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0", "M12 8v4", "M12 16h.01"],
  group: ["M3 5h18", "M7 12h14", "M7 19h14", "M3 12v7"]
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

type FiltersContextValue = {
  readonly fields: FilterField[]
  readonly query: FilterQuery
  readonly labels: FiltersLabels
  readonly disabled: boolean
  /** Leaves out every control that would change the query. */
  readonly readOnly: boolean
  readonly size: "default" | "sm"
  /** The size of a button that only holds an icon. */
  readonly iconSize: "icon" | "icon-sm"
  /** What stops a button. While `readOnly` it can still take the focus. */
  readonly lock: { disabled: boolean; focusableWhenDisabled: boolean }
  operators: (field: FilterField) => FilterOperator[]
  update: (id: string, change: FilterChange) => void
  /** Adds a condition to a group and opens its value. */
  add: (groupId: string, path: string[]) => void
  /** Removes a node and keeps the focus in the filters. */
  remove: (id: string, next?: HTMLElement | null) => void
  /** The condition whose value is open. */
  editing: Accessor<string | null>
  setEditing: Setter<string | null>
  /** Focuses what stays when a condition goes. */
  focusHome: () => void
  setHome: (element: HTMLElement) => void
}

const FiltersContext = createContext<FiltersContextValue>()

/** The fields, query and labels of the filters around a component. */
const useFilters = () => useContext(FiltersContext)

type FiltersProps = Omit<ComponentProps<"div">, "class"> & {
  class?: string
  fields: FilterField[]
  query: FilterQuery
  /** Receives every step. `pruneFilterQuery` drops the unfinished conditions. */
  onQueryChange: (query: FilterQuery) => void
  /** Defaults to `default`. */
  size?: "default" | "sm"
  /** Shows the query without letting it change. */
  readOnly?: boolean
  disabled?: boolean
  labels?: Partial<FiltersLabels>
  operatorLabels?: Partial<Record<FilterOperatorName, string>>
}

/** Holds the query. Without children it shows the conditions as chips. */
const Filters = (props: FiltersProps) => {
  const others = omit(
    props,
    "class",
    "children",
    "disabled",
    "fields",
    "labels",
    "onQueryChange",
    "operatorLabels",
    "query",
    "readOnly",
    "size"
  )
  const [editing, setEditing] = createSignal<string | null>(null)
  const labels = createMemo(() => ({ ...defaultLabels, ...props.labels }))
  // A builder in a popover comes and goes, so the last one still there counts.
  const homes = new Set<HTMLElement>()
  const isLocked = () => !!(props.disabled || props.readOnly)
  const operators = (field: FilterField) =>
    getFilterOperators(field, props.operatorLabels)
  const update: FiltersContextValue["update"] = (id, change) => {
    if (!isLocked())
      props.onQueryChange(updateFilterNode(props.query, id, change))
  }
  const context: FiltersContextValue = {
    get fields() {
      return props.fields
    },
    get query() {
      return props.query
    },
    get labels() {
      return labels()
    },
    get disabled() {
      return !!props.disabled
    },
    get readOnly() {
      return !!props.readOnly
    },
    get size() {
      return props.size ?? "default"
    },
    get iconSize() {
      return props.size === "sm" ? "icon-sm" : "icon"
    },
    get lock() {
      return { disabled: isLocked(), focusableWhenDisabled: !props.disabled }
    },
    operators,
    update,
    add(groupId, path) {
      const field = getFilterFields(props.fields, path)?.at(-1)
      if (!field) return
      const rule = createFilterRule({ path, operator: firstOperator(field) })
      update(groupId, (group) =>
        group.type === "group"
          ? { ...group, rules: [...group.rules, rule] }
          : group
      )
      setEditing(rule.id)
    },
    remove(id, next) {
      if (isLocked()) return
      update(id, () => null)
      if (next) next.focus()
      else context.focusHome()
    },
    editing,
    setEditing,
    focusHome: () => [...homes].findLast((home) => home.isConnected)?.focus(),
    setHome: (element) => homes.add(element)
  }
  const firstOperator = (field: FilterField) =>
    field.defaultOperator ?? operators(field)[0]?.value ?? "is"
  return (
    <FiltersContext value={context}>
      <div
        data-slot="filters"
        {...others}
        class={cn(
          "flex min-w-0 flex-wrap items-center",
          props.size === "sm" ? "gap-1.5" : "gap-2",
          props.class
        )}
      >
        {props.children ?? (
          <>
            <FilterChips />
            <FilterAdd />
            <FilterClear />
          </>
        )}
      </div>
    </FiltersContext>
  )
}

// MARK: Buttons

type TriggerProps = Omit<ComponentProps<typeof Button>, "children"> & {
  children?: JSX.Element
}

const segmentClass = "cn-filter-segment font-medium tracking-normal normal-case"

/** A part of a chip. */
const SegmentButton = (
  props: ComponentProps<"button"> & { class?: string }
) => (
  <ButtonGroupText
    as="button"
    type="button"
    {...props}
    class={cn(
      segmentClass,
      "min-w-0 shrink-0 cursor-default outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
      props.class
    )}
  />
)

/** A cell in a row of the builder. It gives up its icons before its text. */
const CellButton = (props: TriggerProps) => {
  const filters = useFilters()
  const others = omit(props, "children", "class")
  return (
    <Button
      variant="outline"
      size={filters.size}
      {...others}
      class={cn(
        "cn-filter-cell w-full min-w-0 justify-between gap-1.5 font-normal tracking-normal normal-case aria-invalid:border-destructive! @max-[7rem]/cell:gap-0 @max-[5rem]/cell:[&_span>svg]:hidden",
        filters.readOnly && "data-disabled:opacity-100",
        props.class
      )}
    >
      <span class="flex min-w-0 items-center gap-1.5">{props.children}</span>
      <Icon name="open" class="text-muted-foreground @max-[7rem]/cell:hidden" />
    </Button>
  )
}

/** Opens a menu or popover from a chip, or with `cell` from the builder. */
const Control = (props: {
  trigger: typeof PopoverTrigger | typeof DropdownMenuTrigger
  cell?: boolean | undefined
  label: string
  /** What is wrong with the value it shows. */
  message?: string | undefined
  class?: string | undefined
  children: JSX.Element
}) => {
  const filters = useFilters()
  const invalid = {
    get "aria-invalid"() {
      return props.message ? "true" : undefined
    },
    get "aria-description"() {
      return props.message
    }
  }
  return (
    <Show
      when={props.cell}
      fallback={
        <ToolbarPrimitive.ToolbarButton
          {...filters.lock}
          {...invalid}
          aria-label={props.label}
          render={(part) => (
            <props.trigger
              {...part}
              render={(inner: ComponentProps<"button">) => (
                <SegmentButton {...inner} class={cn(props.class)} />
              )}
            />
          )}
        >
          {props.children}
        </ToolbarPrimitive.ToolbarButton>
      }
    >
      <props.trigger
        {...filters.lock}
        {...invalid}
        aria-label={props.label}
        render={(part: TriggerProps) => (
          <CellButton {...part} class={cn(props.class)} />
        )}
      >
        {props.children}
      </props.trigger>
    </Show>
  )
}

// MARK: Menus

type FieldSection = {
  label: string
  fields: { path: string[]; field: FilterField }[]
}

// Nested fields show under the names of the fields around them, so one search
// finds a field at any depth.
function sectionsOf(
  fields: FilterField[],
  parents: FilterField[] = []
): FieldSection[] {
  const path = parents.map(({ id }) => id)
  const own = fields.filter((field) => !field.fields)
  return [
    ...(own.length
      ? [
          {
            label: parents.map(({ label }) => label).join(" / "),
            fields: own.map((field) => ({ path: [...path, field.id], field }))
          }
        ]
      : []),
    ...fields.flatMap((field) =>
      field.fields ? sectionsOf(field.fields, [...parents, field]) : []
    )
  ]
}

const FieldPicker = (props: {
  onPick: (path: string[]) => void
  trigger: (part: TriggerProps) => JSX.Element
}) => {
  const filters = useFilters()
  const [open, setOpen] = createSignal(false)
  const sections = createMemo(() => sectionsOf(filters.fields))
  let picked: string[] | undefined
  return (
    <Popover
      open={open()}
      onOpenChange={setOpen}
      // Waits until the focus is back, so the popover of the value can take it.
      onOpenChangeComplete={(isOpen) => {
        if (isOpen || !picked) return
        props.onPick(picked)
        picked = undefined
      }}
    >
      <PopoverTrigger {...filters.lock} render={props.trigger} />
      <PopoverContent
        align="start"
        class="w-60 p-0"
        aria-label={filters.labels.addFilter}
      >
        <Command class="cn-command-flush">
          <CommandInput
            aria-label={filters.labels.searchFields}
            placeholder={filters.labels.searchFields}
          />
          <CommandList>
            <CommandEmpty>{filters.labels.noResults}</CommandEmpty>
            <For each={sections()}>
              {(section) => (
                <CommandGroup>
                  <Show when={section.label}>
                    <CommandGroupLabel class="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                      {section.label}
                    </CommandGroupLabel>
                  </Show>
                  <For each={section.fields}>
                    {({ path, field }) => (
                      <CommandItem
                        value={path.join("/")}
                        keywords={[
                          field.label,
                          section.label,
                          ...(field.keywords ?? [])
                        ]}
                        onSelect={() => {
                          picked = path
                          setOpen(false)
                        }}
                      >
                        {field.icon?.()}
                        <span class="truncate">{field.label}</span>
                      </CommandItem>
                    )}
                  </For>
                </CommandGroup>
              )}
            </For>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

const NodeMenu = (props: {
  node: FilterNode
  label: string
  /** The operator that turns the condition around. */
  opposite?: string | undefined
  cell?: boolean
}) => {
  const filters = useFilters()
  const isGroup = () => props.node.type === "group"
  const update = (change: FilterChange) => filters.update(props.node.id, change)
  const Menu = () => (
    <DropdownMenu
      // Wrapping or ungrouping renders a row anew, and its button is gone.
      onOpenChangeComplete={(open) =>
        !open && document.activeElement === document.body && filters.focusHome()
      }
    >
      <Show
        when={props.cell}
        fallback={
          <Control
            trigger={DropdownMenuTrigger}
            label={filters.labels.menu(props.label)}
            class="px-2"
          >
            <Icon name="menu" />
          </Control>
        }
      >
        <DropdownMenuTrigger
          {...filters.lock}
          aria-label={filters.labels.menu(props.label)}
          render={(part) => (
            <Button {...part} variant="ghost" size={filters.iconSize} />
          )}
        >
          <Icon name="menu" />
        </DropdownMenuTrigger>
      </Show>
      <DropdownMenuContent align="end" class="w-max min-w-32">
        <DropdownMenuItem
          onSelect={() => update((node) => [node, cloneFilterNode(node)])}
        >
          <Icon name="duplicate" />
          {filters.labels.duplicate}
        </DropdownMenuItem>
        <Show when={props.opposite}>
          {(operator) => (
            <DropdownMenuItem
              onSelect={() =>
                update((node) => ({
                  ...(node as FilterRule),
                  operator: operator()
                }))
              }
            >
              <Icon name="negate" />
              {filters.labels.negate}
            </DropdownMenuItem>
          )}
        </Show>
        <Show when={props.cell && !isGroup()}>
          <DropdownMenuItem
            onSelect={() => update((node) => createFilterGroup([node]))}
          >
            <Icon name="wrap" />
            {filters.labels.wrapInGroup}
          </DropdownMenuItem>
        </Show>
        <Show when={isGroup()}>
          <DropdownMenuItem
            onSelect={() => update((node) => (node as FilterGroup).rules)}
          >
            <Icon name="ungroup" />
            {filters.labels.ungroup}
          </DropdownMenuItem>
        </Show>
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => filters.remove(props.node.id)}
        >
          <Icon name="trash" />
          {isGroup() ? filters.labels.removeGroup : filters.labels.remove}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
  return (
    <Show when={!filters.readOnly}>
      <Menu />
    </Show>
  )
}

// MARK: Values

const useBooleanOptions = () => {
  const filters = useFilters()
  return (): FilterOption[] => [
    { value: "true", label: filters.labels.yes },
    { value: "false", label: filters.labels.no }
  ]
}

const OptionsEditor = (props: FilterEditorProps) => {
  const filters = useFilters()
  const booleans = useBooleanOptions()
  const isBoolean = () => props.field.type === "boolean"
  const options = () => (isBoolean() ? booleans() : (props.field.options ?? []))
  const isSearchable = () => props.field.searchable ?? options().length >= 8
  const values = () =>
    (Array.isArray(props.value) ? props.value : [props.value]).map(String)
  // The chosen options lead a long list, and stay there while it is open.
  const chosen = untrack(values)
  const isFirst = (option: FilterOption) =>
    isSearchable() && chosen.includes(option.value)
  const groups = () =>
    [
      options().filter(isFirst),
      options().filter((option) => !isFirst(option))
    ].filter((group) => group.length)
  const choose = (value: string) => {
    if (props.operator.arity !== "many") {
      props.onValueChange(isBoolean() ? value === "true" : value)
      props.close()
      return
    }
    const selected = (props.value as string[] | undefined) ?? []
    props.onValueChange(
      selected.includes(value)
        ? selected.filter((other) => other !== value)
        : [...selected, value]
    )
  }
  return (
    <Command class="cn-command-flush w-48">
      <div class={isSearchable() ? "contents" : "sr-only"}>
        <CommandInput
          aria-label={filters.labels.searchOptions}
          placeholder={props.field.placeholder ?? filters.labels.searchOptions}
        />
      </div>
      <CommandList>
        <CommandEmpty>{filters.labels.noResults}</CommandEmpty>
        <For each={groups()}>
          {(group, index) => (
            <>
              <Show when={index()}>
                <CommandSeparator class="mx-0" />
              </Show>
              <CommandGroup>
                <For each={group}>
                  {(option) => (
                    <CommandItem
                      value={option.value}
                      keywords={[option.label]}
                      aria-checked={
                        values().includes(option.value) ? "true" : "false"
                      }
                      onSelect={() => choose(option.value)}
                    >
                      {option.icon?.()}
                      <span class="flex-1 truncate">{option.label}</span>
                      <Icon
                        name="check"
                        class={
                          values().includes(option.value) ? "" : "invisible"
                        }
                      />
                    </CommandItem>
                  )}
                </For>
              </CommandGroup>
            </>
          )}
        </For>
      </CommandList>
    </Command>
  )
}

const readInput = (field: FilterField, text: string) => {
  if (text === "") return undefined
  return field.type === "number" ? Number(text) : text
}

const InputEditor = (
  props: Omit<FilterEditorProps, "close"> & {
    message: string | undefined
    commit: () => void
    cancel: () => void
  }
) => {
  const filters = useFilters()
  const label = () => props.field.label
  // The value only arrives here once it is applied.
  let range = untrack(() =>
    Array.isArray(props.value)
      ? [props.value[0], props.value[1]]
      : [undefined, undefined]
  )
  const TextInput = (input: {
    label: string
    placeholder?: string
    initial: unknown
    onValueChange: (value: unknown) => void
  }) => (
    <Input
      type={props.field.type === "number" ? "number" : "text"}
      step="any"
      aria-label={input.label}
      aria-invalid={props.message ? "true" : undefined}
      placeholder={input.placeholder ?? props.field.placeholder ?? ""}
      defaultValue={untrack(() => String(input.initial ?? ""))}
      onInput={(event) =>
        input.onValueChange(readInput(props.field, event.currentTarget.value))
      }
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.isComposing) return
        event.preventDefault()
        props.commit()
      }}
    />
  )
  const changeRange = (index: number, value: unknown) => {
    range = range.with(index, value)
    props.onValueChange(range)
  }
  return (
    <div
      class={cn(
        "flex max-w-[calc(100vw-2rem)] flex-col gap-2 p-2",
        props.field.type === "number" && props.operator.arity !== "range"
          ? "w-56"
          : "w-72"
      )}
    >
      <Show
        when={props.operator.arity === "range"}
        fallback={
          <ButtonGroup class="cn-filter-editor">
            <TextInput
              label={filters.labels.value(label())}
              initial={props.value}
              onValueChange={props.onValueChange}
            />
            <Button
              variant="outline"
              size="icon"
              aria-label={filters.labels.apply}
              onClick={() => props.commit()}
            >
              <Icon name="check" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={filters.labels.discard}
              onClick={() => props.cancel()}
            >
              <Icon name="remove" />
            </Button>
          </ButtonGroup>
        }
      >
        <div class="flex items-center gap-1.5">
          <TextInput
            label={filters.labels.from(label())}
            placeholder={filters.labels.min}
            initial={range[0]}
            onValueChange={(value) => changeRange(0, value)}
          />
          <span class="text-xs text-muted-foreground">
            {filters.labels.rangeSeparator}
          </span>
          <TextInput
            label={filters.labels.to(label())}
            placeholder={filters.labels.max}
            initial={range[1]}
            onValueChange={(value) => changeRange(1, value)}
          />
        </div>
        <div class="flex items-center justify-end gap-1.5 pt-1">
          <Button
            variant="ghost"
            size={filters.size}
            onClick={() => props.cancel()}
          >
            {filters.labels.discard}
          </Button>
          <Button size={filters.size} onClick={() => props.commit()}>
            {filters.labels.apply}
          </Button>
        </div>
      </Show>
    </div>
  )
}

const DateEditor = (props: FilterEditorProps) => {
  const filters = useFilters()
  const isRange = () => props.operator.arity === "range"
  const choose = (value: unknown) => {
    props.onValueChange(value)
    props.close()
  }
  const today = todayDate()
  const presets = () => [
    { label: filters.labels.dateToday, range: [today, today] },
    { label: filters.labels.dateLast7Days, range: [addDays(today, -6), today] },
    {
      label: filters.labels.dateLast30Days,
      range: [addDays(today, -29), today]
    },
    {
      label: filters.labels.dateThisMonth,
      range: [startOfMonth(today), endOfMonth(today)]
    }
  ]
  const value = () => (props.value as string | [string, string]) ?? null
  return (
    <div class="flex max-sm:w-min max-sm:flex-col">
      <Show when={isRange()}>
        <div class="flex flex-col gap-1 p-2 max-sm:flex-row max-sm:flex-wrap sm:border-e">
          <For each={presets()}>
            {(preset) => (
              <Button
                variant="ghost"
                size="sm"
                class="justify-start font-normal"
                onClick={() => choose(preset.range)}
              >
                {preset.label}
              </Button>
            )}
          </For>
        </div>
      </Show>
      <Calendar
        mode={isRange() ? "range" : "single"}
        value={value()}
        aria-label={filters.labels.value(props.field.label)}
        onValueChange={choose}
      />
    </div>
  )
}

const useValue = (props: {
  field: FilterField
  operator: FilterOperator
  rule: FilterRule
}) => {
  const filters = useFilters()
  const booleans = useBooleanOptions()
  const values = () =>
    (Array.isArray(props.rule.value)
      ? props.rule.value
      : [props.rule.value]
    ).filter((one) => one !== undefined && one !== null && one !== "")
  const options = createMemo(() => {
    const all =
      props.field.type === "boolean" ? booleans() : props.field.options
    return values().flatMap(
      (one) => all?.find((option) => option.value === String(one)) ?? []
    )
  })
  // One language on the server and in the browser. `format` picks another.
  const format = (value: unknown) =>
    props.field.format?.(value) ??
    (props.field.type === "date" && isISODate(value)
      ? formatDate(value, "en-US", { dateStyle: "medium" })
      : (options().find((option) => option.value === String(value))?.label ??
        String(value)))
  const text = () => {
    const texts = values().map(format)
    if (props.operator.arity === "range")
      return texts.length === 2
        ? filters.labels.range(texts[0]!, texts[1]!)
        : ""
    return texts.length > 2
      ? filters.labels.selectedCount(texts.length)
      : texts.join(", ")
  }
  return { options, text }
}

const ValuePopover = (props: {
  rule: FilterRule
  field: FilterField
  operator: FilterOperator
  message: string | undefined
  cell?: boolean | undefined
}) => {
  const filters = useFilters()
  const { options, text } = useValue(props)
  const icons = () => options().filter((option) => option.icon)
  // A popover that is open from the start would not take the focus.
  const [settled, setSettled] = createSignal(false)
  onSettled(() => {
    setSettled(true)
  })
  // A chip that never got a value was a change of mind, one that lost it waits
  // for the next.
  let isNew = untrack(() => props.rule.value === undefined)
  const write = (value: unknown) => {
    filters.update(props.rule.id, (node) => ({
      ...(node as FilterRule),
      value
    }))
    if (value !== undefined) isNew = false
  }
  const close = () => {
    const own = props.rule.id
    filters.setEditing((id) => (id === own ? null : id))
  }
  // What the inputs hold until it is applied.
  let draft: { value: unknown } | undefined
  /** Writes what was typed and returns the condition with it. */
  const apply = () => {
    if (!draft) return props.rule
    // A range without either end has no value.
    const isErased = [draft.value].flat().every((one) => one === undefined)
    const value = isErased ? undefined : sortFilterRange(draft.value)
    draft = undefined
    write(value)
    return { ...props.rule, value }
  }
  // An invalid value stays open, next to what is wrong with it.
  const commit = () => {
    if (!getFilterMessage(apply(), props.field, props.operator.arity)) close()
  }
  const cancel = () => {
    draft = undefined
    close()
  }
  const discard = () => {
    if (
      props.cell ||
      !isNew ||
      isFilterRuleComplete(props.rule, props.operator.arity)
    )
      return
    // A click outside may have moved the focus on, where it stays.
    const active = document.activeElement as HTMLElement | null
    const chip = active?.closest<HTMLElement>('[data-slot="filter-chip"]')
    const isElsewhere =
      active !== document.body && chip?.dataset.node !== props.rule.id
    filters.remove(props.rule.id, isElsewhere ? active : null)
  }
  const editor: FilterEditorProps = {
    get field() {
      return props.field
    },
    get operator() {
      return props.operator
    },
    get value() {
      return props.rule.value
    },
    onValueChange: write,
    close
  }
  const hasOptions = () =>
    ["select", "multiselect", "boolean"].includes(props.field.type ?? "text")
  return (
    <Popover
      open={settled() && filters.editing() === props.rule.id}
      onOpenChange={(open, details) => {
        if (open) filters.setEditing(props.rule.id)
        else if (details.reason === "escape-key") cancel()
        else {
          apply()
          close()
        }
      }}
      onOpenChangeComplete={(open) => !open && discard()}
    >
      <Control
        trigger={PopoverTrigger}
        cell={props.cell}
        label={`${filters.labels.value(props.field.label)}: ${text() || filters.labels.chooseValue}`}
        message={props.message}
        class={cn(
          !props.cell && "max-w-52 min-w-14 shrink-[9]",
          !text() && "text-muted-foreground",
          !props.cell && props.message && "min-w-20 text-destructive"
        )}
      >
        <Show when={!props.cell && props.message}>
          <Icon name="invalid" />
        </Show>
        <Switch
          fallback={
            <span class="truncate">{text() || filters.labels.chooseValue}</span>
          }
        >
          <Match when={text() ? props.field.renderValue : undefined}>
            {(render) => (
              <>
                {render()({
                  field: props.field,
                  operator: props.operator,
                  value: props.rule.value,
                  options: options()
                })}
              </>
            )}
          </Match>
          <Match when={icons().length > 1}>
            <span class="flex items-center -space-x-1 rtl:space-x-reverse">
              <For each={icons().slice(0, 3)}>
                {(option) => option.icon?.()}
              </For>
            </span>
            <span class="text-xs text-muted-foreground tabular-nums">
              {options().length}
            </span>
          </Match>
          <Match when={options().length === 1 && icons()[0]}>
            {(option) => (
              <>
                {option().icon?.()}
                <span class="truncate">{option().label}</span>
              </>
            )}
          </Match>
        </Switch>
      </Control>
      <PopoverContent
        align="start"
        class={cn("w-auto p-0", props.field.editor && "w-60")}
        aria-label={filters.labels.value(props.field.label)}
        initialFocus={
          props.field.type === "date" && !props.field.editor
            ? '[data-slot="calendar-day"][tabindex="0"]'
            : "auto"
        }
      >
        <Switch
          fallback={
            <InputEditor
              field={props.field}
              operator={props.operator}
              value={props.rule.value}
              message={props.message}
              onValueChange={(value) => (draft = { value })}
              commit={commit}
              cancel={cancel}
            />
          }
        >
          <Match when={props.field.editor}>
            {props.field.editor?.(editor)}
          </Match>
          <Match when={hasOptions()}>
            <OptionsEditor {...editor} />
          </Match>
          <Match when={props.field.type === "date"}>
            <DateEditor {...editor} />
          </Match>
        </Switch>
        {/* Takes the width of the editor instead of widening it. */}
        <Show when={props.message}>
          <p
            role="alert"
            class="-mt-2 w-0 min-w-full px-2.5 pb-2.5 text-sm text-destructive"
          >
            {props.message}
          </p>
        </Show>
      </PopoverContent>
    </Popover>
  )
}

// MARK: Conditions

type RuleView = {
  field: FilterField
  /** The labels of the field and the fields around it. */
  path: string[]
  label: string
  operators: FilterOperator[]
  operator: FilterOperator
  /** What is wrong with the value. */
  message: string | undefined
}

// Looks up what a rule points at. A stored rule can outlive its field.
const useRule = (rule: () => FilterRule) => {
  const filters = useFilters()
  return createMemo((): RuleView | undefined => {
    const chain = getFilterFields(filters.fields, rule().path)
    const field = chain?.at(-1)
    if (!chain || !field) return undefined
    const operators = filters.operators(field)
    const path = chain.map(({ label }) => label)
    const operator = operators.find(
      ({ value }) => value === rule().operator
    ) ?? { value: rule().operator, label: rule().operator }
    return {
      field,
      path,
      label: path.join(" / "),
      operators,
      operator,
      message: getFilterMessage(rule(), field, operator.arity)
    }
  })
}

const FieldName = (props: { view: RuleView }) => (
  <>
    {props.view.field.icon?.()}
    <span class="flex min-w-0 items-center">
      <For each={props.view.path}>
        {(label, index) => (
          <>
            <Show when={index()}>
              <Icon
                name="next"
                class="mx-0.75 size-3 text-muted-foreground rtl:rotate-180"
              />
            </Show>
            <span class="truncate">{label}</span>
          </>
        )}
      </For>
    </span>
  </>
)

const OperatorMenu = (props: {
  rule: FilterRule
  view: RuleView
  cell?: boolean
}) => {
  const filters = useFilters()
  const setOperator = (value: string) => {
    const operator = props.view.operators.find((one) => one.value === value)!
    const next = {
      ...props.rule,
      operator: value,
      value: coerceFilterValue(props.rule.value, operator.arity ?? "one")
    }
    filters.update(props.rule.id, () => next)
    if (!isFilterRuleComplete(next, operator.arity)) filters.setEditing(next.id)
  }
  return (
    <DropdownMenu>
      <Control
        trigger={DropdownMenuTrigger}
        cell={props.cell}
        label={`${filters.labels.operator(props.view.label)}: ${props.view.operator.label}`}
        class={cn(
          !props.cell && "min-w-14 shrink",
          (props.cell ||
            isFilterRuleComplete(props.rule, props.view.operator.arity)) &&
            "text-muted-foreground"
        )}
      >
        <span class="truncate">{props.view.operator.label}</span>
      </Control>
      <DropdownMenuContent align="start" class="w-auto min-w-36">
        <DropdownMenuRadioGroup
          value={props.rule.operator}
          onValueChange={(value) => value && setOperator(value)}
        >
          <For each={props.view.operators}>
            {(operator) => (
              <DropdownMenuRadioItem value={operator.value} closeOnSelect>
                {operator.label}
              </DropdownMenuRadioItem>
            )}
          </For>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Removes a condition whose field is gone, from its chip or with `cell` from its row. */
const RemoveButton = (props: { rule: FilterRule; cell?: boolean }) => {
  const filters = useFilters()
  const attributes = {
    get "aria-label"() {
      return `${filters.labels.remove} ${props.rule.path.join(" / ")}`
    },
    onClick: () => filters.remove(props.rule.id)
  }
  return (
    <Show when={!filters.readOnly}>
      <Show
        when={props.cell}
        fallback={
          <SegmentButton
            {...attributes}
            disabled={filters.disabled}
            class="px-2"
          >
            <Icon name="remove" />
          </SegmentButton>
        }
      >
        <Button
          {...attributes}
          {...filters.lock}
          variant="ghost"
          size={filters.iconSize}
          class="text-muted-foreground"
        >
          <Icon name="remove" />
        </Button>
      </Show>
    </Show>
  )
}

/** Holds the segments. Delete removes the chip and moves on to the next one. */
const Chip = (props: {
  node: FilterNode
  label: string
  children: JSX.Element
}) => {
  const filters = useFilters()
  return (
    <ButtonGroup
      data-slot="filter-chip"
      data-node={props.node.id}
      data-size={filters.size}
      class="cn-filter-chip max-w-full"
      aria-label={props.label}
      onKeyDown={(event) => {
        if (event.key !== "Delete" && event.key !== "Backspace") return
        // Keys from the popovers inside pass by here too.
        if ((event.target as Element).parentElement !== event.currentTarget)
          return
        event.preventDefault()
        filters.remove(
          props.node.id,
          event.currentTarget.nextElementSibling?.querySelector("button")
        )
      }}
    >
      {props.children}
    </ButtonGroup>
  )
}

const RuleChip = (props: { rule: FilterRule }) => {
  const filters = useFilters()
  const view = useRule(() => props.rule)
  const opposite = () => {
    const operator = getOppositeOperator(props.rule.operator)
    return view()?.operators.find(({ value }) => value === operator)?.value
  }
  return (
    <Show
      when={view()}
      fallback={
        <Chip node={props.rule} label={props.rule.path.join(" / ")}>
          <ButtonGroupText class={cn(segmentClass, "text-muted-foreground")}>
            {props.rule.path.join(" / ")}
          </ButtonGroupText>
          <RemoveButton rule={props.rule} />
        </Chip>
      }
    >
      {(view) => (
        <Chip node={props.rule} label={view().label}>
          <ButtonGroupText
            class={cn(
              segmentClass,
              "max-w-40 min-w-16 gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0",
              filters.disabled && "opacity-50"
            )}
          >
            <FieldName view={view()} />
          </ButtonGroupText>
          <OperatorMenu rule={props.rule} view={view()} />
          <Show when={view().operator.arity !== "none"}>
            <ValuePopover
              rule={props.rule}
              field={view().field}
              operator={view().operator}
              message={view().message}
            />
          </Show>
          <NodeMenu
            node={props.rule}
            label={view().label}
            opposite={opposite()}
          />
        </Chip>
      )}
    </Show>
  )
}

const GroupChip = (props: { group: FilterGroup }) => {
  const filters = useFilters()
  const count = () =>
    filters.labels.groupCount(getFilterRules(props.group).length)
  return (
    <Chip node={props.group} label={count()}>
      <Popover>
        <Control trigger={PopoverTrigger} label={count()}>
          <Icon name="group" />
          {count()}
        </Control>
        <PopoverContent align="start" class={builderClass} aria-label={count()}>
          <GroupEditor group={props.group} />
        </PopoverContent>
      </Popover>
      <NodeMenu node={props.group} label={count()} />
    </Chip>
  )
}

/**
 * One chip for each condition, and one for each group of them. Arrow keys move
 * between their parts, and Delete removes one.
 */
const FilterChips = () => {
  const filters = useFilters()
  return (
    <Show when={filters.query.rules.length}>
      <ToolbarPrimitive.Toolbar
        aria-label={filters.labels.filters}
        class="contents"
      >
        <For each={filters.query.rules} keyed={(node) => node.id}>
          {(node) => (
            <Show
              when={node().type === "rule"}
              fallback={<GroupChip group={node() as FilterGroup} />}
            >
              <RuleChip rule={node() as FilterRule} />
            </Show>
          )}
        </For>
      </ToolbarPrimitive.Toolbar>
    </Show>
  )
}

/** Opens the fields and adds a condition to the query. */
const FilterAdd = (props: { class?: string; children?: JSX.Element }) => {
  const filters = useFilters()
  const isIcon = () => !!filters.query.rules.length && !("children" in props)
  return (
    <Show when={!filters.readOnly}>
      <FieldPicker
        onPick={(path) => filters.add(filters.query.id, path)}
        trigger={(part) => (
          <Button
            {...part}
            ref={[part.ref as (el: HTMLElement) => void, filters.setHome]}
            variant="outline"
            size={isIcon() ? filters.iconSize : filters.size}
            aria-label={isIcon() ? filters.labels.addFilter : undefined}
            class={cn(
              "transition-[color,background-color,border-color,box-shadow]",
              props.class
            )}
          >
            {props.children ?? (
              <>
                <Icon name="addFilter" />
                <Show when={!isIcon()}>{filters.labels.addFilter}</Show>
              </>
            )}
          </Button>
        )}
      />
    </Show>
  )
}

/** Removes every condition. Shows once there is one. */
const FilterClear = (props: { class?: string }) => {
  const filters = useFilters()
  return (
    <Show when={!filters.readOnly && filters.query.rules.length}>
      <Button
        {...filters.lock}
        variant="outline"
        size={filters.size}
        class={cn("ms-auto", props.class)}
        onClick={() => filters.remove(filters.query.id)}
      >
        {filters.labels.clear}
      </Button>
    </Show>
  )
}

// MARK: Builder

const builderClass =
  "max-h-(--available-height) w-[42rem] max-w-[95vw] overflow-y-auto p-3"
const cellClass = "@container/cell flex min-w-0"

const BuilderContext = createContext<{ readonly reorderable: boolean }>({
  reorderable: false
})

/** Edits one text or number right in the row. */
const CellInput = (props: {
  rule: FilterRule
  field: FilterField
  message: string | undefined
}) => {
  const filters = useFilters()
  const [draft, setDraft] = createSignal<string | null>(null)
  let input!: HTMLInputElement
  createEffect(
    () => filters.editing() === props.rule.id,
    (isEditing) => {
      if (isEditing) input.focus()
    }
  )
  const commit = () => {
    const text = draft()
    if (text === null) return
    const value = readInput(props.field, text)
    filters.update(props.rule.id, (node) => ({
      ...(node as FilterRule),
      value
    }))
    setDraft(null)
  }
  return (
    <Input
      ref={(element) => (input = element)}
      type={props.field.type === "number" ? "number" : "text"}
      step="any"
      class="cn-filter-cell h-full aria-invalid:border-destructive!"
      aria-invalid={props.message ? "true" : undefined}
      aria-description={props.message}
      disabled={filters.disabled}
      readonly={filters.lock.disabled}
      aria-label={filters.labels.value(props.field.label)}
      placeholder={props.field.placeholder ?? filters.labels.chooseValue}
      value={draft() ?? String(props.rule.value ?? "")}
      onValueChange={(text) => setDraft(text)}
      onBlur={() => {
        commit()
        const own = props.rule.id
        filters.setEditing((id) => (id === own ? null : id))
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.isComposing) {
          event.preventDefault()
          commit()
        }
        if (event.key !== "Escape" || draft() === null) return
        // The first Escape is for the input, the next one for a popover.
        event.stopPropagation()
        setDraft(null)
      }}
    />
  )
}

const RuleRow = (props: { rule: FilterRule }) => {
  const filters = useFilters()
  const view = useRule(() => props.rule)
  const setField = (path: string[]) => {
    const field = getFilterFields(filters.fields, path)!.at(-1)!
    const rule = createFilterRule({
      id: props.rule.id,
      path,
      operator: field.defaultOperator ?? filters.operators(field)[0]!.value
    })
    filters.update(rule.id, () => rule)
    filters.setEditing(rule.id)
  }
  const isInline = (view: RuleView) =>
    ["text", "number"].includes(view.field.type ?? "text") &&
    (view.operator.arity ?? "one") === "one" &&
    !view.field.editor
  return (
    <Show
      when={view()}
      fallback={
        <>
          <span class="min-w-0 flex-1 truncate text-sm text-muted-foreground">
            {props.rule.path.join(" / ")}
          </span>
          <RemoveButton cell rule={props.rule} />
        </>
      }
    >
      {(view) => (
        <>
          {/* In a narrow row the operator and value take a line below, and in a very narrow one the field too. */}
          <div class="flex min-w-0 flex-1 items-center gap-1.5 @max-[30rem]/track:contents">
            <div
              class={cn(
                cellClass,
                "basis-34 @max-[30rem]/track:grow @max-[30rem]/track:basis-16 @max-[16rem]/track:order-1 @max-[16rem]/track:basis-full"
              )}
            >
              <FieldPicker
                onPick={setField}
                trigger={(part) => (
                  <CellButton
                    {...part}
                    aria-label={filters.labels.field(view().label)}
                  >
                    <FieldName view={view()} />
                  </CellButton>
                )}
              />
            </div>
            <div class="contents gap-1.5 @max-[30rem]/track:order-1 @max-[30rem]/track:flex @max-[30rem]/track:basis-full">
              <div class={cn(cellClass, "basis-29 @max-[30rem]/track:flex-1")}>
                <OperatorMenu cell rule={props.rule} view={view()} />
              </div>
              <Show when={view().operator.arity !== "none"}>
                <div class={cn(cellClass, "min-w-22 flex-1 self-stretch")}>
                  <Show
                    when={isInline(view())}
                    fallback={
                      <ValuePopover
                        cell
                        rule={props.rule}
                        field={view().field}
                        operator={view().operator}
                        message={view().message}
                      />
                    }
                  >
                    <CellInput
                      rule={props.rule}
                      field={view().field}
                      message={view().message}
                    />
                  </Show>
                </div>
              </Show>
            </div>
          </div>
          <RowActions node={props.rule} label={view().label} />
          <Show when={view().message}>
            <p
              role="alert"
              class="basis-full ps-19 text-sm text-destructive @max-[30rem]/track:order-2 @max-[30rem]/track:ps-0"
            >
              {view().message}
            </p>
          </Show>
        </>
      )}
    </Show>
  )
}

const RowActions = (props: { node: FilterNode; label: string }) => {
  const filters = useFilters()
  const builder = useContext(BuilderContext)
  return (
    <Show when={!filters.readOnly}>
      <div class="ms-auto flex shrink-0 items-center gap-0.5 text-muted-foreground">
        <Show when={builder.reorderable}>
          <SortableHandle
            disabled={filters.disabled}
            aria-label={filters.labels.reorder(props.label)}
            class={buttonVariants({ variant: "ghost", size: filters.iconSize })}
          />
        </Show>
        <NodeMenu cell node={props.node} label={props.label} />
      </div>
    </Show>
  )
}

const Connector = (props: {
  group: FilterGroup
  index: number
  class?: string
}) => {
  const filters = useFilters()
  const word = () => filters.labels[props.group.combinator]
  const toggle = () =>
    filters.update(props.group.id, (node) => {
      const group = node as FilterGroup
      return {
        ...group,
        combinator: group.combinator === "and" ? "or" : "and"
      }
    })
  return (
    <div class={cn("me-1.5 w-16 shrink-0", props.class)}>
      <Show
        when={props.index === 1 && !filters.readOnly}
        fallback={
          <span class="block w-16 truncate px-1 text-center text-sm text-muted-foreground">
            {props.index ? word() : filters.labels.where}
          </span>
        }
      >
        <Button
          {...filters.lock}
          variant="outline"
          size={filters.size}
          class="group/combinator relative w-16 px-1.5 font-normal tracking-normal normal-case"
          aria-label={`${filters.labels.combinator}: ${word()}`}
          onClick={toggle}
        >
          {word()}
          <Icon
            name="swap"
            class="absolute end-1 size-3 opacity-0 transition-opacity group-hover/combinator:opacity-60 group-focus-visible/combinator:opacity-60"
          />
        </Button>
      </Show>
    </div>
  )
}

const BuilderRow = (props: {
  group: FilterGroup
  id: string
  index: number
}) => {
  const filters = useFilters()
  const node = () => props.group.rules.find(({ id }) => id === props.id)
  const rule = () => {
    const own = node()
    return own?.type === "rule" ? own : undefined
  }
  const group = () => {
    const own = node()
    return own?.type === "group" ? own : undefined
  }
  return (
    <SortableItem
      value={props.id}
      class="cn-filter-group flex flex-wrap items-center gap-1.5 data-drag-preview:bg-popover! data-moving:bg-popover"
    >
      <Connector
        group={props.group}
        index={props.index}
        class={group() ? "@max-[30rem]/track:w-full" : ""}
      />
      <Show when={rule()}>{(rule) => <RuleRow rule={rule()} />}</Show>
      <Show when={group()}>
        {(group) => (
          <div class="cn-filter-group min-w-0 flex-1 bg-muted/40 p-2 inset-ring inset-ring-border">
            <GroupEditor group={group()}>
              <RowActions
                node={group()}
                label={filters.labels.groupCount(
                  getFilterRules(group()).length
                )}
              />
            </GroupEditor>
          </div>
        )}
      </Show>
    </SortableItem>
  )
}

const GroupEditor = (props: {
  group: FilterGroup
  /** What stands at the end below the rows. */
  children?: JSX.Element
}) => {
  const filters = useFilters()
  const setRules = (change: (rules: FilterNode[]) => FilterNode[]) =>
    filters.update(props.group.id, (node) => ({
      ...(node as FilterGroup),
      rules: change((node as FilterGroup).rules)
    }))
  const getLabel = (id: string) => {
    const node = props.group.rules.find((one) => one.id === id)
    return node?.type === "rule"
      ? (getFilterFields(filters.fields, node.path)?.at(-1)?.label ?? id)
      : filters.labels.groupCount(getFilterRules(node ?? props.group).length)
  }
  return (
    <div data-slot="filter-group" role="group" class="flex flex-col gap-4">
      <Show when={props.group.rules.length}>
        <Sortable
          class="@container/track gap-3"
          value={props.group.rules.map(({ id }) => id)}
          getLabel={getLabel}
          onValueChange={(ids) =>
            setRules((rules) =>
              ids.flatMap((id) => rules.find((rule) => rule.id === id) ?? [])
            )
          }
        >
          {(id, index) => (
            <BuilderRow group={props.group} id={id} index={index()} />
          )}
        </Sortable>
      </Show>
      <Show when={!filters.readOnly}>
        <div class="flex items-center gap-2">
          <div class="flex min-w-0 flex-wrap items-center gap-2">
            <FieldPicker
              onPick={(path) => filters.add(props.group.id, path)}
              trigger={(part) => (
                <Button
                  {...part}
                  variant="outline"
                  size={filters.size}
                  class="font-normal"
                >
                  <Icon name="add" />
                  {filters.labels.addFilter}
                </Button>
              )}
            />
            <Button
              {...filters.lock}
              variant="outline"
              size={filters.size}
              class="font-normal"
              onClick={() =>
                setRules((rules) => [...rules, createFilterGroup()])
              }
            >
              <Icon name="addGroup" />
              {filters.labels.addGroup}
            </Button>
          </div>
          {props.children}
        </div>
      </Show>
    </div>
  )
}

type FilterBuilderProps = {
  class?: string
  /** Adds a grip to each row, to sort the rows of a group. */
  reorderable?: boolean
}

/** Edits the whole query as rows, with groups inside groups. */
const FilterBuilder = (props: FilterBuilderProps) => {
  const filters = useFilters()
  return (
    <BuilderContext
      value={{
        get reorderable() {
          return !!props.reorderable
        }
      }}
    >
      <div
        ref={filters.setHome}
        tabindex="-1"
        data-slot="filter-builder"
        class={cn("w-full min-w-0 outline-none", props.class)}
      >
        <Show when={!filters.query.rules.length}>
          <div class="flex flex-col items-center justify-center gap-1 py-8 text-center">
            <span class="mb-1 flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Icon name="filter" class="size-4" />
            </span>
            <p class="text-sm font-medium">{filters.labels.builderEmpty}</p>
            <p class="text-xs text-muted-foreground">
              {filters.labels.builderEmptyHint}
            </p>
          </div>
        </Show>
        <GroupEditor group={filters.query}>
          <Show when={filters.query.rules.length}>
            <Button
              {...filters.lock}
              variant="ghost"
              size={filters.size}
              class="ms-auto font-normal text-muted-foreground"
              onClick={() => filters.remove(filters.query.id)}
            >
              {filters.labels.clearAll}
            </Button>
          </Show>
        </GroupEditor>
      </div>
    </BuilderContext>
  )
}

/** Opens the builder from a button that counts the conditions. */
const FilterBuilderPopover = (
  props: FilterBuilderProps & {
    align?: "start" | "center" | "end"
    /** What the button shows. */
    children?: JSX.Element
  }
) => {
  const filters = useFilters()
  const count = () => getFilterRules(filters.query).length
  return (
    <Popover>
      <PopoverTrigger
        disabled={filters.disabled}
        aria-label={
          count()
            ? `${filters.labels.advanced}, ${filters.labels.groupCount(count())}`
            : filters.labels.advanced
        }
        render={(part) => (
          <Button {...part} variant="outline" size={filters.size} />
        )}
      >
        {props.children ?? (
          <>
            <Icon name="filter" />
            {filters.labels.advanced}
            <Show when={count()}>
              <Badge
                variant="secondary"
                class="px-1.5 text-xs font-normal text-muted-foreground tabular-nums"
              >
                {count()}
              </Badge>
            </Show>
          </>
        )}
      </PopoverTrigger>
      <PopoverContent
        align={props.align ?? "start"}
        class={cn(builderClass, props.class)}
        aria-label={filters.labels.advanced}
      >
        <FilterBuilder reorderable={!!props.reorderable} />
      </PopoverContent>
    </Popover>
  )
}

export {
  FilterAdd,
  FilterBuilder,
  FilterBuilderPopover,
  FilterChips,
  FilterClear,
  Filters,
  useFilters,
  type FiltersLabels,
  type FiltersProps
}
