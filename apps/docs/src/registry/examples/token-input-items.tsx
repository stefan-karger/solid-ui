// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { For } from "solid-js"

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
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <path d="M16 3.128a4 4 0 0 1 0 7.744" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <circle cx="9" cy="7" r="4" />
              </svg>
              Notify everyone
            </TokenInputMenuItem>
          </TokenInputMenuList>
        </TokenInputMenu>
      </TokenInput>
    </div>
  )
}
