import { For } from "solid-js"

import { Avatar, AvatarFallback } from "~/registry/ui/avatar"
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
    name: "Ada Lovelace",
    initials: "AL",
    action: "approved the design",
    dateTime: "2026-12-08T11:20",
    time: "20 minutes ago",
    comment: "Looks great. Ship it once the copy is final."
  },
  {
    name: "Grace Hopper",
    initials: "GH",
    action: "left a comment",
    dateTime: "2026-12-08T10:05",
    time: "2 hours ago",
    comment: "Can we try a shorter headline on mobile?"
  },
  {
    name: "Alan Turing",
    initials: "AT",
    action: "shared the file",
    dateTime: "2026-12-07T16:45",
    time: "Yesterday"
  }
]

export default function TimelineAvatar() {
  return (
    <Timeline aria-label="Comments and changes" class="max-w-sm">
      <For each={events}>
        {(event) => (
          <TimelineItem>
            <TimelineMarker>
              <Avatar>
                <AvatarFallback class="text-xs">
                  {event.initials}
                </AvatarFallback>
              </Avatar>
            </TimelineMarker>
            <TimelineConnector />
            <TimelineTitle>
              {event.name}{" "}
              <span class="font-normal text-muted-foreground">
                {event.action}
              </span>
            </TimelineTitle>
            <TimelineTime datetime={event.dateTime}>{event.time}</TimelineTime>
            {event.comment && (
              <TimelineDescription>{event.comment}</TimelineDescription>
            )}
          </TimelineItem>
        )}
      </For>
    </Timeline>
  )
}
