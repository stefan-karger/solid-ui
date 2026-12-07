import { createSignal } from "solid-js"

import { Button } from "~/registry/ui/button"
import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadLine
} from "~/registry/ui/signature-pad"

function toPng(signature: string) {
  const scale = 3
  const canvas = document.createElement("canvas")
  canvas.width = 400 * scale
  canvas.height = 160 * scale
  const context = canvas.getContext("2d")!
  context.scale(scale, scale)
  context.lineWidth = 2.5
  context.lineCap = "round"
  context.lineJoin = "round"
  context.stroke(new Path2D(signature))
  return canvas.toDataURL("image/png")
}

export default function SignaturePadExport() {
  const [signature, setSignature] = createSignal("")

  const download = () => {
    const link = document.createElement("a")
    link.href = toPng(signature())
    link.download = "signature.png"
    link.click()
  }

  return (
    <SignaturePad
      aria-label="Signature"
      class="max-w-sm"
      value={signature()}
      onValueChange={setSignature}
    >
      <SignaturePadArea>
        <SignaturePadLine />
      </SignaturePadArea>
      <div class="flex justify-end gap-2">
        <SignaturePadClear variant="outline" />
        <Button size="sm" disabled={!signature()} onClick={download}>
          Download PNG
        </Button>
      </div>
    </SignaturePad>
  )
}
