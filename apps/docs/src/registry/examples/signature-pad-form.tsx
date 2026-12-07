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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle
} from "~/registry/ui/field"
import { Input } from "~/registry/ui/input"
import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadLine
} from "~/registry/ui/signature-pad"

const FormSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty("Please enter your full name.")),
  signature: v.pipe(v.string(), v.nonEmpty("Please sign the agreement."))
})

export default function SignaturePadForm() {
  const form = createForm({
    schema: FormSchema,
    initialInput: {
      name: "",
      signature: ""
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
    <Card class="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Rental Agreement</CardTitle>
        <CardDescription>Sign to accept the agreement.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form of={form} id="signature-pad-form" onSubmit={handleSubmit}>
          <FieldGroup>
            <FormischField of={form} path={["name"]}>
              {(field) => (
                <Field data-invalid={!!field.errors}>
                  <FieldLabel for="signature-pad-form-name">
                    Full Name
                  </FieldLabel>
                  <Input
                    {...field.props}
                    id="signature-pad-form-name"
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
            <FormischField of={form} path={["signature"]}>
              {(field) => (
                <Field data-invalid={!!field.errors}>
                  <FieldTitle>Signature</FieldTitle>
                  <SignaturePad
                    value={field.input ?? ""}
                    onValueChange={field.onInput}
                    aria-invalid={field.errors ? "true" : undefined}
                  >
                    <SignaturePadArea>
                      <SignaturePadLine />
                      <SignaturePadClear class="absolute end-1.5 top-1.5" />
                    </SignaturePadArea>
                  </SignaturePad>
                  <FieldError
                    errors={field.errors?.map((message) => ({ message }))}
                  />
                </Field>
              )}
            </FormischField>
          </FieldGroup>
        </Form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={() => reset(form)}>
            Reset
          </Button>
          <Button type="submit" form="signature-pad-form">
            Sign
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
