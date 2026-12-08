import {
  createForm,
  Field as FormischField,
  Form,
  reset,
  type SubmitHandler
} from "@formisch/solid/v2"
import { toast } from "solid-sonner"
import * as v from "valibot"

import { Button } from "~/registry/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "~/registry/ui/card"
import { Field, FieldError, FieldLabel } from "~/registry/ui/field"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput
} from "~/registry/ui/number-field"

const FormSchema = v.object({
  seats: v.pipe(
    v.nullable(v.number()),
    v.number("Enter the number of seats."),
    v.minValue(5, "The team plan starts at 5 seats.")
  )
})

export default function NumberFieldForm() {
  const form = createForm({
    schema: FormSchema,
    initialInput: {
      seats: null
    }
  })

  const handleSubmit: SubmitHandler<typeof FormSchema> = (output) => {
    toast("You submitted the following values:", {
      description: () => (
        <pre class="mt-2 w-[320px] overflow-x-auto rounded-md bg-muted p-4 text-foreground">
          <code>{JSON.stringify(output, null, 2)}</code>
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
    <Card class="w-full sm:max-w-sm">
      <CardHeader>
        <CardTitle>Team Plan</CardTitle>
        <CardDescription>You can add seats at any time.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form of={form} id="number-field-form" onSubmit={handleSubmit}>
          <FormischField of={form} path={["seats"]}>
            {(field) => (
              <Field data-invalid={!!field.errors}>
                <FieldLabel for="number-field-form-seats">Seats</FieldLabel>
                <NumberField
                  value={field.input ?? null}
                  onValueChange={(value) => field.onInput(value)}
                  min={0}
                >
                  <NumberFieldGroup>
                    <NumberFieldDecrement />
                    <NumberFieldInput
                      id="number-field-form-seats"
                      aria-invalid={field.errors ? "true" : undefined}
                    />
                    <NumberFieldIncrement />
                  </NumberFieldGroup>
                </NumberField>
                <FieldError
                  errors={field.errors?.map((message) => ({ message }))}
                />
              </Field>
            )}
          </FormischField>
        </Form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={() => reset(form)}>
            Reset
          </Button>
          <Button type="submit" form="number-field-form">
            Continue
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
