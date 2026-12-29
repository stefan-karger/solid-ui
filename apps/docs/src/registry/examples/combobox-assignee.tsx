import { createSignal, For, Show } from "solid-js"

import { Avatar, AvatarFallback, AvatarImage } from "~/registry/ui/avatar"
import { Button } from "~/registry/ui/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger
} from "~/registry/ui/combobox"

const nobody = { id: "none", name: "No assignee", image: "" }
const people = [
  { id: "shadcn", name: "shadcn", image: "https://github.com/shadcn.png" },
  {
    id: "maxleiter",
    name: "Max Leiter",
    image: "https://github.com/maxleiter.png"
  },
  {
    id: "evilrabbit",
    name: "Evil Rabbit",
    image: "https://github.com/evilrabbit.png"
  }
]
type Person = (typeof people)[number]

const PersonAvatar = (props: { person: Person }) => (
  <Avatar class="size-5">
    <AvatarImage src={props.person.image} alt="" />
    <AvatarFallback class="text-[0.625rem]">
      {props.person.name.slice(0, 1)}
    </AvatarFallback>
  </Avatar>
)

export default function ComboboxAssignee() {
  const [button, setButton] = createSignal<HTMLButtonElement | null>(null)
  const [assignee, setAssignee] = createSignal<Person>(people[0]!)
  const [query, setQuery] = createSignal("")

  return (
    <Combobox<Person>
      itemToLabel={(person) => person.name}
      itemToValue={(person) => person.id}
      value={assignee()}
      onValueChange={(person) => setAssignee(person ?? nobody)}
      query={query()}
      onQueryChange={setQuery}
      onOpenChange={(open) => open && setQuery("")}
      onOpenChangeComplete={(open) => {
        // Another field that was clicked keeps the focus.
        if (!open && document.activeElement === document.body) {
          button()?.focus()
        }
      }}
    >
      <ComboboxTrigger
        ref={setButton}
        aria-label={`Assignee: ${assignee().name}`}
        render={(part) => (
          <Button
            {...part}
            variant="outline"
            class="w-52 justify-start font-normal"
          />
        )}
      >
        <Show when={assignee().id !== nobody.id}>
          <PersonAvatar person={assignee()} />
        </Show>
        {assignee().name}
      </ComboboxTrigger>
      <ComboboxContent anchor={button()}>
        <ComboboxInput
          autofocus
          showTrigger={false}
          placeholder="Assign to"
          aria-label="Search people"
        />
        <ComboboxEmpty>No people found.</ComboboxEmpty>
        <ComboboxList>
          <ComboboxItem value={nobody} label={nobody.name}>
            {nobody.name}
          </ComboboxItem>
          <ComboboxSeparator />
          <For each={people}>
            {(person) => (
              <ComboboxItem value={person} label={person.name}>
                <PersonAvatar person={person} />
                {person.name}
              </ComboboxItem>
            )}
          </For>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
