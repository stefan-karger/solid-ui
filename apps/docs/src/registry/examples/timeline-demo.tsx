import { For } from "solid-js"

import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle
} from "~/registry/ui/timeline"

const events = [
  {
    title: "Deployed to production",
    dateTime: "2026-12-08T14:32",
    time: "Today, 2:32 PM",
    description: "Version 2.4.1 is live in every region."
  },
  {
    title: "Checks passed",
    dateTime: "2026-12-08T14:20",
    time: "Today, 2:20 PM",
    description: "312 tests and the bundle size budget."
  },
  {
    title: "Pull request merged",
    dateTime: "2026-12-08T13:58",
    time: "Today, 1:58 PM",
    description: "Ada merged “Cache search results” into main."
  }
]

export default function TimelineDemo() {
  return (
    <Timeline aria-label="Activity" class="max-w-sm">
      <For each={events}>
        {(event) => (
          <TimelineItem>
            <TimelineMarker />
            <TimelineConnector />
            <TimelineTitle>{event.title}</TimelineTitle>
            <TimelineTime datetime={event.dateTime}>{event.time}</TimelineTime>
            <TimelineDescription>{event.description}</TimelineDescription>
          </TimelineItem>
        )}
      </For>
    </Timeline>
  )
}
