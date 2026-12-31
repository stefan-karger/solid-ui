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
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel
} from "~/registry/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from "~/registry/ui/select"

const spokenLanguages = [
  { label: "English", value: "en" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
  { label: "German", value: "de" },
  { label: "Italian", value: "it" },
  { label: "Chinese", value: "zh" },
  { label: "Japanese", value: "ja" }
] as const

const FormSchema = v.object({
  language: v.pipe(
    v.string(),
    v.minLength(1, "Please select your spoken language."),
    v.check(
      (value) => value !== "auto",
      "Auto-detection is not allowed. Please select a specific language."
    )
  )
})

export default function FormFormischSelect() {
  const form = createForm({
    schema: FormSchema,
    initialInput: {
      language: ""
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
    <Card class="w-full sm:max-w-lg">
      <CardHeader>
        <CardTitle>Language Preferences</CardTitle>
        <CardDescription>
          Select your preferred spoken language.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form of={form} id="form-formisch-select" onSubmit={handleSubmit}>
          <FieldGroup>
            <FormischField of={form} path={["language"]}>
              {(field) => (
                <Field orientation="responsive" data-invalid={!!field.errors}>
                  <FieldContent>
                    <FieldLabel for="form-formisch-select-language">
                      Spoken Language
                    </FieldLabel>
                    <FieldDescription>
                      For best results, select the language you speak.
                    </FieldDescription>
                    <FieldError
                      errors={field.errors?.map((message) => ({ message }))}
                    />
                  </FieldContent>
                  <Select
                    value={field.input || null}
                    onValueChange={(value) => field.onInput(value ?? "")}
                    placeholder="Select"
                  >
                    <SelectTrigger
                      id="form-formisch-select-language"
                      aria-invalid={field.errors ? "true" : undefined}
                      class="min-w-[120px]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger>
                      <SelectItem value="auto">Auto</SelectItem>
                      <SelectSeparator />
                      <For each={spokenLanguages}>
                        {(language) => (
                          <SelectItem value={language.value}>
                            {language.label}
                          </SelectItem>
                        )}
                      </For>
                    </SelectContent>
                  </Select>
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
          <Button type="submit" form="form-formisch-select">
            Save
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
