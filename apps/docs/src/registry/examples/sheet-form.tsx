import { createSignal } from "solid-js"

import { Button } from "~/registry/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel
} from "~/registry/ui/field"
import { Input } from "~/registry/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "~/registry/ui/sheet"
import { Textarea } from "~/registry/ui/textarea"

export default function SheetForm() {
  const [open, setOpen] = createSignal(false)

  return (
    <Sheet open={open()} onOpenChange={setOpen}>
      <SheetTrigger
        render={(partProps) => <Button {...partProps} variant="outline" />}
      >
        Edit customer
      </SheetTrigger>
      <SheetContent class="gap-0">
        <SheetHeader class="border-b">
          <SheetTitle>Edit customer</SheetTitle>
          <SheetDescription>
            Invoices use these details from now on.
          </SheetDescription>
        </SheetHeader>
        <form
          class="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault()
            setOpen(false)
          }}
        >
          <FieldGroup class="flex-1 overflow-y-auto overscroll-contain p-4">
            <Field>
              <FieldLabel for="sheet-form-company">Company</FieldLabel>
              <Input
                id="sheet-form-company"
                name="company"
                required
                defaultValue="Acme Inc."
              />
            </Field>
            <Field>
              <FieldLabel for="sheet-form-email">Billing email</FieldLabel>
              <Input
                id="sheet-form-email"
                name="email"
                type="email"
                required
                defaultValue="billing@example.com"
              />
              <FieldDescription>Receipts go to this address.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel for="sheet-form-street">Street</FieldLabel>
              <Input id="sheet-form-street" name="street" />
            </Field>
            <Field>
              <FieldLabel for="sheet-form-city">City</FieldLabel>
              <Input id="sheet-form-city" name="city" />
            </Field>
            <Field>
              <FieldLabel for="sheet-form-postal">Postal code</FieldLabel>
              <Input id="sheet-form-postal" name="postal" />
            </Field>
            <Field>
              <FieldLabel for="sheet-form-tax">Tax ID</FieldLabel>
              <Input id="sheet-form-tax" name="tax" />
            </Field>
            <Field>
              <FieldLabel for="sheet-form-notes">Notes</FieldLabel>
              <Textarea id="sheet-form-notes" name="notes" rows={5} />
            </Field>
          </FieldGroup>
          <SheetFooter class="flex-row justify-end border-t">
            <SheetClose
              render={(partProps) => (
                <Button {...partProps} type="button" variant="outline" />
              )}
            >
              Cancel
            </SheetClose>
            <Button type="submit">Save</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
