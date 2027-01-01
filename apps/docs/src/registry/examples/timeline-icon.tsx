import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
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
          <IconPlaceholder lucide="CheckIcon" solar="CheckIcon" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>Packed</TimelineTitle>
        <TimelineTime datetime="2026-12-07T09:15">
          Yesterday, 9:15 AM
        </TimelineTime>
      </TimelineItem>
      <TimelineItem status="current">
        <TimelineMarker>
          <IconPlaceholder lucide="TruckIcon" solar="TruckIcon" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>On its way</TimelineTitle>
        <TimelineTime datetime="2026-12-08T08:40">Today, 8:40 AM</TimelineTime>
      </TimelineItem>
      <TimelineItem status="upcoming">
        <TimelineMarker>
          <IconPlaceholder lucide="HouseIcon" solar="Home2Icon" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>Delivered</TimelineTitle>
        <TimelineTime datetime="2026-12-09">Expected tomorrow</TimelineTime>
      </TimelineItem>
    </Timeline>
  )
}
