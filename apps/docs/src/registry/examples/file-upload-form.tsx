// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import {
  createForm,
  Field as FormischField,
  Form,
  reset,
  type SubmitHandler
} from "@formisch/solid/v2"
import { toast } from "solid-sonner"
import * as v from "valibot"

import {
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle
} from "~/registry/ui/attachment"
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
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "~/registry/ui/empty"
import { Field, FieldError, FieldLabel } from "~/registry/ui/field"
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemRemove,
  FileUploadList,
  FileUploadTrigger,
  formatFileSize
} from "~/registry/ui/file-upload"

const FormSchema = v.object({
  documents: v.pipe(
    v.array(v.file()),
    v.minLength(1, "Add at least one document.")
  )
})

export default function FileUploadForm() {
  const form = createForm({
    schema: FormSchema,
    initialInput: { documents: [] }
  })

  const handleSubmit: SubmitHandler<typeof FormSchema> = ({ documents }) => {
    toast("You submitted the following values:", {
      description: () => (
        <pre class="mt-2 w-[320px] overflow-x-auto rounded-md bg-muted p-4 text-foreground">
          <code>
            {JSON.stringify(
              { documents: documents.map((file) => file.name) },
              null,
              2
            )}
          </code>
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
        <CardTitle>Proof of Address</CardTitle>
        <CardDescription>
          A utility bill or bank statement from the last 3 months.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form of={form} id="file-upload-form" onSubmit={handleSubmit}>
          <FormischField of={form} path={["documents"]}>
            {(field) => (
              <Field data-invalid={!!field.errors}>
                <FieldLabel for="file-upload-form-documents">
                  Documents
                </FieldLabel>
                <FileUpload
                  multiple
                  accept={["image/*", ".pdf"]}
                  value={field.input ?? []}
                  onValueChange={(files) => field.onInput([...files])}
                >
                  <FileUploadDropzone>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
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
                          <path d="M12 3v12" />
                          <path d="m17 8-5-5-5 5" />
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        </svg>
                      </EmptyMedia>
                      <EmptyTitle>Drop documents here</EmptyTitle>
                      <EmptyDescription>PDFs or images.</EmptyDescription>
                    </EmptyHeader>
                    <FileUploadTrigger
                      id="file-upload-form-documents"
                      size="sm"
                      aria-invalid={field.errors ? "true" : undefined}
                    >
                      Browse Files
                    </FileUploadTrigger>
                  </FileUploadDropzone>
                  <FileUploadList aria-label="Documents">
                    <FileUploadItem>
                      {(item) => (
                        <>
                          <AttachmentMedia>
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
                              <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
                              <path d="M14 2v5a1 1 0 0 0 1 1h5" />
                            </svg>
                          </AttachmentMedia>
                          <AttachmentContent>
                            <AttachmentTitle>{item.file.name}</AttachmentTitle>
                            <AttachmentDescription>
                              {formatFileSize(item.file.size)}
                            </AttachmentDescription>
                          </AttachmentContent>
                          <AttachmentActions>
                            <FileUploadItemRemove />
                          </AttachmentActions>
                        </>
                      )}
                    </FileUploadItem>
                  </FileUploadList>
                </FileUpload>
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
          <Button type="submit" form="file-upload-form">
            Submit
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
