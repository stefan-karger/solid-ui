import { createSignal } from "solid-js"

import {
  createFilterQuery,
  createFilterRule,
  getFilterIssues,
  type FilterField
} from "~/registry/lib/filter-query"
import { Button } from "~/registry/ui/button"
import { FilterBuilder, Filters } from "~/registry/ui/filters"

const fields: FilterField[] = [
  { id: "company", label: "Company" },
  { id: "value", label: "Value", type: "number" },
  {
    id: "probability",
    label: "Probability",
    type: "number",
    validate: (value) =>
      [value].flat().some((one) => Number(one) < 0 || Number(one) > 100)
        ? "Enter a number from 0 to 100."
        : undefined
  }
]

export default function FiltersValidation() {
  const [query, setQuery] = createSignal(
    createFilterQuery([
      createFilterRule({
        path: ["value"],
        operator: "between",
        value: [50000, 90000]
      }),
      createFilterRule({ path: ["probability"], operator: "gte", value: 120 })
    ])
  )
  const issues = () => getFilterIssues(query(), fields)
  return (
    <div class="flex w-full min-w-0 flex-col gap-6">
      <Filters fields={fields} query={query()} onQueryChange={setQuery} />
      <Filters fields={fields} query={query()} onQueryChange={setQuery}>
        <FilterBuilder />
      </Filters>
      <Button class="w-fit" disabled={issues().length > 0}>
        Save View
      </Button>
    </div>
  )
}
