import { useShortcut, useShortcutHint } from "@ui-sdk/solid/shortcuts"

import { Kbd } from "~/registry/ui/kbd"
import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadLine,
  SignaturePadRedo,
  SignaturePadUndo,
  useSignaturePad
} from "~/registry/ui/signature-pad"

function Toolbar() {
  const pad = useSignaturePad()
  // Keep Ctrl+Z in a text field for the text.
  useShortcut("mod+z", () => pad.undo(), { allowInInput: false })
  useShortcut("mod+shift+z mod+y", () => pad.redo(), { allowInInput: false })
  const undoHint = useShortcutHint("mod+z")
  const redoHint = useShortcutHint("mod+shift+z mod+y")

  return (
    <div class="flex gap-2">
      <SignaturePadUndo
        variant="outline"
        aria-keyshortcuts={undoHint.ariaKeyshortcuts()}
      >
        Undo <Kbd aria-hidden="true">{undoHint.text()}</Kbd>
      </SignaturePadUndo>
      <SignaturePadRedo
        variant="outline"
        aria-keyshortcuts={redoHint.ariaKeyshortcuts()}
      >
        Redo <Kbd aria-hidden="true">{redoHint.text()}</Kbd>
      </SignaturePadRedo>
      <SignaturePadClear class="ms-auto" />
    </div>
  )
}

export default function SignaturePadUndoExample() {
  return (
    <SignaturePad class="max-w-sm">
      <SignaturePadArea>
        <SignaturePadLine />
      </SignaturePadArea>
      <Toolbar />
    </SignaturePad>
  )
}
