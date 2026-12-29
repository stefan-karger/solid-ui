import { createSignal } from "solid-js"

import { Button } from "~/registry/ui/button"
import {
  Dialog,
  DialogContent,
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
  type EventCalendarEvent,
  type EventCalendarRange
} from "~/registry/ui/event-calendar"
import { Field, FieldGroup, FieldLabel } from "~/registry/ui/field"
import { Input } from "~/registry/ui/input"

const isDate = (time: string) => time.length === 10

export default function EventCalendarDialog() {
  const [events, setEvents] = createSignal<EventCalendarEvent[]>([
    {
      id: "kickoff",
      title: "Kickoff",
      start: "2026-12-15T10:00",
      end: "2026-12-15T11:00"
    }
  ])
  const [draft, setDraft] = createSignal<EventCalendarEvent>()
  const [isOpen, setIsOpen] = createSignal(false)
  const isNew = () => !events().some(({ id }) => id === draft()?.id)

  const edit = (event: EventCalendarEvent) => {
    setDraft(event)
    setIsOpen(true)
  }
  const create = (range: EventCalendarRange) =>
    edit({ ...range, id: crypto.randomUUID(), title: "" })
  const replaceWith = (next: EventCalendarEvent[]) => {
    setEvents((all) => [...all.filter(({ id }) => id !== draft()!.id), ...next])
    setIsOpen(false)
  }
  const change = (part: Partial<EventCalendarEvent>) =>
    setDraft((event) => event && { ...event, ...part })
  const save = (event: SubmitEvent) => {
    event.preventDefault()
    const next = draft()!
    if (next.end > next.start) replaceWith([next])
  }

  return (
    <>
      <EventCalendar
        events={events()}
        onEventsChange={(next) => setEvents(next)}
        onEventCreate={create}
        onEventClick={edit}
        defaultDate="2026-12-15"
        class="h-144 w-full"
      >
        <EventCalendarHeader>
          <EventCalendarPrevious />
          <EventCalendarNext />
          <EventCalendarTitle />
          <EventCalendarViews views={["month", "week"]} class="ms-auto" />
        </EventCalendarHeader>
        <EventCalendarContent />
      </EventCalendar>
      <Dialog open={isOpen()} onOpenChange={(open) => setIsOpen(open)}>
        <DialogContent>
          <form class="contents" onSubmit={save}>
            <DialogHeader>
              <DialogTitle>{isNew() ? "New event" : "Edit event"}</DialogTitle>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <FieldLabel for="event-title">Title</FieldLabel>
                <Input
                  id="event-title"
                  autofocus
                  required
                  value={draft()?.title ?? ""}
                  onValueChange={(title) => change({ title })}
                />
              </Field>
              <Field>
                <FieldLabel for="event-start">Starts</FieldLabel>
                <Input
                  id="event-start"
                  type={
                    isDate(draft()?.start ?? "") ? "date" : "datetime-local"
                  }
                  required
                  value={draft()?.start ?? ""}
                  onValueChange={(start) => change({ start })}
                />
              </Field>
              <Field>
                <FieldLabel for="event-end">Ends before</FieldLabel>
                <Input
                  id="event-end"
                  type={
                    isDate(draft()?.start ?? "") ? "date" : "datetime-local"
                  }
                  required
                  value={draft()?.end ?? ""}
                  onValueChange={(end) => change({ end })}
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              {!isNew() && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => replaceWith([])}
                >
                  Delete
                </Button>
              )}
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
