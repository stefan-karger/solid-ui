import { createSignal } from "solid-js"

import { regions, stages } from "~/registry/lib/data-grid-demo"
import {
  createFilterGroup,
  createFilterQuery,
  createFilterRule,
  type FilterField
} from "~/registry/lib/filter-query"
import { FilterBuilder, Filters } from "~/registry/ui/filters"

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }))

const fields: FilterField[] = [
  { id: "company", label: "Company", placeholder: "Northwind" },
  {
    id: "stage",
    label: "Stage",
    type: "select",
    options: toOptions(stages)
  },
  {
    id: "region",
    label: "Region",
    type: "select",
    options: toOptions(regions)
  },
  { id: "value", label: "Value", type: "number", placeholder: "50000" },
  { id: "closeDate", label: "Close Date", type: "date" }
]

export default function FiltersBuilderDemo() {
  const [query, setQuery] = createSignal(
    createFilterQuery([
      createFilterRule({ path: ["stage"], operator: "is", value: "Proposal" }),
      createFilterGroup(
        [
          createFilterRule({ path: ["value"], operator: "gte", value: 80000 }),
          createFilterRule({
            path: ["region"],
            operator: "is",
            value: "EMEA"
          })
        ],
        "or"
      )
    ])
  )
  return (
    <Filters fields={fields} query={query()} onQueryChange={setQuery}>
      <FilterBuilder />
    </Filters>
  )
}
