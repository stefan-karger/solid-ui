import { For } from "solid-js"

import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperStatus,
  StepperTitle
} from "~/registry/ui/stepper"

const steps = [
  { value: "ordered", title: "Ordered", description: "Monday, 9:12 AM" },
  { value: "packed", title: "Packed", description: "Monday, 4:40 PM" },
  {
    value: "shipped",
    title: "Out for delivery",
    description: "Arrives today by 6 PM"
  },
  { value: "delivered", title: "Delivered", description: "Not yet" }
]

export default function StepperStatusDemo() {
  return (
    <Stepper
      steps={steps.map((step) => step.value)}
      value="shipped"
      orientation="vertical"
      class="max-w-xs"
    >
      <StepperList aria-label="Order status">
        <For each={steps}>
          {(step) => (
            <StepperItem value={step.value}>
              <StepperStatus>
                <StepperIndicator />
                <StepperContent>
                  <StepperTitle>{step.title}</StepperTitle>
                  <StepperDescription>{step.description}</StepperDescription>
                </StepperContent>
              </StepperStatus>
              <StepperSeparator />
            </StepperItem>
          )}
        </For>
      </StepperList>
    </Stepper>
  )
}
