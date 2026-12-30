import { createSignal } from "solid-js"

import { dealFields, DealIcon } from "~/registry/lib/data-grid-demo"
import {
  createFilterQuery,
  createFilterRule,
  type FilterField
} from "~/registry/lib/filter-query"
import { Filters } from "~/registry/ui/filters"

const fields: FilterField[] = [
  ...dealFields,
  {
    id: "contact",
    label: "Contact",
    fields: [
      { id: "name", label: "Name", icon: () => <DealIcon name="person" /> },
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
      createFilterRule({
        path: ["owner"],
        operator: "is",
        value: "Priya Shah"
      }),
      createFilterRule({ path: ["value"], operator: "gt", value: 50000 }),
      createFilterRule({
        path: ["contact", "email"],
        operator: "contains",
        value: "example"
      })
    ])
  )
  return (
    <Filters
      class="w-full"
      fields={fields}
      query={query()}
      onQueryChange={setQuery}
    />
  )
}
