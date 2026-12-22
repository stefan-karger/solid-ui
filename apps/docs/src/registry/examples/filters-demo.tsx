import { createSignal } from "solid-js"

import { regions, stages } from "~/registry/lib/data-grid-demo"
import {
  createFilterQuery,
  createFilterRule,
  type FilterField
} from "~/registry/lib/filter-query"
import { Filters } from "~/registry/ui/filters"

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
  { id: "closeDate", label: "Close Date", type: "date" },
  {
    id: "contact",
    label: "Contact",
    fields: [
      { id: "name", label: "Name" },
      { id: "email", label: "Email", keywords: ["address"] },
      { id: "subscribed", label: "Subscribed", type: "boolean" }
    ]
  }
]

export default function FiltersDemo() {
  const [query, setQuery] = createSignal(
    createFilterQuery([
      createFilterRule({
        path: ["stage"],
        operator: "is_any_of",
        value: ["Qualified", "Proposal"]
      }),
      createFilterRule({ path: ["value"], operator: "gt", value: 50000 })
    ])
  )
  return <Filters fields={fields} query={query()} onQueryChange={setQuery} />
}
