// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { For } from "solid-js"

import { Avatar, AvatarFallback } from "~/registry/ui/avatar"
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuGroup,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuLabel,
  TriggerMenuList,
  TriggerMenuSeparator,
  TriggerMenuStatus
} from "~/registry/ui/trigger-menu"

const people = [
  { value: "ada", name: "Ada Lovelace", initials: "AL" },
  { value: "alan", name: "Alan Turing", initials: "AT" },
  { value: "grace", name: "Grace Hopper", initials: "GH", isAway: true }
]

export default function TriggerMenuCustom() {
  return (
    <div class="w-full max-w-sm">
      <TriggerMenu triggers={[{ char: "@" }]}>
        <TriggerMenuInput
          aria-label="Comment"
          placeholder="Type @ to mention someone"
        />
        <TriggerMenuStatus />
        <TriggerMenuContent class="w-56">
          <TriggerMenuEmpty>No people found.</TriggerMenuEmpty>
          <TriggerMenuList>
            <TriggerMenuGroup>
              <TriggerMenuLabel>People</TriggerMenuLabel>
              <For each={people}>
                {(person) => (
                  <TriggerMenuItem
                    value={person.value}
                    label={person.name}
                    disabled={person.isAway === true}
                  >
                    <TriggerMenuItemIcon>
                      <Avatar size="sm">
                        <AvatarFallback>{person.initials}</AvatarFallback>
                      </Avatar>
                    </TriggerMenuItemIcon>
                    {person.name}
                  </TriggerMenuItem>
                )}
              </For>
            </TriggerMenuGroup>
            <TriggerMenuSeparator />
            <TriggerMenuItem
              value="everyone"
              label="everyone"
              keywords={["all", "team"]}
            >
              <TriggerMenuItemIcon>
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
              </TriggerMenuItemIcon>
              Notify everyone
            </TriggerMenuItem>
          </TriggerMenuList>
        </TriggerMenuContent>
      </TriggerMenu>
    </div>
  )
}
