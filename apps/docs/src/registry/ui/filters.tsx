// The behavior follows ReUI's Filters (https://reui.io), MIT License, Copyright (c) 2025 Keenthemes Inc.
// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import {
  createContext,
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
  getFilterOperators,
  getFilterRules,
  isFilterRuleComplete,
  updateFilterNode,
  type FilterCombinator,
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
import { Button } from "~/registry/ui/button"
import { ButtonGroup, ButtonGroupText } from "~/registry/ui/button-group"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList
} from "~/registry/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from "~/registry/ui/dropdown-menu"
import { Input } from "~/registry/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "~/registry/ui/popover"

const defaultLabels = {
  addFilter: "Add Filter",
  addGroup: "Add Group",
  clear: "Clear",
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
  from: (field: string) => `${field} from`,
  to: (field: string) => `${field} to`,
  selectedCount: (count: number) => `${count} selected`,
  groupCount: (count: number) =>
    count === 1 ? "1 condition" : `${count} conditions`,
  operator: (field: string) => `Condition for ${field}`,
  value: (field: string) => `Value for ${field}`,
  combinator: "How to combine the conditions",
  duplicate: (field: string) => `Duplicate ${field} filter`,
  remove: (field: string) => `Remove ${field} filter`,
  removeGroup: "Remove group"
}

type FiltersLabels = typeof defaultLabels

const icons = {
  add: ["M5 12h14", "M12 5v14"],
  filter: ["M2 5h20", "M6 12h12", "M9 19h6"],
  remove: ["M18 6 6 18", "m6 6 12 12"],
  duplicate: [
    "M8 10a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2Z",
    "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
  ],
  check: ["M20 6 9 17l-5-5"],
  group: ["M3 5h18", "M7 12h14", "M7 19h14", "M3 12v7"]
}

const Icon = (props: { name: keyof typeof icons }) => (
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
  >
    <For each={icons[props.name]}>{(path) => <path d={path} />}</For>
  </svg>
)

type FiltersContextValue = {
  readonly fields: FilterField[]
  readonly query: FilterQuery
  readonly labels: FiltersLabels
  operators: (field: FilterField) => FilterOperator[]
  update: (id: string, change: (node: FilterNode) => FilterNode | null) => void
  /** Adds a condition to a group and opens its value. */
  add: (groupId: string, path: string[]) => void
  /** Removes a node and keeps the focus in the filters. */
  remove: (id: string) => void
  /** The condition whose value is open. */
  editing: Accessor<string | null>
  setEditing: Setter<string | null>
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
  labels?: Partial<FiltersLabels>
  operatorLabels?: Partial<Record<FilterOperatorName, string>>
}

/** Holds the query. Without children it shows the conditions as chips. */
const Filters = (props: FiltersProps) => {
  const others = omit(
    props,
    "class",
    "children",
    "fields",
    "labels",
    "onQueryChange",
    "operatorLabels",
    "query"
  )
  const [editing, setEditing] = createSignal<string | null>(null)
  const labels = createMemo(() => ({ ...defaultLabels, ...props.labels }))
  let home: HTMLElement | undefined
  const operators = (field: FilterField) =>
    getFilterOperators(field, props.operatorLabels)
  const update: FiltersContextValue["update"] = (id, change) =>
    props.onQueryChange(updateFilterNode(props.query, id, change))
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
    remove(id) {
      update(id, () => null)
      home?.focus()
    },
    editing,
    setEditing,
    setHome: (element) => (home = element)
  }
  const firstOperator = (field: FilterField) =>
    field.defaultOperator ?? operators(field)[0]?.value ?? "is"
  return (
    <FiltersContext value={context}>
      <div
        data-slot="filters"
        {...others}
        class={cn("flex flex-wrap items-center gap-2", props.class)}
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
  trigger: (part: Record<string, unknown>) => JSX.Element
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
      <PopoverTrigger render={(part) => props.trigger(part)} />
      <PopoverContent
        align="start"
        class="w-60 p-0"
        aria-label={filters.labels.addFilter}
      >
        <Command>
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

const ChoiceMenu = (props: {
  value: string
  choices: { value: string; label: string }[]
  onValueChange: (value: string) => void
  label: string
  class?: string
}) => {
  const current = () =>
    props.choices.find(({ value }) => value === props.value)?.label ??
    props.value
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={(part) => (
          <Button
            {...part}
            variant="outline"
            size="sm"
            aria-label={`${props.label}: ${current()}`}
            class={cn("font-normal text-muted-foreground", props.class)}
          />
        )}
      >
        {current()}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" class="w-auto min-w-36">
        <DropdownMenuRadioGroup
          value={props.value}
          onValueChange={(value) => value && props.onValueChange(value)}
        >
          <For each={props.choices}>
            {(choice) => (
              <DropdownMenuRadioItem value={choice.value} closeOnSelect>
                {choice.label}
              </DropdownMenuRadioItem>
            )}
          </For>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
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
  const many = () => props.operator.arity === "many"
  const values = () =>
    (Array.isArray(props.value) ? props.value : [props.value]).map(String)
  const choose = (value: string) => {
    if (!many()) {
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
    <Command>
      <CommandInput
        aria-label={filters.labels.searchOptions}
        placeholder={props.field.placeholder ?? filters.labels.searchOptions}
      />
      <CommandList>
        <CommandEmpty>{filters.labels.noResults}</CommandEmpty>
        <CommandGroup>
          <For each={options()}>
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
                <span
                  class={values().includes(option.value) ? "" : "invisible"}
                >
                  <Icon name="check" />
                </span>
              </CommandItem>
            )}
          </For>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

const InputEditor = (props: FilterEditorProps) => {
  const filters = useFilters()
  const isRange = () => props.operator.arity === "range"
  const values = () => (isRange() ? ((props.value as unknown[]) ?? []) : [])
  const read = (text: string) => {
    if (text === "") return undefined
    return props.field.type === "number" ? Number(text) : text
  }
  // The input keeps what is typed, also while it is not a number yet.
  const TextInput = (input: {
    label: string
    initial: unknown
    onValueChange: (value: unknown) => void
  }) => (
    <Input
      type={props.field.type === "text" ? "text" : (props.field.type ?? "text")}
      step="any"
      aria-label={input.label}
      placeholder={props.field.placeholder ?? ""}
      defaultValue={untrack(() => String(input.initial ?? ""))}
      onInput={(event) => input.onValueChange(read(event.currentTarget.value))}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.isComposing) return
        event.preventDefault()
        props.close()
      }}
    />
  )
  return (
    <div class="flex items-center gap-2 p-2">
      <Show
        when={isRange()}
        fallback={
          <TextInput
            label={filters.labels.value(props.field.label)}
            initial={props.value}
            onValueChange={props.onValueChange}
          />
        }
      >
        <TextInput
          label={filters.labels.from(props.field.label)}
          initial={values()[0]}
          onValueChange={(from) => props.onValueChange([from, values()[1]])}
        />
        <TextInput
          label={filters.labels.to(props.field.label)}
          initial={values()[1]}
          onValueChange={(to) => props.onValueChange([values()[0], to])}
        />
      </Show>
    </div>
  )
}

const useValueText = () => {
  const filters = useFilters()
  const booleans = useBooleanOptions()
  return (field: FilterField, operator: FilterOperator, value: unknown) => {
    const options = field.type === "boolean" ? booleans() : field.options
    const texts = (Array.isArray(value) ? value : [value])
      .filter((one) => one !== undefined && one !== null && one !== "")
      .map(
        (one) =>
          options?.find((option) => option.value === String(one))?.label ??
          field.format?.(one) ??
          String(one)
      )
    if (operator.arity === "range")
      return texts.length === 2
        ? filters.labels.range(texts[0]!, texts[1]!)
        : ""
    return texts.length > 2
      ? filters.labels.selectedCount(texts.length)
      : texts.join(", ")
  }
}

const ValuePopover = (props: {
  rule: FilterRule
  field: FilterField
  operator: FilterOperator
}) => {
  const filters = useFilters()
  const valueText = useValueText()
  const text = () => valueText(props.field, props.operator, props.rule.value)
  // A popover that is open from the start would not take the focus.
  const [settled, setSettled] = createSignal(false)
  onSettled(() => {
    setSettled(true)
  })
  const close = () => {
    const own = props.rule.id
    filters.setEditing((id) => (id === own ? null : id))
  }
  // A condition that never got a value was a change of mind.
  const discard = () => {
    if (
      props.rule.value === undefined &&
      !isFilterRuleComplete(props.rule, props.operator.arity)
    )
      filters.remove(props.rule.id)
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
    onValueChange: (value) =>
      filters.update(props.rule.id, (node) => ({
        ...(node as FilterRule),
        value
      })),
    close
  }
  const hasOptions = () =>
    ["select", "multiselect", "boolean"].includes(props.field.type ?? "text")
  return (
    <Popover
      open={settled() && filters.editing() === props.rule.id}
      onOpenChange={(open) =>
        open ? filters.setEditing(props.rule.id) : close()
      }
      onOpenChangeComplete={(open) => !open && discard()}
    >
      <PopoverTrigger
        render={(part) => (
          <Button
            {...part}
            variant="outline"
            size="sm"
            aria-label={`${filters.labels.value(props.field.label)}: ${text() || filters.labels.chooseValue}`}
            class={cn(
              "max-w-52 font-normal",
              !text() && "text-muted-foreground"
            )}
          />
        )}
      >
        <span class="truncate">{text() || filters.labels.chooseValue}</span>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        class={cn("w-60 p-0", props.operator.arity === "range" && "w-80")}
        aria-label={filters.labels.value(props.field.label)}
      >
        <Switch fallback={<InputEditor {...editor} />}>
          <Match when={props.field.editor}>
            {props.field.editor?.(editor)}
          </Match>
          <Match when={hasOptions()}>
            <OptionsEditor {...editor} />
          </Match>
        </Switch>
      </PopoverContent>
    </Popover>
  )
}

// MARK: Conditions

type RuleView = {
  field: FilterField
  label: string
  operators: FilterOperator[]
  operator: FilterOperator
}

// Looks up what a rule points at. A stored rule can outlive its field.
const useRule = (rule: () => FilterRule) => {
  const filters = useFilters()
  return createMemo((): RuleView | undefined => {
    const chain = getFilterFields(filters.fields, rule().path)
    const field = chain?.at(-1)
    if (!chain || !field) return undefined
    const operators = filters.operators(field)
    return {
      field,
      label: chain.map(({ label }) => label).join(" / "),
      operators,
      operator: operators.find(({ value }) => value === rule().operator) ?? {
        value: rule().operator,
        label: rule().operator
      }
    }
  })
}

const RuleControls = (props: { rule: FilterRule; view: RuleView }) => {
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
    <>
      <ChoiceMenu
        value={props.rule.operator}
        choices={props.view.operators}
        onValueChange={setOperator}
        label={filters.labels.operator(props.view.label)}
      />
      <Show when={props.view.operator.arity !== "none"}>
        <ValuePopover
          rule={props.rule}
          field={props.view.field}
          operator={props.view.operator}
        />
      </Show>
    </>
  )
}

const RemoveButton = (props: { id: string; label: string; class?: string }) => {
  const filters = useFilters()
  return (
    <Button
      variant="outline"
      size="icon-sm"
      class={cn("text-muted-foreground", props.class)}
      aria-label={props.label}
      onClick={() => filters.remove(props.id)}
    >
      <Icon name="remove" />
    </Button>
  )
}

const RuleChip = (props: { rule: FilterRule }) => {
  const filters = useFilters()
  const view = useRule(() => props.rule)
  return (
    <Show when={view()}>
      {(view) => (
        <ButtonGroup data-slot="filter-chip" aria-label={view().label}>
          <ButtonGroupText class="h-auto gap-1.5 bg-transparent px-2.5 text-sm font-normal [&_svg]:size-3.5">
            {view().field.icon?.()}
            {view().label}
          </ButtonGroupText>
          <RuleControls rule={props.rule} view={view()} />
          <RemoveButton
            id={props.rule.id}
            label={filters.labels.remove(view().label)}
          />
        </ButtonGroup>
      )}
    </Show>
  )
}

const GroupChip = (props: { group: FilterGroup }) => {
  const filters = useFilters()
  return (
    <ButtonGroup data-slot="filter-chip">
      <Popover>
        <PopoverTrigger
          render={(part) => (
            <Button {...part} variant="outline" size="sm" class="font-normal" />
          )}
        >
          <Icon name="group" />
          {filters.labels.groupCount(getFilterRules(props.group).length)}
        </PopoverTrigger>
        <PopoverContent align="start" class="w-auto max-w-[90vw] p-3">
          <GroupEditor group={props.group} />
        </PopoverContent>
      </Popover>
      <RemoveButton id={props.group.id} label={filters.labels.removeGroup} />
    </ButtonGroup>
  )
}

/** One chip for each condition, and one for each group of them. */
const FilterChips = () => {
  const filters = useFilters()
  return (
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
  )
}

/** Opens the fields and adds a condition to the query. */
const FilterAdd = (props: { class?: string; children?: JSX.Element }) => {
  const filters = useFilters()
  return (
    <FieldPicker
      onPick={(path) => filters.add(filters.query.id, path)}
      trigger={(part) => (
        <Button
          {...part}
          ref={[part["ref"] as (el: HTMLElement) => void, filters.setHome]}
          variant="outline"
          size="sm"
          class={cn(props.class)}
        >
          {props.children ?? (
            <>
              <Icon name="filter" />
              {filters.labels.addFilter}
            </>
          )}
        </Button>
      )}
    />
  )
}

/** Removes every condition. Shows once there is one. */
const FilterClear = (props: { class?: string }) => {
  const filters = useFilters()
  return (
    <Show when={filters.query.rules.length}>
      <Button
        variant="ghost"
        size="sm"
        class={cn(props.class)}
        onClick={() => filters.remove(filters.query.id)}
      >
        {filters.labels.clear}
      </Button>
    </Show>
  )
}

// MARK: Builder

const RuleRow = (props: { rule: FilterRule; groupId: string }) => {
  const filters = useFilters()
  const view = useRule(() => props.rule)
  const duplicate = () => {
    const rule = props.rule
    filters.update(props.groupId, (node) => {
      const group = node as FilterGroup
      const index = group.rules.findIndex(({ id }) => id === rule.id)
      return {
        ...group,
        rules: group.rules.toSpliced(index + 1, 0, cloneFilterNode(rule))
      }
    })
  }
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
  return (
    <Show when={view()}>
      {(view) => (
        <div class="flex flex-1 flex-wrap items-center gap-2">
          <FieldPicker
            onPick={setField}
            trigger={(part) => (
              <Button {...part} variant="outline" size="sm">
                {view().field.icon?.()}
                {view().label}
              </Button>
            )}
          />
          <RuleControls rule={props.rule} view={view()} />
          <div class="ms-auto flex">
            <Button
              variant="ghost"
              size="icon-sm"
              class="text-muted-foreground"
              aria-label={filters.labels.duplicate(view().label)}
              onClick={duplicate}
            >
              <Icon name="duplicate" />
            </Button>
            <RemoveButton
              id={props.rule.id}
              label={filters.labels.remove(view().label)}
              class="border-0 bg-transparent shadow-none"
            />
          </div>
        </div>
      )}
    </Show>
  )
}

const GroupEditor = (props: { group: FilterGroup }) => {
  const filters = useFilters()
  const combinators = () => [
    { value: "and", label: filters.labels.and },
    { value: "or", label: filters.labels.or }
  ]
  const setCombinator = (value: string) =>
    filters.update(props.group.id, (node) => ({
      ...(node as FilterGroup),
      combinator: value as FilterCombinator
    }))
  const addGroup = () =>
    filters.update(props.group.id, (node) => ({
      ...(node as FilterGroup),
      rules: [...(node as FilterGroup).rules, createFilterGroup()]
    }))
  return (
    <div data-slot="filter-group" role="group" class="flex flex-col gap-2">
      <For each={props.group.rules} keyed={(node) => node.id}>
        {(node, index) => (
          <div class="flex items-start gap-2">
            <div class="flex h-8 w-16 shrink-0 items-center text-sm text-muted-foreground">
              <Switch
                fallback={
                  props.group.combinator === "and"
                    ? filters.labels.and
                    : filters.labels.or
                }
              >
                <Match when={index() === 0}>{filters.labels.where}</Match>
                <Match when={index() === 1}>
                  <ChoiceMenu
                    value={props.group.combinator}
                    choices={combinators()}
                    onValueChange={setCombinator}
                    label={filters.labels.combinator}
                  />
                </Match>
              </Switch>
            </div>
            <Show
              when={node().type === "rule"}
              fallback={
                <div class="flex flex-1 items-start gap-2 rounded-lg border p-2">
                  <div class="flex-1">
                    <GroupEditor group={node() as FilterGroup} />
                  </div>
                  <RemoveButton
                    id={node().id}
                    label={filters.labels.removeGroup}
                    class="border-0 bg-transparent shadow-none"
                  />
                </div>
              }
            >
              <RuleRow rule={node() as FilterRule} groupId={props.group.id} />
            </Show>
          </div>
        )}
      </For>
      <div class="flex gap-2">
        <FieldPicker
          onPick={(path) => filters.add(props.group.id, path)}
          trigger={(part) => (
            <Button {...part} variant="ghost" size="sm">
              <Icon name="add" />
              {filters.labels.addFilter}
            </Button>
          )}
        />
        <Button variant="ghost" size="sm" onClick={addGroup}>
          <Icon name="group" />
          {filters.labels.addGroup}
        </Button>
      </div>
    </div>
  )
}

/** Edits the whole query as rows, with groups inside groups. */
const FilterBuilder = (props: { class?: string }) => {
  const filters = useFilters()
  return (
    <div
      ref={filters.setHome}
      tabindex="-1"
      data-slot="filter-builder"
      class={cn("w-full outline-none", props.class)}
    >
      <GroupEditor group={filters.query} />
    </div>
  )
}

export {
  FilterAdd,
  FilterBuilder,
  FilterChips,
  FilterClear,
  Filters,
  useFilters,
  type FiltersLabels,
  type FiltersProps
}
