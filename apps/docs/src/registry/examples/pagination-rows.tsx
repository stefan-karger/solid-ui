import { createSignal, For } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import { Button } from "~/registry/ui/button"
import { Field, FieldLabel } from "~/registry/ui/field"
import {
  Pagination,
  PaginationContent,
  PaginationItem
} from "~/registry/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "~/registry/ui/select"

const total = 97

export default function PaginationRows() {
  const [size, setSize] = createSignal(10)
  const [page, setPage] = createSignal(0)
  const lastPage = () => Math.ceil(total / size()) - 1
  const first = () => page() * size()

  // The rows that were on top stay on the page.
  const changeSize = (next: number) => {
    setPage(Math.floor(first() / next))
    setSize(next)
  }

  const buttons = [
    {
      label: "First page",
      icon: () => (
        <IconPlaceholder
          lucide="ChevronsLeftIcon"
          solar="DoubleAltArrowLeftIcon"
          class="rtl:rotate-180"
        />
      ),
      to: () => 0
    },
    {
      label: "Previous page",
      icon: () => (
        <IconPlaceholder
          lucide="ChevronLeftIcon"
          solar="AltArrowLeftIcon"
          class="rtl:rotate-180"
        />
      ),
      to: () => page() - 1
    },
    {
      label: "Next page",
      icon: () => (
        <IconPlaceholder
          lucide="ChevronRightIcon"
          solar="AltArrowRightIcon"
          class="rtl:rotate-180"
        />
      ),
      to: () => page() + 1
    },
    {
      label: "Last page",
      icon: () => (
        <IconPlaceholder
          lucide="ChevronsRightIcon"
          solar="DoubleAltArrowRightIcon"
          class="rtl:rotate-180"
        />
      ),
      to: () => lastPage()
    }
  ]
  const isOff = (to: number) => to === page() || to < 0 || to > lastPage()

  return (
    <div class="flex w-full flex-wrap items-center justify-between gap-4">
      <Field orientation="horizontal" class="w-fit">
        <FieldLabel for="pagination-rows-size">Rows per page</FieldLabel>
        <Select<string>
          value={String(size())}
          onValueChange={(next) => next && changeSize(Number(next))}
        >
          <SelectTrigger id="pagination-rows-size" class="w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <For each={["10", "25", "50"]}>
              {(option) => <SelectItem value={option}>{option}</SelectItem>}
            </For>
          </SelectContent>
        </Select>
      </Field>
      <div class="flex items-center gap-4">
        <p
          aria-live="polite"
          class="text-sm text-muted-foreground tabular-nums"
        >
          {first() + 1}–{Math.min(first() + size(), total)} of {total}
        </p>
        <Pagination class="mx-0 w-auto">
          <PaginationContent>
            <For each={buttons}>
              {(button) => (
                <PaginationItem>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={button.label}
                    focusableWhenDisabled
                    disabled={isOff(button.to())}
                    onClick={() => setPage(button.to())}
                  >
                    {button.icon()}
                  </Button>
                </PaginationItem>
              )}
            </For>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  )
}
