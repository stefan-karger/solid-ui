import { BookOpenIcon, BoxIcon, CornerDownLeftIcon } from "@lucide/solid"
import { createSignal, For } from "solid-js"

import type { DocsNavigationGroup } from "~/lib/docs"
import { Button } from "~/registry/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList
} from "~/registry/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "~/registry/ui/dialog"
import { Kbd } from "~/registry/ui/kbd"

export default function DocsSearch(props: {
  navigation: DocsNavigationGroup[]
}) {
  // Mounting every page's item takes a moment, so the list mounts when a
  // pointer or focus reaches the trigger, ahead of the click, and stays.
  const [warm, setWarm] = createSignal(false)
  return (
    <Dialog>
      <DialogTrigger
        aria-label="Search documentation"
        shortcut="mod+k"
        onPointerEnter={() => setWarm(true)}
        onFocus={() => setWarm(true)}
        render={(part) => (
          <Button
            {...part}
            variant="secondary"
            class="extend-touch-target relative min-w-0 shrink justify-start bg-muted text-foreground hover:bg-muted/50 max-sm:hidden md:w-48 md:shrink-0 lg:w-40 xl:w-64 dark:bg-card"
          />
        )}
      >
        <span class="min-w-0 truncate xl:hidden">Search...</span>
        <span class="hidden min-w-0 truncate xl:inline">
          Search documentation...
        </span>
      </DialogTrigger>
      <DialogContent
        keepMounted={warm()}
        initialFocus="[data-slot=command-input]"
        showCloseButton={false}
        class="top-[15svh] flex w-[calc(100%-2rem)] max-w-lg translate-y-0 flex-col gap-0 overflow-hidden p-0"
      >
        <DialogHeader class="sr-only">
          <DialogTitle>Search documentation</DialogTitle>
          <DialogDescription>
            Find a section or component by name.
          </DialogDescription>
        </DialogHeader>
        <Command
          filter="contains"
          onAction={(href) => window.location.assign(href)}
          class="h-auto min-h-0 rounded-none bg-transparent p-2 pb-0 **:data-[ui=command-input-wrapper]:p-0"
        >
          <CommandInput
            aria-label="Find a section or component"
            placeholder="Search documentation…"
          />
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandList class="mt-1 max-h-[min(20rem,52svh)] overscroll-contain">
            <For each={props.navigation}>
              {(group) => (
                <CommandGroup>
                  <CommandGroupLabel>{group.title}</CommandGroupLabel>
                  <For each={group.links}>
                    {(link) => (
                      <CommandItem value={link.href} label={link.title}>
                        {group.title === "Sections" ? (
                          <BookOpenIcon />
                        ) : (
                          <BoxIcon />
                        )}
                        <span>{link.title}</span>
                      </CommandItem>
                    )}
                  </For>
                </CommandGroup>
              )}
            </For>
          </CommandList>
        </Command>
        <div
          data-slot="dialog-footer"
          class="flex h-10 shrink-0 items-center gap-2 border-t border-border bg-muted/70 px-4 text-xs font-medium text-muted-foreground"
        >
          <Kbd class="bg-background">
            <CornerDownLeftIcon class="size-3" />
            <span class="sr-only">Enter</span>
          </Kbd>
          <span>Go to Page</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
