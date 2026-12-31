import {
  createForm,
  Field as FormischField,
  Form,
  reset,
  type SubmitHandler
} from "@formisch/solid/v2"
import { For } from "solid-js"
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
import { Checkbox } from "~/registry/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet
} from "~/registry/ui/field"

const tasks = [
  {
    id: "push",
    label: "Push notifications"
  },
  {
    id: "email",
    label: "Email notifications"
  }
] as const

const FormSchema = v.object({
  responses: v.boolean(),
  tasks: v.pipe(
    v.array(v.string()),
    v.minLength(1, "Please select at least one notification type."),
    v.check(
      (value) => value.every((task) => tasks.some((t) => t.id === task)),
      "Invalid notification type selected."
    )
  )
})

export default function FormFormischCheckbox() {
  const form = createForm({
    schema: FormSchema,
    initialInput: {
      responses: true,
      tasks: []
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
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Manage your notification preferences.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form of={form} id="form-formisch-checkbox" onSubmit={handleSubmit}>
          <FieldGroup>
            <FormischField of={form} path={["responses"]}>
              {(field) => (
                <div>
                  <FieldSet data-invalid={!!field.errors}>
                    <FieldLegend variant="label">Responses</FieldLegend>
                    <FieldDescription>
                      Get notified for requests that take time, like research or
                      image generation.
                    </FieldDescription>
                    <FieldGroup data-slot="checkbox-group">
                      <Field orientation="horizontal">
                        <Checkbox
                          id="form-formisch-checkbox-responses"
                          checked={field.input ?? false}
                          onCheckedChange={(checked) =>
                            field.onInput(checked === true)
                          }
                          disabled
                        />
                        <FieldLabel
                          for="form-formisch-checkbox-responses"
                          class="font-normal"
                        >
                          Push notifications
                        </FieldLabel>
                      </Field>
                    </FieldGroup>
                  </FieldSet>
                  <FieldError
                    errors={field.errors?.map((message) => ({ message }))}
                  />
                </div>
              )}
            </FormischField>
            <FieldSeparator />
            <FormischField of={form} path={["tasks"]}>
              {(field) => (
                <FieldGroup>
                  <FieldSet data-invalid={!!field.errors}>
                    <FieldLegend variant="label">Tasks</FieldLegend>
                    <FieldDescription>
                      Get notified when tasks you've created have updates.
                    </FieldDescription>
                    <FieldGroup data-slot="checkbox-group">
                      <For each={tasks}>
                        {(task) => (
                          <Field
                            orientation="horizontal"
                            data-invalid={!!field.errors}
                          >
                            <Checkbox
                              id={`form-formisch-checkbox-${task.id}`}
                              aria-invalid={field.errors ? "true" : undefined}
                              checked={(field.input ?? []).includes(task.id)}
                              onCheckedChange={(checked) => {
                                const current = field.input ?? []
                                field.onInput(
                                  checked === true
                                    ? [...current, task.id]
                                    : current.filter(
                                        (value) => value !== task.id
                                      )
                                )
                              }}
                            />
                            <FieldLabel
                              for={`form-formisch-checkbox-${task.id}`}
                              class="font-normal"
                            >
                              {task.label}
                            </FieldLabel>
                          </Field>
                        )}
                      </For>
                    </FieldGroup>
                  </FieldSet>
                  <FieldError
                    errors={field.errors?.map((message) => ({ message }))}
                  />
                </FieldGroup>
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
          <Button type="submit" form="form-formisch-checkbox">
            Save
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
