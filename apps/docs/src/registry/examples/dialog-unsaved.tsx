import { createSignal } from "solid-js"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "~/registry/ui/alert-dialog"
import { Button } from "~/registry/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "~/registry/ui/dialog"
import { Field, FieldLabel } from "~/registry/ui/field"
import { Textarea } from "~/registry/ui/textarea"

export default function DialogUnsaved() {
  const [open, setOpen] = createSignal(false)
  const [asking, setAsking] = createSignal(false)
  const [text, setText] = createSignal("")

  const close = () => {
    setAsking(false)
    setOpen(false)
    setText("")
  }

  return (
    <Dialog
      open={open()}
      onOpenChange={(next, details) => {
        if (!next && text()) {
          details.cancel()
          setAsking(true)
        } else setOpen(next)
      }}
    >
      <DialogTrigger
        render={(partProps) => <Button {...partProps} variant="outline" />}
      >
        Write feedback
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send feedback</DialogTitle>
          <DialogDescription>Tell us what we can do better.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel for="dialog-unsaved-text">Feedback</FieldLabel>
          <Textarea
            id="dialog-unsaved-text"
            rows={4}
            value={text()}
            onInput={(event) => setText(event.currentTarget.value)}
          />
        </Field>
        <DialogFooter>
          <Button disabled={!text()} onClick={close}>
            Send
          </Button>
        </DialogFooter>
        <AlertDialog open={asking()} onOpenChange={setAsking}>
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>Discard your feedback?</AlertDialogTitle>
              <AlertDialogDescription>
                What you wrote will be lost.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep writing</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={close}>
                Discard
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  )
}
