import { For } from "solid-js"

import {
  Timeline,
  TimelineConnector,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle
} from "~/registry/ui/timeline"

const milestones = [
  { status: "complete", title: "Alpha", dateTime: "2026-11", time: "November" },
  { status: "current", title: "Beta", dateTime: "2026-12", time: "December" },
  { status: "upcoming", title: "Launch", dateTime: "2027-01", time: "January" }
] as const

export default function TimelineHorizontal() {
  return (
    <Timeline aria-label="Roadmap" orientation="horizontal" class="max-w-lg">
      <For each={milestones}>
        {(milestone) => (
          <TimelineItem status={milestone.status}>
            <TimelineMarker />
            <TimelineConnector />
            <TimelineTitle>{milestone.title}</TimelineTitle>
            <TimelineTime datetime={milestone.dateTime}>
              {milestone.time}
            </TimelineTime>
          </TimelineItem>
        )}
      </For>
    </Timeline>
  )
}
