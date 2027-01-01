import { For } from "solid-js"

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
    <Stepper aria-label="Setup" orientation="vertical" class="max-w-sm">
      <StepperList>
        <For each={steps}>
          {(step) => (
            <StepperItem value={step.value}>
              <StepperTrigger>
                <StepperIndicator />
              </StepperTrigger>
              <StepperContent>
                <StepperTitle>{step.title}</StepperTitle>
                <StepperDescription>{step.description}</StepperDescription>
              </StepperContent>
              <StepperSeparator />
              <StepperPanel value={step.value}>
                <p class="text-sm text-muted-foreground">{step.text}</p>
              </StepperPanel>
            </StepperItem>
          )}
        </For>
      </StepperList>
      <div class="flex gap-2 ps-[calc(var(--stepper-size)+var(--stepper-gap))]">
        <StepperPrevious size="sm" />
        <StepperNext size="sm" />
      </div>
    </Stepper>
  )
}
