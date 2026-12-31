import { For } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import { Avatar, AvatarFallback } from "~/registry/ui/avatar"
import {
  TokenInput,
  TokenInputEditor,
  TokenInputMenu,
  TokenInputMenuEmpty,
  TokenInputMenuGroup,
  TokenInputMenuItem,
  TokenInputMenuLabel,
  TokenInputMenuList,
  TokenInputMenuSeparator
} from "~/registry/ui/token-input"

const people = [
  { value: "ada", name: "Ada Lovelace", initials: "AL" },
  { value: "alan", name: "Alan Turing", initials: "AT" },
  { value: "grace", name: "Grace Hopper", initials: "GH", isAway: true }
]

export default function TokenInputItems() {
  return (
    <div class="w-full max-w-sm">
      <TokenInput>
        <TokenInputEditor
          aria-label="Comment"
          placeholder="Type @ to mention someone"
        />
        <TokenInputMenu triggers={[{ char: "@", type: "person" }]} class="w-56">
          <TokenInputMenuEmpty>No people found.</TokenInputMenuEmpty>
          <TokenInputMenuList>
            <TokenInputMenuGroup>
              <TokenInputMenuLabel>People</TokenInputMenuLabel>
              <For each={people}>
                {(person) => (
                  <TokenInputMenuItem
                    value={person.value}
                    label={person.name}
                    disabled={person.isAway === true}
                  >
                    <Avatar size="sm" aria-hidden="true">
                      <AvatarFallback>{person.initials}</AvatarFallback>
                    </Avatar>
                    {person.name}
                  </TokenInputMenuItem>
                )}
              </For>
            </TokenInputMenuGroup>
            <TokenInputMenuSeparator />
            <TokenInputMenuItem
              value="everyone"
              label="everyone"
              keywords={["all", "team"]}
            >
              <IconPlaceholder
                lucide="UsersIcon"
                solar="UsersGroupRoundedIcon"
              />
              Notify everyone
            </TokenInputMenuItem>
          </TokenInputMenuList>
        </TokenInputMenu>
      </TokenInput>
    </div>
  )
}
