import {
  EventCalendar,
  EventCalendarContent,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarTitle,
  EventCalendarToday,
  EventCalendarViews
} from "~/registry/ui/event-calendar"

const events = [
  {
    id: "messe",
    title: "Messe in Köln",
    start: "2026-12-07",
    end: "2026-12-10"
  },
  {
    id: "arzt",
    title: "Zahnarzt",
    start: "2026-12-11T08:30",
    end: "2026-12-11T09:15"
  },
  {
    id: "feier",
    title: "Weihnachtsfeier",
    start: "2026-12-18T18:00",
    end: "2026-12-19T00:30"
  }
]

export default function EventCalendarLocale() {
  return (
    <EventCalendar
      events={events}
      locale="de-DE"
      labels={{
        today: "Heute",
        previous: "Zurück",
        next: "Weiter",
        view: "Ansicht",
        month: "Monat",
        week: "Woche",
        day: "Tag",
        agenda: "Liste",
        allDay: "Ganztägig",
        noEvents: "Keine Termine in diesem Monat.",
        more: (count) => `+${count} weitere`
      }}
      defaultDate="2026-12-11"
      defaultView="agenda"
      class="h-96 w-full"
    >
      <EventCalendarHeader>
        <EventCalendarToday />
        <EventCalendarPrevious />
        <EventCalendarNext />
        <EventCalendarTitle />
        <EventCalendarViews class="ms-auto" />
      </EventCalendarHeader>
      <EventCalendarContent />
    </EventCalendar>
  )
}
