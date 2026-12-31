import { For } from "solid-js"

import {
  Timeline,
  TimelineConnector,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle
} from "~/registry/ui/timeline"

const events = [
  {
    status: "complete",
    title: "Ordered",
    dateTime: "2026-12-06",
    time: "December 6"
  },
  {
    status: "complete",
    title: "Shipped",
    dateTime: "2026-12-07",
    time: "December 7"
  },
  {
    status: "current",
    title: "Out for delivery",
    dateTime: "2026-12-08",
    time: "Today"
  },
  {
    status: "upcoming",
    title: "Delivered",
    dateTime: "2026-12-08T18:00",
    time: "Expected by 6 PM"
  }
] as const

export default function TimelineStatus() {
  return (
    <Timeline aria-label="Order status" class="max-w-xs">
      <For each={events}>
        {(event) => (
          <TimelineItem status={event.status}>
            <TimelineMarker />
            <TimelineConnector />
            <TimelineTitle>{event.title}</TimelineTitle>
            <TimelineTime datetime={event.dateTime}>{event.time}</TimelineTime>
          </TimelineItem>
        )}
      </For>
    </Timeline>
  )
}
