import { For, Show } from "solid-js"

import {
  Stepper,
  StepperContent,
  StepperDescription,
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
  {
    value: "install",
    title: "Install the CLI",
    description: "Takes about a minute",
    text: "Run the installer and sign in with your account."
  },
  {
    value: "connect",
    title: "Connect a repository",
    description: "GitHub or GitLab",
    text: "Pick the repository you want to deploy."
  },
  {
    value: "deploy",
    title: "Deploy",
    description: "Every push from now on",
    text: "Push to your main branch to start the first deployment."
  }
]

export default function StepperVertical() {
  return (
    <Stepper
      steps={steps.map((step) => step.value)}
      orientation="vertical"
      class="max-w-sm"
    >
      <StepperList aria-label="Setup">
        <For each={steps}>
          {(step, index) => (
            <StepperItem value={step.value}>
              <StepperTrigger>
                <StepperIndicator />
                <StepperContent>
                  <StepperTitle>{step.title}</StepperTitle>
                  <StepperDescription>{step.description}</StepperDescription>
                </StepperContent>
              </StepperTrigger>
              <StepperSeparator />
              <StepperPanel value={step.value}>
                <p class="text-sm text-muted-foreground">{step.text}</p>
                <div class="mt-4 flex gap-2">
                  <Show when={index() > 0}>
                    <StepperPrevious size="sm" />
                  </Show>
                  <Show when={index() < steps.length - 1}>
                    <StepperNext size="sm" />
                  </Show>
                </div>
              </StepperPanel>
            </StepperItem>
          )}
        </For>
      </StepperList>
    </Stepper>
  )
}
