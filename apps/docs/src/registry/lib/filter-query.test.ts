import { describe, expect, it } from "vitest"

import {
  coerceFilterValue,
  createFilterGroup,
  createFilterQuery,
  createFilterRule,
  getFilterOperators,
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
  note: ""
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
