import { describe, expect, it } from "vitest"

import {
  cloneFilterNode,
  coerceFilterValue,
  createFilterGroup,
  createFilterQuery,
  createFilterRule,
  getFilterIssues,
  getFilterOperators,
  getOppositeOperator,
  matchesFilterQuery,
  pruneFilterQuery,
  sortFilterRange,
  updateFilterNode,
  type FilterValueType
} from "./filter-query"

const row = {
  name: "Mara",
  age: 34,
  tags: ["vip", "beta"],
  active: false,
  joined: "2027-03-09T14:00:00Z",
  team: { region: "EMEA" },
  note: "",
  price: "75.50"
}
const matches = (path: string, operator: string, value?: unknown) =>
  matchesFilterQuery(
    row,
    createFilterQuery([
      createFilterRule({ path: path.split("."), operator, value })
    ])
  )

describe("matchesFilterQuery", () => {
  it.each([
    ["name", "contains", "AR", true],
    ["name", "not_contains", "ar", false],
    ["age", "gte", 34, true],
    ["age", "lt", 34, false],
    ["age", "eq", 34, true],
    ["age", "between", [30, 34], true],
    ["age", "not_between", [30, 34], false],
    // Databases send decimals as text, and an empty one is not zero.
    ["price", "between", [50, 100], true],
    ["price", "gt", 100, false],
    ["price", "eq", 75.5, true],
    ["note", "eq", 0, false],
    ["tags", "has_all_of", ["vip", "beta"], true],
    ["tags", "has_none_of", ["vip"], false],
    ["active", "is", false, true],
    ["joined", "is", "2027-03-09", true],
    ["joined", "is_on_or_before", "2027-03-08", false],
    ["team.region", "is_any_of", ["emea", "apac"], true],
    ["note", "empty", undefined, true],
    ["missing", "not_empty", undefined, false],
    // An empty value is neither above nor below a number.
    ["missing", "gt", 1, false],
    ["missing", "lte", 1, false]
  ])("%s %s %j is %s", (path, operator, value, expected) => {
    expect(matches(path, operator, value)).toBe(expected)
  })

  it("knows every operator it offers", () => {
    const types: FilterValueType[] = [
      "text",
      "number",
      "date",
      "select",
      "multiselect",
      "boolean"
    ]
    for (const type of types) {
      for (const { value, arity } of getFilterOperators({
        id: "name",
        label: "Name",
        type
      }))
        expect(() =>
          matches("name", value, arity === "range" ? ["a", "b"] : "a")
        ).not.toThrow()
    }
  })

  it("combines groups and skips rules without a value", () => {
    const incomplete = createFilterRule({ path: ["age"], operator: "between" })
    const query = createFilterQuery(
      [
        createFilterRule({ path: ["name"], operator: "is", value: "Ben" }),
        createFilterGroup([
          createFilterRule({ path: ["age"], operator: "gt", value: 30 }),
          incomplete
        ]),
        createFilterGroup([incomplete])
      ],
      "or"
    )
    expect(matchesFilterQuery(row, query)).toBe(true)
    expect(pruneFilterQuery(query).rules).toHaveLength(2)
  })

  it("refuses an operator it cannot match, also without a value", () => {
    expect(() => matches("name", "is_mine")).toThrow("is_mine")
  })
})

it("fits a value to the operator it moves to", () => {
  expect(coerceFilterValue("a", "many")).toEqual(["a"])
  expect(coerceFilterValue(["a", "b"], "one")).toBe("a")
  expect(coerceFilterValue(["a", "b"], "none")).toBeUndefined()
})

it("changes and removes a nested node", () => {
  const rule = createFilterRule({ path: ["age"], operator: "gt", value: 1 })
  const group = createFilterGroup([rule])
  const query = createFilterQuery([group])
  const changed = updateFilterNode(query, rule.id, (node) => ({
    ...(node as typeof rule),
    value: 2
  }))
  expect(changed.rules[0]).toMatchObject({ rules: [{ value: 2 }] })
  expect(updateFilterNode(query, rule.id, () => null).rules[0]).toMatchObject({
    rules: []
  })
})

it("puts several nodes in the place of one", () => {
  const [a, b] = ["a", "b"].map((id) =>
    createFilterRule({ id, path: ["age"], operator: "gt" })
  )
  const group = createFilterGroup([a!, b!])
  const query = createFilterQuery([group])
  // Ungroups.
  expect(updateFilterNode(query, group.id, () => group.rules).rules).toEqual([
    a,
    b
  ])
  const doubled = updateFilterNode(query, "a", (node) => [
    node,
    cloneFilterNode(node)
  ])
  expect(doubled.rules[0]).toMatchObject({ rules: [a, { path: ["age"] }, b] })
})

it("turns an operator around in both directions", () => {
  expect(getOppositeOperator("gt")).toBe("lte")
  expect(getOppositeOperator("lte")).toBe("gt")
  expect(getOppositeOperator("starts_with")).toBeUndefined()
})

it("lists what is unfinished or wrong in a query", () => {
  const rule = (id: string, path: string, operator: string, value?: unknown) =>
    createFilterRule({ id, path: [path], operator, value })
  const query = createFilterQuery([
    rule("fine", "share", "gte", 60),
    rule("open", "share", "between", [10, undefined]),
    rule("reversed", "joined", "between", ["2027-03-09", "2027-03-01"]),
    rule("words", "name", "between", ["Level 2", "Level 10"]),
    rule("high", "share", "gte", 120),
    rule("none", "share", "empty"),
    rule("gone", "removed", "is"),
    { ...createFilterGroup([createFilterGroup()]), id: "outer" }
  ])
  const issues = getFilterIssues(query, [
    {
      id: "share",
      label: "Share",
      type: "number",
      validate: (value) =>
        [value].flat().some((one) => Number(one) > 100)
          ? "Enter up to 100."
          : undefined
    },
    { id: "joined", label: "Joined", type: "date" },
    {
      id: "name",
      label: "Name",
      operators: [{ value: "between", label: "between", arity: "range" }]
    }
  ])
  expect(issues.map(({ id, reason }) => [id, reason])).toEqual([
    ["open", "missing-value"],
    ["reversed", "reversed-range"],
    ["high", "invalid"],
    [expect.any(String), "empty-group"]
  ])
  expect(issues[2]!.message).toBe("Enter up to 100.")
})

it("asks the fields how many values their operators take", () => {
  const rule = (operator: string, value?: unknown) =>
    createFilterRule({ path: ["deal", "owner"], operator, value })
  const query = createFilterQuery([
    createFilterGroup([
      rule("is_mine"),
      rule("within", [1, undefined]),
      rule("between", [1, undefined])
    ])
  ])
  const owner = {
    id: "owner",
    label: "Owner",
    operators: [
      { value: "is_mine", label: "is mine", arity: "none" as const },
      { value: "within", label: "within", arity: "range" as const },
      // Takes the arity of the built-in operator.
      { value: "between", label: "from and to" }
    ]
  }
  const fields = [{ id: "deal", label: "Deal", fields: [owner] }]
  expect(pruneFilterQuery(query, fields).rules).toMatchObject([
    { rules: [{ operator: "is_mine" }] }
  ])
  expect(getFilterIssues(query, fields)).toHaveLength(2)
})

it("puts the smaller number of a range first", () => {
  expect(sortFilterRange([100, 50])).toEqual([50, 100])
  expect(sortFilterRange([50, 100])).toEqual([50, 100])
  expect(sortFilterRange(["b", "a"])).toEqual(["b", "a"])
  expect(sortFilterRange([100, undefined])).toEqual([100, undefined])
})
