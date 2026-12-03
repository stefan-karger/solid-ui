// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import {
  createForm,
  FieldArray,
  Field as FormischField,
  Form,
  insert,
  remove,
  reset,
  type SubmitHandler
} from "@formisch/solid/v2"
import { For, Show } from "solid-js"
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
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet
} from "~/registry/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from "~/registry/ui/input-group"

const FormSchema = v.object({
  emails: v.pipe(
    v.array(
      v.object({
        address: v.pipe(
          v.string(),
          v.nonEmpty("Enter an email address."),
          v.email("Enter a valid email address.")
        )
      })
    ),
    v.minLength(1, "Add at least one email address."),
    v.maxLength(5, "You can add up to 5 email addresses.")
  )
})

export default function FormFormischArray() {
  const form = createForm({
    schema: FormSchema,
    initialInput: {
      emails: [{ address: "" }, { address: "" }]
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
      <CardHeader class="border-b">
        <CardTitle>Contact Emails</CardTitle>
        <CardDescription>Manage your contact email addresses.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form of={form} id="form-formisch-array" onSubmit={handleSubmit}>
          <FieldArray of={form} path={["emails"]}>
            {(fieldArray) => (
              <FieldSet class="gap-4">
                <FieldLegend variant="label">Email Addresses</FieldLegend>
                <FieldDescription>
                  Add up to 5 email addresses where we can contact you.
                </FieldDescription>
                <FieldGroup class="gap-4">
                  <For each={fieldArray.items}>
                    {(_item, index) => (
                      <FormischField
                        of={form}
                        path={["emails", index(), "address"]}
                      >
                        {(field) => (
                          <Field
                            orientation="horizontal"
                            data-invalid={!!field.errors}
                          >
                            <FieldContent>
                              <InputGroup>
                                <InputGroupInput
                                  {...field.props}
                                  id={`form-formisch-array-email-${index()}`}
                                  aria-label={`Email address ${index() + 1}`}
                                  value={field.input ?? ""}
                                  onValueChange={field.onInput}
                                  aria-invalid={
                                    field.errors ? "true" : undefined
                                  }
                                  placeholder="name@example.com"
                                  type="email"
                                  autocomplete="email"
                                />
                                <Show when={fieldArray.items.length > 1}>
                                  <InputGroupAddon align="inline-end">
                                    <InputGroupButton
                                      type="button"
                                      variant="ghost"
                                      size="icon-xs"
                                      onClick={() =>
                                        remove(form, {
                                          path: ["emails"],
                                          at: index()
                                        })
                                      }
                                      aria-label={`Remove email ${index() + 1}`}
                                    >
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
                                        <path d="M18 6 6 18" />
                                        <path d="m6 6 12 12" />
                                      </svg>
                                    </InputGroupButton>
                                  </InputGroupAddon>
                                </Show>
                              </InputGroup>
                              <FieldError
                                errors={field.errors?.map((message) => ({
                                  message
                                }))}
                              />
                            </FieldContent>
                          </Field>
                        )}
                      </FormischField>
                    )}
                  </For>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      insert(form, {
                        path: ["emails"],
                        initialInput: { address: "" }
                      })
                    }
                    disabled={fieldArray.items.length >= 5}
                  >
                    Add Email Address
                  </Button>
                </FieldGroup>
                <FieldError
                  errors={fieldArray.errors?.map((message) => ({ message }))}
                />
              </FieldSet>
            )}
          </FieldArray>
        </Form>
      </CardContent>
      <CardFooter class="border-t">
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={() => reset(form)}>
            Reset
          </Button>
          <Button type="submit" form="form-formisch-array">
            Save
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
