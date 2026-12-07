import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadLine,
  SignaturePadUndo
} from "~/registry/ui/signature-pad"

export default function SignaturePadUndoExample() {
  return (
    <SignaturePad aria-label="Signature" class="max-w-sm">
      <SignaturePadArea>
        <SignaturePadLine />
      </SignaturePadArea>
      <div class="flex justify-end gap-2">
        <SignaturePadUndo variant="outline" />
        <SignaturePadClear variant="outline" />
      </div>
    </SignaturePad>
  )
}
