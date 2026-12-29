import { createSignal } from "solid-js"

import { Button } from "~/registry/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "~/registry/ui/dialog"
import {
  EventCalendar,
  EventCalendarContent,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarTitle,
  EventCalendarViews,
  type EventCalendarEvent
} from "~/registry/ui/event-calendar"
import { Field, FieldLabel } from "~/registry/ui/field"
import { Input } from "~/registry/ui/input"

export default function EventCalendarRecurring() {
  const [events, setEvents] = createSignal<EventCalendarEvent[]>([
    {
      id: "planning",
      title: "Planning",
      start: "2026-11-30T09:00",
      end: "2026-11-30T10:00",
      recurrence: "FREQ=WEEKLY;BYDAY=MO",
      // A day off
      exdates: ["2026-12-21T09:00"]
    },
    {
      id: "training",
      title: "Training",
      start: "2026-12-02T12:00",
      end: "2026-12-02T13:00",
      recurrence: "FREQ=WEEKLY;INTERVAL=2;BYDAY=WE",
      color: "var(--chart-2)"
    },
    {
      id: "demo",
      title: "Demo day",
      start: "2026-01-29",
      end: "2026-01-30",
      recurrence: "FREQ=MONTHLY;BYDAY=-1TH",
      color: "var(--chart-4)"
    }
  ])

  // The occurrence that people opened, and its title in the form.
  const [opened, setOpened] = createSignal<EventCalendarEvent>()
  const [title, setTitle] = createSignal("")
  const [isOpen, setIsOpen] = createSignal(false)
  const rename = (submit: SubmitEvent) => {
    submit.preventDefault()
    const { id, recurringEventId = id } = opened()!
    const next = { ...opened()!, title: title() }
    const isOne = (submit.submitter as HTMLButtonElement).value === "one"
    setEvents((all) =>
      isOne
        ? [...all.filter((event) => event.id !== id), next]
        : all.map((event) =>
            [event.id, event.recurringEventId].includes(recurringEventId)
              ? { ...event, title: title() }
              : event
          )
    )
    setIsOpen(false)
  }

  return (
    <>
      <EventCalendar
        events={events()}
        onEventsChange={(next) => setEvents(next)}
        onEventClick={(event) => {
          setOpened(event)
          setTitle(event.title)
          setIsOpen(true)
        }}
        defaultDate="2026-12-15"
        class="h-176 w-full"
      >
        <EventCalendarHeader>
          <EventCalendarPrevious />
          <EventCalendarNext />
          <EventCalendarTitle />
          <EventCalendarViews class="ms-auto" />
        </EventCalendarHeader>
        <EventCalendarContent />
      </EventCalendar>
      <Dialog open={isOpen()} onOpenChange={(open) => setIsOpen(open)}>
        <DialogContent>
          <form class="contents" onSubmit={rename}>
            <DialogHeader>
              <DialogTitle>Rename the event</DialogTitle>
              <DialogDescription>
                It repeats. Change only this one, or all of them.
              </DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel for="recurring-title">Title</FieldLabel>
              <Input
                id="recurring-title"
                autofocus
                required
                value={title()}
                onValueChange={(next) => setTitle(next)}
              />
            </Field>
            <DialogFooter>
              <Button type="submit" value="one" variant="outline">
                Only this one
              </Button>
              <Button type="submit">All</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
