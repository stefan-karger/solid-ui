// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger
} from "~/registry/ui/stepper"

export default function StepperIcons() {
  return (
    <Stepper
      steps={["account", "billing", "alerts"]}
      defaultValue="billing"
      class="max-w-lg"
    >
      <StepperList aria-label="Workspace setup">
        <StepperItem value="account">
          <StepperTrigger>
            <StepperIndicator>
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
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </StepperIndicator>
            <StepperContent>
              <StepperTitle>Account</StepperTitle>
            </StepperContent>
          </StepperTrigger>
          <StepperSeparator />
        </StepperItem>
        <StepperItem value="billing">
          <StepperTrigger>
            <StepperIndicator>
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
                <rect width="20" height="14" x="2" y="5" rx="2" />
                <path d="M2 10h20" />
              </svg>
            </StepperIndicator>
            <StepperContent>
              <StepperTitle>Billing</StepperTitle>
            </StepperContent>
          </StepperTrigger>
          <StepperSeparator />
        </StepperItem>
        <StepperItem value="alerts">
          <StepperTrigger>
            <StepperIndicator>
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
                <path d="M10.268 21a2 2 0 0 0 3.464 0" />
                <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
              </svg>
            </StepperIndicator>
            <StepperContent>
              <StepperTitle>Alerts</StepperTitle>
            </StepperContent>
          </StepperTrigger>
          <StepperSeparator />
        </StepperItem>
      </StepperList>
    </Stepper>
  )
}
