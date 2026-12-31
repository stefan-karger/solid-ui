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

const releases = [
  {
    version: "Version 3.0",
    dateTime: "2026-11-24",
    date: "Nov 24, 2026",
    notes: "A new editor and shared folders."
  },
  {
    version: "Version 2.9",
    dateTime: "2026-09-15",
    date: "Sep 15, 2026",
    notes: "Comments, mentions and a faster search."
  },
  {
    version: "Version 2.8",
    dateTime: "2026-06-02",
    date: "Jun 2, 2026",
    notes: "Dark mode on every screen."
  }
]

export default function TimelineDates() {
  return (
    <Timeline aria-label="Releases" class="max-w-md ps-28">
      <For each={releases}>
        {(release) => (
          <TimelineItem>
            <TimelineMarker />
            <TimelineConnector />
            <TimelineTime
              datetime={release.dateTime}
              class="absolute end-full top-0 me-4 whitespace-nowrap"
            >
              {release.date}
            </TimelineTime>
            <TimelineTitle>{release.version}</TimelineTitle>
            <TimelineDescription>{release.notes}</TimelineDescription>
          </TimelineItem>
        )}
      </For>
    </Timeline>
  )
}
