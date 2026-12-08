// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import {
  Timeline,
  TimelineConnector,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle
} from "~/registry/ui/timeline"

export default function TimelineIcon() {
  return (
    <Timeline aria-label="Package" class="max-w-xs">
      <TimelineItem status="complete">
        <TimelineMarker>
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
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>Packed</TimelineTitle>
        <TimelineTime datetime="2026-12-07T09:15">
          Yesterday, 9:15 AM
        </TimelineTime>
      </TimelineItem>
      <TimelineItem status="current">
        <TimelineMarker>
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
            <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
            <path d="M15 18H9" />
            <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
            <circle cx="17" cy="18" r="2" />
            <circle cx="7" cy="18" r="2" />
          </svg>
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>On its way</TimelineTitle>
        <TimelineTime datetime="2026-12-08T08:40">Today, 8:40 AM</TimelineTime>
      </TimelineItem>
      <TimelineItem status="upcoming">
        <TimelineMarker>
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
            <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
            <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          </svg>
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>Delivered</TimelineTitle>
        <TimelineTime datetime="2026-12-09">Expected tomorrow</TimelineTime>
      </TimelineItem>
    </Timeline>
  )
}
