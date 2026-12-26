import { createSignal } from "solid-js"

import { Initials } from "~/registry/lib/data-grid-demo"
import {
  createFilterQuery,
  createFilterRule,
  type FilterField
} from "~/registry/lib/filter-query"
import { Filters } from "~/registry/ui/filters"
import { Label } from "~/registry/ui/label"
import { Slider } from "~/registry/ui/slider"
import { Switch } from "~/registry/ui/switch"

const people = ["Nora Hahn", "Jonas Beck", "Priya Shah", "Luca Romano"]

const fields: FilterField[] = [
  {
    id: "team",
    label: "Team",
    type: "multiselect",
    options: people.map((name) => ({ value: name, label: name })),
    renderValue: (props) => (
      <span class="flex min-w-0 items-center gap-1.5">
        <Initials name={props.options[0]!.label} class="size-5" />
        <span class="truncate">
          {props.options.length > 1
            ? `${props.options[0]!.label} and ${props.options.length - 1} more`
            : props.options[0]!.label}
        </span>
      </span>
    )
  },
  {
    id: "closed",
    label: "Closed",
    type: "date",
    defaultOperator: "between"
  },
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

export default function FiltersValues() {
  const [readOnly, setReadOnly] = createSignal(false)
  const [query, setQuery] = createSignal(
    createFilterQuery([
      createFilterRule({
        path: ["team"],
        operator: "has_any_of",
        value: ["Nora Hahn", "Priya Shah"]
      }),
      createFilterRule({
        path: ["closed"],
        operator: "between",
        value: ["2027-03-01", "2027-03-31"]
      }),
      createFilterRule({ path: ["probability"], operator: "gte", value: 60 })
    ])
  )
  return (
    <div class="flex w-full min-w-0 flex-col gap-4">
      <Filters
        size="sm"
        fields={fields}
        query={query()}
        onQueryChange={setQuery}
        readOnly={readOnly()}
      />
      <Label class="w-fit">
        <Switch checked={readOnly()} onCheckedChange={setReadOnly} />
        Read only
      </Label>
    </div>
  )
}
