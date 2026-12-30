import { createSignal } from "solid-js"

import { dealFields } from "~/registry/lib/data-grid-demo"
import {
  createFilterGroup,
  createFilterQuery,
  createFilterRule
} from "~/registry/lib/filter-query"
import { Card, CardContent } from "~/registry/ui/card"
import { FilterBuilder, Filters } from "~/registry/ui/filters"

export default function FiltersBuilderDemo() {
  const [query, setQuery] = createSignal(
    createFilterQuery([
      createFilterRule({
        path: ["stage"],
        operator: "is_any_of",
        value: ["Qualified", "Proposal"]
      }),
      createFilterRule({
        path: ["company"],
        operator: "contains",
        value: "wind"
      }),
      createFilterGroup(
        [
          createFilterRule({ path: ["value"], operator: "gte", value: 80000 }),
          createFilterRule({ path: ["region"], operator: "is", value: "EMEA" })
        ],
        "or"
      )
    ])
  )
  return (
    <Card class="w-full">
      <CardContent>
        <Filters fields={dealFields} query={query()} onQueryChange={setQuery}>
          <FilterBuilder reorderable />
        </Filters>
      </CardContent>
    </Card>
  )
}
