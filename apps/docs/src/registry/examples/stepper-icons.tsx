import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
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
              <IconPlaceholder lucide="UserIcon" solar="UserIcon" />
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
              <IconPlaceholder lucide="CreditCardIcon" solar="CardIcon" />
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
              <IconPlaceholder lucide="BellIcon" solar="BellIcon" />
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
