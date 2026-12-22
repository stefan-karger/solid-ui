import { createSignal } from "solid-js"

import {
  createFilterQuery,
  createFilterRule,
  type FilterField
} from "~/registry/lib/filter-query"
import { Filters } from "~/registry/ui/filters"
import { Slider } from "~/registry/ui/slider"

const fields: FilterField[] = [
  {
    id: "probability",
    label: "Probability",
    type: "number",
    operators: [
      { value: "gte", label: "at least" },
      { value: "lte", label: "at most" }
    ],
    format: (value) => `${value}%`,
    editor: (props) => (
      <Slider
        class="p-4"
        aria-label={props.field.label}
        min={0}
        max={100}
        step={5}
        value={[Number(props.value ?? 0)]}
        onValueChange={([value]) => props.onValueChange(value)}
      />
    )
  }
]

export default function FiltersCustom() {
  const [query, setQuery] = createSignal(
    createFilterQuery([
      createFilterRule({ path: ["probability"], operator: "gte", value: 60 })
    ])
  )
  return <Filters fields={fields} query={query()} onQueryChange={setQuery} />
}
