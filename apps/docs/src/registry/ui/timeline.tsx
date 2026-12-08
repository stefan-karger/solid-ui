import type { ComponentProps } from "@solidjs/web"
import {
  Timeline as SdkTimeline,
  TimelineConnector as SdkTimelineConnector,
  TimelineDescription as SdkTimelineDescription,
  TimelineItem as SdkTimelineItem,
  TimelineMarker as SdkTimelineMarker,
  TimelineTime as SdkTimelineTime,
  TimelineTitle as SdkTimelineTitle
} from "@ui-sdk/solid/timeline"

import { cn } from "~/lib/utils"

type WithClass<T> = Omit<T, "class"> & { class?: string }

type TimelineProps = WithClass<ComponentProps<typeof SdkTimeline>>

const Timeline = (props: TimelineProps) => (
  <SdkTimeline
    {...props}
    class={cn(
      "cn-timeline flex w-full min-w-0 data-[orientation=vertical]:flex-col data-[orientation=vertical]:gap-(--timeline-gap)",
      props.class
    )}
  />
)

type TimelineItemProps = WithClass<ComponentProps<typeof SdkTimelineItem>>

const TimelineItem = (props: TimelineItemProps) => (
  <SdkTimelineItem
    {...props}
    class={cn(
      "group/timeline-item cn-timeline-item relative flex min-w-0 flex-col data-[orientation=horizontal]:flex-1 data-[orientation=horizontal]:items-center data-[orientation=horizontal]:text-center data-[orientation=vertical]:ps-[calc(var(--timeline-marker)+--spacing(2))] data-[orientation=vertical]:pt-[calc((var(--timeline-marker)-1.25rem)/2)]",
      props.class
    )}
  />
)

type TimelineMarkerProps = WithClass<ComponentProps<typeof SdkTimelineMarker>>

const TimelineMarker = (props: TimelineMarkerProps) => (
  <SdkTimelineMarker
    {...props}
    class={cn(
      "cn-timeline-marker flex size-(--timeline-marker) items-center justify-center text-muted-foreground not-empty:border not-empty:bg-background empty:before:size-2.5 empty:before:bg-primary has-data-[slot=avatar]:border-0 data-complete:not-empty:border-primary data-complete:not-empty:bg-primary data-complete:not-empty:text-primary-foreground data-current:not-empty:border-primary data-current:not-empty:bg-primary data-current:not-empty:text-primary-foreground data-current:not-empty:ring-3 data-current:not-empty:ring-primary/20 data-current:empty:before:ring-3 data-current:empty:before:ring-primary/20 data-upcoming:empty:before:bg-border data-[orientation=horizontal]:mb-1 data-[orientation=vertical]:absolute data-[orientation=vertical]:start-0 data-[orientation=vertical]:top-0 [&_[data-slot=avatar]]:size-full [&_svg]:pointer-events-none [&_svg]:shrink-0",
      props.class
    )}
  />
)

type TimelineConnectorProps = WithClass<
  ComponentProps<typeof SdkTimelineConnector>
>

const TimelineConnector = (props: TimelineConnectorProps) => (
  <SdkTimelineConnector
    {...props}
    class={cn(
      "cn-timeline-connector absolute bg-border group-last/timeline-item:hidden data-complete:bg-primary data-[orientation=horizontal]:start-[calc(50%+var(--timeline-marker)/2)] data-[orientation=horizontal]:end-[calc(var(--timeline-marker)/2-50%)] data-[orientation=horizontal]:top-[calc(var(--timeline-marker)/2)] data-[orientation=horizontal]:mx-1 data-[orientation=horizontal]:h-px data-[orientation=vertical]:start-[calc(var(--timeline-marker)/2)] data-[orientation=vertical]:top-(--timeline-marker) data-[orientation=vertical]:-bottom-(--timeline-gap) data-[orientation=vertical]:my-1 data-[orientation=vertical]:w-px",
      props.class
    )}
  />
)

type TimelineTitleProps = WithClass<ComponentProps<typeof SdkTimelineTitle>>

const TimelineTitle = (props: TimelineTitleProps) => (
  <SdkTimelineTitle
    {...props}
    class={cn(
      "cn-timeline-title leading-5 data-upcoming:text-muted-foreground",
      props.class
    )}
  />
)

type TimelineTimeProps = WithClass<ComponentProps<typeof SdkTimelineTime>>

const TimelineTime = (props: TimelineTimeProps) => (
  <SdkTimelineTime
    {...props}
    class={cn("cn-timeline-time leading-5 text-muted-foreground", props.class)}
  />
)

type TimelineDescriptionProps = WithClass<
  ComponentProps<typeof SdkTimelineDescription>
>

const TimelineDescription = (props: TimelineDescriptionProps) => (
  <SdkTimelineDescription
    {...props}
    class={cn("cn-timeline-description text-muted-foreground", props.class)}
  />
)

export { createTimelineController } from "@ui-sdk/solid/timeline"
export {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  type TimelineConnectorProps,
  type TimelineDescriptionProps,
  type TimelineItemProps,
  type TimelineMarkerProps,
  type TimelineProps,
  type TimelineTimeProps,
  type TimelineTitleProps
}
