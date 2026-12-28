import { describe, expect, it } from "vitest"

import {
  cloneFilterNode,
  coerceFilterValue,
  createFilterGroup,
  createFilterQuery,
  createFilterRule,
  getFilterOperators,
  getOppositeOperator,
  matchesFilterQuery,
  pruneFilterQuery,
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
