import { For } from "solid-js"

import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger
} from "~/registry/ui/stepper"

const steps = [
  { value: "details", title: "Details", description: "Name and date" },
  { value: "guests", title: "Guests", description: "Who to invite" },
  { value: "send", title: "Send", description: "Review and send" }
]

export default function StepperLabels() {
  return (
    <Stepper aria-label="New event" defaultValue="guests" class="max-w-lg">
      <StepperList>
        <For each={steps}>
          {(step) => (
            <StepperItem
              value={step.value}
              class="flex-1 flex-col gap-y-2 text-center"
            >
              <StepperTrigger>
                <StepperIndicator />
              </StepperTrigger>
              <div class="flex flex-col gap-0.5">
                <StepperTitle>{step.title}</StepperTitle>
                <StepperDescription>{step.description}</StepperDescription>
              </div>
              <StepperSeparator class="absolute start-[calc(50%+var(--stepper-size)/2)] top-[calc(var(--stepper-size)/2)] mx-3 w-[calc(100%-var(--stepper-size)-1.5rem)]" />
            </StepperItem>
          )}
        </For>
      </StepperList>
    </Stepper>
  )
}
