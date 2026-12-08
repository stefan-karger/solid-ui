import {
  createForm,
  Field as FormischField,
  Form,
  getInput,
  type SubmitHandler
} from "@formisch/solid/v2"
import { createSignal, For } from "solid-js"
import { toast } from "solid-sonner"
import * as v from "valibot"

import { Button } from "~/registry/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "~/registry/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "~/registry/ui/field"
import { Input } from "~/registry/ui/input"
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger
} from "~/registry/ui/stepper"

const AccountSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty("Enter your name.")),
  email: v.pipe(v.string(), v.email("Enter a valid email address."))
})

const CompanySchema = v.object({
  company: v.pipe(v.string(), v.nonEmpty("Enter your company."))
})

const steps = [
  { value: "account", title: "Account" },
  { value: "company", title: "Company" }
]

export default function StepperForm() {
  const [step, setStep] = createSignal("account")
  const account = createForm({
    schema: AccountSchema,
    initialInput: { name: "", email: "" }
  })
  const company = createForm({
    schema: CompanySchema,
    initialInput: { company: "" }
  })

  const handleSubmit: SubmitHandler<typeof CompanySchema> = (output) => {
    const values = { ...getInput(account), ...output }
    toast("You submitted the following values:", {
      description: () => (
        <pre class="mt-2 w-[320px] overflow-x-auto rounded-md bg-muted p-4 text-foreground">
          <code>{JSON.stringify(values, null, 2)}</code>
        </pre>
      ),
      position: "bottom-right",
      classNames: {
        content: "flex flex-col gap-2"
      },
      style: {
        "--border-radius": "calc(var(--radius) + 4px)"
      }
    })
  }

  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Create Your Workspace</CardTitle>
        <CardDescription>It takes less than a minute.</CardDescription>
      </CardHeader>
      <CardContent>
        <Stepper
          steps={steps.map((item) => item.value)}
          value={step()}
          onValueChange={(value) => setStep(value)}
          linear
        >
          <StepperList aria-label="Create your workspace">
            <For each={steps}>
              {(item) => (
                <StepperItem value={item.value}>
                  <StepperTrigger>
                    <StepperIndicator />
                    <StepperContent>
                      <StepperTitle>{item.title}</StepperTitle>
                    </StepperContent>
                  </StepperTrigger>
                  <StepperSeparator />
                </StepperItem>
              )}
            </For>
          </StepperList>
          <StepperPanel value="account">
            <Form
              of={account}
              onSubmit={() => {
                setStep("company")
              }}
            >
              <FieldGroup>
                <FormischField of={account} path={["name"]}>
                  {(field) => (
                    <Field data-invalid={!!field.errors}>
                      <FieldLabel for="stepper-form-name">Name</FieldLabel>
                      <Input
                        {...field.props}
                        id="stepper-form-name"
                        type="text"
                        value={field.input ?? ""}
                        onValueChange={field.onInput}
                        aria-invalid={field.errors ? "true" : undefined}
                        autocomplete="name"
                      />
                      <FieldError
                        errors={field.errors?.map((message) => ({ message }))}
                      />
                    </Field>
                  )}
                </FormischField>
                <FormischField of={account} path={["email"]}>
                  {(field) => (
                    <Field data-invalid={!!field.errors}>
                      <FieldLabel for="stepper-form-email">Email</FieldLabel>
                      <Input
                        {...field.props}
                        id="stepper-form-email"
                        type="email"
                        value={field.input ?? ""}
                        onValueChange={field.onInput}
                        aria-invalid={field.errors ? "true" : undefined}
                        autocomplete="email"
                      />
                      <FieldError
                        errors={field.errors?.map((message) => ({ message }))}
                      />
                    </Field>
                  )}
                </FormischField>
                <Button type="submit" class="self-end">
                  Continue
                </Button>
              </FieldGroup>
            </Form>
          </StepperPanel>
          <StepperPanel value="company">
            <Form of={company} onSubmit={handleSubmit}>
              <FieldGroup>
                <FormischField of={company} path={["company"]}>
                  {(field) => (
                    <Field data-invalid={!!field.errors}>
                      <FieldLabel for="stepper-form-company">
                        Company
                      </FieldLabel>
                      <Input
                        {...field.props}
                        id="stepper-form-company"
                        type="text"
                        value={field.input ?? ""}
                        onValueChange={field.onInput}
                        aria-invalid={field.errors ? "true" : undefined}
                        autocomplete="organization"
                      />
                      <FieldError
                        errors={field.errors?.map((message) => ({ message }))}
                      />
                    </Field>
                  )}
                </FormischField>
                <div class="flex justify-between">
                  <StepperPrevious>Back</StepperPrevious>
                  <Button type="submit">Create Workspace</Button>
                </div>
              </FieldGroup>
            </Form>
          </StepperPanel>
        </Stepper>
      </CardContent>
    </Card>
  )
}
