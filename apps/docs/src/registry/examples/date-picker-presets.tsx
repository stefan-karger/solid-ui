// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { addDays, todayDate } from "@ui-sdk/core/date"
import { createSignal, For } from "solid-js"

import { Button } from "~/registry/ui/button"
import { Calendar } from "~/registry/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "~/registry/ui/popover"

type Range = [string, string]

const formatDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC"
})

const presets: { label: string; range: (today: string) => Range }[] = [
  { label: "Today", range: (today) => [today, today] },
  { label: "Last 7 days", range: (today) => [addDays(today, -6), today] },
  { label: "Last 30 days", range: (today) => [addDays(today, -29), today] },
  {
    label: "Month to date",
    range: (today) => [`${today.slice(0, 7)}-01`, today]
  },
  {
    label: "Last month",
    range: (today) => {
      const end = addDays(`${today.slice(0, 7)}-01`, -1)
      return [`${end.slice(0, 7)}-01`, end]
    }
  }
]

export default function DatePickerPresets() {
  const [range, setRange] = createSignal<Range | null>(null)
  const [month, setMonth] = createSignal(todayDate().slice(0, 7))

  // A single day shows once.
  const label = () =>
    [...new Set(range())]
      .map((date) => formatDate.format(new Date(date)))
      .join(" – ") || "Pick a date range"

  const choose = (next: Range) => {
    setRange(next)
    setMonth(next[0].slice(0, 7))
  }

  return (
    <Popover>
      <PopoverTrigger
        render={(part) => (
          <Button
            {...part}
            variant="outline"
            class="w-64 justify-start px-2.5 font-normal"
          />
        )}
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
          <path d="M8 2v3" />
          <path d="M16 2v3" />
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18" />
        </svg>
        {label()}
      </PopoverTrigger>
      <PopoverContent
        aria-label="Choose a date range"
        align="start"
        class="flex w-auto max-w-[calc(100vw-2rem)] flex-col gap-0 overflow-auto p-0 sm:flex-row"
      >
        <div class="flex flex-wrap gap-1 border-b p-2 sm:flex-col sm:border-e sm:border-b-0">
          <For each={presets}>
            {(preset) => (
              <Button
                variant="ghost"
                size="sm"
                class="justify-start"
                onClick={() => choose(preset.range(todayDate()))}
              >
                {preset.label}
              </Button>
            )}
          </For>
        </div>
        <Calendar
          class="mx-auto"
          mode="range"
          months={2}
          value={range()}
          month={month()}
          onMonthChange={setMonth}
          onValueChange={(value) => {
            const [start, end] = value && typeof value !== "string" ? value : []
            setRange(start && end ? [start, end] : null)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
