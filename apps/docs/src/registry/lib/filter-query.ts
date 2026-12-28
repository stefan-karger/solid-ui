// The query shape and the operators follow ReUI's Filters (https://reui.io), MIT License, Copyright (c) 2025 Keenthemes Inc.
import type { JSX } from "@solidjs/web"

export type FilterCombinator = "and" | "or"

/** One condition. How many values it holds depends on its operator. */
export type FilterRule = {
  id: string
  type: "rule"
  /** The ids of the field and the fields around it, outermost first. */
  path: string[]
  operator: string
  value: unknown
}

export type FilterGroup = {
  id: string
  type: "group"
  combinator: FilterCombinator
  rules: FilterNode[]
}

export type FilterNode = FilterRule | FilterGroup

/** A whole query. Always a group, so it stays plain JSON at any depth. */
export type FilterQuery = FilterGroup

/** How many values an operator takes. */
export type FilterArity = "none" | "one" | "many" | "range"

export type FilterOperator = {
  value: string
  label: string
  /** Defaults to that of the built-in operator of this name, else to `one`. */
  arity?: FilterArity
}

export type FilterValueType =
  | "text"
  | "number"
  | "date"
  | "select"
  | "multiselect"
  | "boolean"

export type FilterOption = {
  value: string
  label: string
  icon?: () => JSX.Element
}

export type FilterEditorProps = {
  field: FilterField
  operator: FilterOperator
  value: unknown
  onValueChange: (value: unknown) => void
  /** Closes the popover around the editor. */
  close: () => void
}

export type FilterValueProps = Omit<
  FilterEditorProps,
  "close" | "onValueChange"
> & {
  /** The chosen options of a field that has them. */
  options: FilterOption[]
}

/** Something to filter by, or with `fields` a heading for others. */
export type FilterField = {
  /** Unique among the fields next to it. */
  id: string
  label: string
  icon?: () => JSX.Element
  /** More words that find the field. */
  keywords?: string[]
  fields?: FilterField[]
  /** Defaults to `text`. */
  type?: FilterValueType
  /** What a `select` or `multiselect` offers. */
  options?: FilterOption[]
  /** Replaces the operators of the type. */
  operators?: FilterOperator[]
  /** The operator of a new condition. Defaults to the first one. */
  defaultOperator?: string
  placeholder?: string
  /** Checks a finished value. Returns what is wrong with it, to show it there. */
  validate?: (value: unknown, operator: string) => string | undefined
  /** Shows the search of the options. Defaults to true from eight options on. */
  searchable?: boolean
  /** Turns one value into the text of a chip. */
  format?: (value: unknown) => string
  /** Shows the value of a condition in place of its text. */
  renderValue?: (props: FilterValueProps) => JSX.Element
  /** Replaces the editor of the type. */
  editor?: (props: FilterEditorProps) => JSX.Element
}

// MARK: Operators

export const defaultOperatorLabels = {
  contains: "contains",
  not_contains: "does not contain",
  starts_with: "starts with",
  ends_with: "ends with",
  is: "is",
  is_not: "is not",
  is_any_of: "is any of",
  is_none_of: "is none of",
  has_any_of: "has any of",
  has_all_of: "has all of",
  has_none_of: "has none of",
  eq: "equals",
  neq: "does not equal",
  gt: "is greater than",
  gte: "is at least",
  lt: "is less than",
  lte: "is at most",
  between: "is between",
  not_between: "is not between",
  is_before: "is before",
  is_after: "is after",
  is_on_or_before: "is on or before",
  is_on_or_after: "is on or after",
  empty: "is empty",
  not_empty: "is not empty"
}

export type FilterOperatorName = keyof typeof defaultOperatorLabels

const arities: Partial<Record<FilterOperatorName, FilterArity>> = {
  is_any_of: "many",
  is_none_of: "many",
  has_any_of: "many",
  has_all_of: "many",
  has_none_of: "many",
  between: "range",
  not_between: "range",
  empty: "none",
  not_empty: "none"
}

const catalog: Record<FilterValueType, FilterOperatorName[]> = {
  text: [
    "contains",
    "not_contains",
    "starts_with",
    "ends_with",
    "is",
    "is_not",
    "empty",
    "not_empty"
  ],
  number: [
    "eq",
    "neq",
    "gt",
    "gte",
    "lt",
    "lte",
    "between",
    "not_between",
    "empty",
    "not_empty"
  ],
  date: [
    "is",
    "is_not",
    "is_before",
    "is_after",
    "is_on_or_before",
    "is_on_or_after",
    "between",
    "not_between",
    "empty",
    "not_empty"
  ],
  select: ["is", "is_not", "is_any_of", "is_none_of", "empty", "not_empty"],
  multiselect: [
    "has_any_of",
    "has_all_of",
    "has_none_of",
    "empty",
    "not_empty"
  ],
  boolean: ["is", "is_not", "empty", "not_empty"]
}

/** The operators a field offers, its own or those of its type. */
export function getFilterOperators(
  field: FilterField,
  labels: Partial<Record<FilterOperatorName, string>> = {}
): FilterOperator[] {
  if (field.operators)
    return field.operators.map((operator) => ({
      ...operator,
      arity: operator.arity ?? getArity(operator.value)
    }))
  return catalog[field.type ?? "text"].map((value) => ({
    value,
    label: labels[value] ?? defaultOperatorLabels[value],
    arity: getArity(value)
  }))
}

const getArity = (operator: string): FilterArity =>
  arities[operator as FilterOperatorName] ?? "one"

/** Fits a value to an operator that takes more or fewer of them. */
export function coerceFilterValue(value: unknown, arity: FilterArity): unknown {
  if (arity === "none") return undefined
  if (value === undefined || value === null) return undefined
  if (arity === "one") return Array.isArray(value) ? value[0] : value
  const values = Array.isArray(value) ? value : [value]
  return arity === "range" ? [values[0], values[1]] : values
}

// MARK: Fields

/** Finds a field by its path, together with the fields around it. */
export function getFilterFields(
  fields: FilterField[],
  path: string[]
): FilterField[] | undefined {
  const [id, ...rest] = path
  const field = fields.find((candidate) => candidate.id === id)
  if (!field) return undefined
  if (!rest.length) return [field]
  const inner = getFilterFields(field.fields ?? [], rest)
  return inner && [field, ...inner]
}

// MARK: Query

let nextId = 0
// Queries are stored and merged, so an id must differ between sessions too.
const createId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}${nextId++}`

export const createFilterRule = (
  rule: Pick<FilterRule, "path" | "operator"> & Partial<FilterRule>
): FilterRule => ({ id: createId(), type: "rule", value: undefined, ...rule })

export const createFilterGroup = (
  rules: FilterNode[] = [],
  combinator: FilterCombinator = "and"
): FilterGroup => ({ id: createId(), type: "group", combinator, rules })

export const createFilterQuery: (
  rules?: FilterNode[],
  combinator?: FilterCombinator
) => FilterQuery = createFilterGroup

export type FilterChange = (
  node: FilterNode
) => FilterNode | FilterNode[] | null

/**
 * Replaces the node with this id by what `change` returns: one node, several
 * in its place, or null to remove it.
 */
export function updateFilterNode(
  group: FilterGroup,
  id: string,
  change: FilterChange
): FilterGroup {
  if (group.id === id) {
    const next = change(group)
    return next && "rules" in next ? next : { ...group, rules: [] }
  }
  return {
    ...group,
    rules: group.rules.flatMap((node) => {
      if (node.id === id) return change(node) ?? []
      return node.type === "group" ? updateFilterNode(node, id, change) : node
    })
  }
}

/** Copies a node with new ids all the way down. */
export const cloneFilterNode = (node: FilterNode): FilterNode =>
  node.type === "rule"
    ? { ...node, id: createId() }
    : { ...node, id: createId(), rules: node.rules.map(cloneFilterNode) }

const isBlank = (value: unknown) =>
  value === undefined ||
  value === null ||
  value === "" ||
  (Array.isArray(value) && value.length === 0)

/** Whether a rule has every value its operator needs. */
export function isFilterRuleComplete(
  rule: FilterRule,
  arity = getArity(rule.operator)
) {
  if (arity === "none") return true
  if (arity === "range")
    return (
      Array.isArray(rule.value) &&
      !isBlank(rule.value[0]) &&
      !isBlank(rule.value[1])
    )
  return !isBlank(rule.value)
}

/** What the field of a rule says is wrong with its value. */
export const getFilterMessage = (
  rule: FilterRule,
  field: FilterField,
  arity = getArity(rule.operator)
) =>
  arity !== "none" && isFilterRuleComplete(rule, arity)
    ? field.validate?.(rule.value, rule.operator) || undefined
    : undefined

// The field knows how many values an operator of its own takes.
const getRuleArity = (rule: FilterRule, field: FilterField | undefined) =>
  (field &&
    getFilterOperators(field).find(({ value }) => value === rule.operator)
      ?.arity) ??
  getArity(rule.operator)

/**
 * Drops the rules still missing a value, and the groups left empty by them.
 * Pass the fields when they have operators of their own.
 */
export function pruneFilterQuery(
  query: FilterQuery,
  fields: FilterField[] = []
): FilterQuery {
  return {
    ...query,
    rules: query.rules.flatMap((node): FilterNode[] => {
      if (node.type === "rule") {
        const field = getFilterFields(fields, node.path)?.at(-1)
        return isFilterRuleComplete(node, getRuleArity(node, field))
          ? [node]
          : []
      }
      const group = pruneFilterQuery(node, fields)
      return group.rules.length ? [group] : []
    })
  }
}

export type FilterIssue = {
  /** The rule or group it is about. */
  id: string
  reason: "missing-value" | "reversed-range" | "empty-group" | "invalid"
  /** What the `validate` of the field returned. */
  message?: string
}

/** Lists what is unfinished or wrong in a query, from top to bottom. */
export function getFilterIssues(
  query: FilterQuery,
  fields: FilterField[]
): FilterIssue[] {
  return query.rules.flatMap((node): FilterIssue[] => {
    const { id } = node
    if (node.type === "group")
      return node.rules.length
        ? getFilterIssues(node, fields)
        : [{ id, reason: "empty-group" }]
    // Nothing can be said about a rule whose field is gone.
    const field = getFilterFields(fields, node.path)?.at(-1)
    if (!field) return []
    const arity = getRuleArity(node, field)
    if (!isFilterRuleComplete(node, arity))
      return [{ id, reason: "missing-value" }]
    if (arity === "range" && isReversed(node.value as unknown[]))
      return [{ id, reason: "reversed-range" }]
    const message = getFilterMessage(node, field, arity)
    return message ? [{ id, reason: "invalid", message }] : []
  })
}

const isDay = (value: unknown) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)

// Only numbers and days have an order that is safe to tell.
const isReversed = ([from, to]: unknown[]) =>
  ((typeof from === "number" && typeof to === "number") ||
    (isDay(from) && isDay(to))) &&
  compare(from, to) > 0

/** Puts the smaller number of a range first. */
export const sortFilterRange = (value: unknown): unknown =>
  Array.isArray(value) && value.length === 2 && isReversed(value)
    ? value.toReversed()
    : value

export const getFilterRules = (query: FilterQuery): FilterRule[] =>
  query.rules.flatMap((node) =>
    node.type === "rule" ? node : getFilterRules(node)
  )

// MARK: Matching

const fold = (value: unknown) => String(value ?? "").toLowerCase()

// Numbers compare as numbers, and ISO dates and other text as text.
function compare(a: unknown, b: unknown): number {
  if (typeof a === "number") return a - Number(b)
  // Databases send decimals as text.
  if (typeof b === "number" && !isBlank(a)) return Number(a) - b
  const left = a instanceof Date ? a.toISOString() : String(a)
  // A day matches every time in it.
  const right = String(b)
  const cut = /^\d{4}-\d{2}-\d{2}$/.test(right) ? left.slice(0, 10) : left
  return cut < right ? -1 : cut > right ? 1 : 0
}

type Test = (actual: unknown, expected: unknown) => boolean

const list = (value: unknown) => (Array.isArray(value) ? value : [value])
const equals: Test = (actual, expected) =>
  typeof actual === "string" && typeof expected !== "number" && !isDay(actual)
    ? fold(actual) === fold(expected)
    : typeof actual === "boolean"
      ? String(actual) === String(expected)
      : compare(actual, expected) === 0
const includes: Test = (actual, expected) =>
  list(actual).some((own) => list(expected).some((other) => equals(own, other)))

const tests: Partial<Record<FilterOperatorName, Test>> = {
  contains: (actual, expected) => fold(actual).includes(fold(expected)),
  starts_with: (actual, expected) => fold(actual).startsWith(fold(expected)),
  ends_with: (actual, expected) => fold(actual).endsWith(fold(expected)),
  is: equals,
  eq: equals,
  is_any_of: includes,
  has_any_of: includes,
  has_all_of: (actual, expected) =>
    list(expected).every((value) => includes(actual, value)),
  gt: (actual, expected) => compare(actual, expected) > 0,
  gte: (actual, expected) => compare(actual, expected) >= 0,
  is_before: (actual, expected) => compare(actual, expected) < 0,
  is_after: (actual, expected) => compare(actual, expected) > 0,
  between: (actual, expected) => {
    const [from, to] = list(expected)
    return compare(actual, from) >= 0 && compare(actual, to) <= 0
  },
  empty: isBlank
}
// These match whatever their counterpart does not.
const opposites: Partial<Record<FilterOperatorName, FilterOperatorName>> = {
  not_contains: "contains",
  is_not: "is",
  is_none_of: "is_any_of",
  has_none_of: "has_any_of",
  neq: "eq",
  lte: "gt",
  lt: "gte",
  not_between: "between",
  is_on_or_after: "is_before",
  is_on_or_before: "is_after",
  not_empty: "empty"
}

/** The operator that matches whatever this one does not, if there is one. */
export const getOppositeOperator = (operator: string): string | undefined =>
  opposites[operator as FilterOperatorName] ??
  Object.entries(opposites).find(([, other]) => other === operator)?.[0]

// An empty value lies on no side of a comparison, not even the opposite one.
const comparisons = /^(gte?|lte?|is_(before|after|on_)|(not_)?between)/

function matchesRule(rule: FilterRule, read: (path: string[]) => unknown) {
  const actual = read(rule.path)
  const name = rule.operator as FilterOperatorName
  const opposite = opposites[name]
  const test = tests[opposite ?? name]!
  if (isBlank(actual) && comparisons.test(name)) return false
  return test(actual, rule.value) !== !!opposite
}

/**
 * Whether a row passes a query, for data that is already in the browser. Rules
 * that miss a value are left out. `read` defaults to following the path through
 * the row. Throws for an operator of your own, which only you can match.
 */
export function matchesFilterQuery(
  row: unknown,
  query: FilterQuery,
  read = (path: string[]) =>
    path.reduce<unknown>(
      (value, key) => (value as Record<string, unknown> | undefined)?.[key],
      row
    )
): boolean {
  const matches = (group: FilterGroup): boolean => {
    if (!group.rules.length) return true
    const test = (node: FilterNode) =>
      node.type === "group" ? matches(node) : matchesRule(node, read)
    return group.combinator === "and"
      ? group.rules.every(test)
      : group.rules.some(test)
  }
  const unknown = getFilterRules(query).find(
    ({ operator }) => !Object.hasOwn(defaultOperatorLabels, operator)
  )
  if (unknown)
    throw new Error(
      `Filter operator "${unknown.operator}" has no built-in match.`
    )
  return matches(pruneFilterQuery(query))
}
