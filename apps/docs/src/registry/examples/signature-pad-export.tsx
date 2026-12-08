import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadExport,
  SignaturePadLine
} from "~/registry/ui/signature-pad"

export default function SignaturePadExportExample() {
  return (
    <SignaturePad class="max-w-sm">
      <SignaturePadArea>
        <SignaturePadLine />
        <SignaturePadClear class="absolute end-1.5 top-1.5" />
      </SignaturePadArea>
      <div
        role="group"
        aria-label="Export as"
        class="flex items-center gap-2 text-sm"
      >
        <span aria-hidden="true" class="me-auto text-muted-foreground">
          Export as
        </span>
        <SignaturePadExport format="png" />
        <SignaturePadExport format="jpeg" />
        <SignaturePadExport format="svg" />
        <SignaturePadExport format="path" />
      </div>
    </SignaturePad>
  )
}
