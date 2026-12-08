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
    <Stepper
      steps={steps.map((step) => step.value)}
      defaultValue="guests"
      class="max-w-lg"
    >
      <StepperList aria-label="New event">
        <For each={steps}>
          {(step) => (
            <StepperItem value={step.value} class="flex-1 justify-center">
              <StepperTrigger class="flex-col text-center">
                <StepperIndicator />
                <span class="flex flex-col gap-0.5">
                  <StepperTitle>{step.title}</StepperTitle>
                  <StepperDescription>{step.description}</StepperDescription>
                </span>
              </StepperTrigger>
              <StepperSeparator class="absolute start-[calc(50%+var(--stepper-size)/2)] top-[calc(var(--stepper-size)/2)] w-[calc(100%-var(--stepper-size)-1.5rem)]" />
            </StepperItem>
          )}
        </For>
      </StepperList>
    </Stepper>
  )
}
