import { For } from "solid-js"

import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger
} from "~/registry/ui/stepper"

const steps = [
  { value: "cart", title: "Cart", text: "Check the items in your order." },
  { value: "shipping", title: "Shipping", text: "Choose where we send it." },
  { value: "payment", title: "Payment", text: "Pay by card or invoice." }
]

export default function StepperDemo() {
  return (
    <Stepper
      steps={steps.map((step) => step.value)}
      defaultValue="shipping"
      class="max-w-lg"
    >
      <StepperList aria-label="Checkout">
        <For each={steps}>
          {(step) => (
            <StepperItem value={step.value}>
              <StepperTrigger>
                <StepperIndicator />
                <StepperContent>
                  <StepperTitle>{step.title}</StepperTitle>
                </StepperContent>
              </StepperTrigger>
              <StepperSeparator />
            </StepperItem>
          )}
        </For>
      </StepperList>
      <For each={steps}>
        {(step) => (
          <StepperPanel
            value={step.value}
            class="flex min-h-32 items-center justify-center rounded-lg border p-6 text-center text-sm text-muted-foreground"
          >
            {step.text}
          </StepperPanel>
        )}
      </For>
      <div class="flex justify-between">
        <StepperPrevious />
        <StepperNext />
      </div>
    </Stepper>
  )
}
