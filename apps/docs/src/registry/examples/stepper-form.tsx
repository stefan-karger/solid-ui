import { createSignal, Show } from "solid-js"

import { Field, FieldError, FieldLabel } from "~/registry/ui/field"
import { Input } from "~/registry/ui/input"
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

export default function StepperForm() {
  const [email, setEmail] = createSignal("")
  const [error, setError] = createSignal(false)
  const valid = () => /^\S+@\S+\.\S+$/.test(email())

  return (
    <Stepper
      aria-label="Sign up"
      class="max-w-md"
      onValueChange={(value, details) => {
        // Moving forward from the account step needs a valid email.
        if (
          value !== "account" &&
          !valid() &&
          details.reason !== "previous-press"
        ) {
          details.cancel()
          setError(true)
        }
      }}
    >
      <StepperList>
        <StepperItem value="account">
          <StepperTrigger>
            <StepperIndicator />
          </StepperTrigger>
          <StepperContent>
            <StepperTitle>Account</StepperTitle>
          </StepperContent>
          <StepperSeparator />
        </StepperItem>
        <StepperItem value="profile">
          <StepperTrigger>
            <StepperIndicator />
          </StepperTrigger>
          <StepperContent>
            <StepperTitle>Profile</StepperTitle>
          </StepperContent>
        </StepperItem>
      </StepperList>
      <StepperPanel value="account" keepMounted>
        <Field data-invalid={error() || undefined}>
          <FieldLabel for="stepper-form-email">Email</FieldLabel>
          <Input
            id="stepper-form-email"
            type="email"
            placeholder="you@example.com"
            aria-invalid={error() ? "true" : undefined}
            value={email()}
            onValueChange={(value) => {
              setEmail(value)
              setError(false)
            }}
          />
          <Show when={error()}>
            <FieldError>Enter a valid email to continue.</FieldError>
          </Show>
        </Field>
      </StepperPanel>
      <StepperPanel
        value="profile"
        class="rounded-lg border p-6 text-center text-sm text-muted-foreground"
      >
        Signed up as {email()}.
      </StepperPanel>
      <div class="flex justify-between">
        <StepperPrevious />
        <StepperNext />
      </div>
    </Stepper>
  )
}
