import { createSignal } from "solid-js"

import { Field, FieldLabel } from "~/registry/ui/field"
import { Input } from "~/registry/ui/input"
import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadLine
} from "~/registry/ui/signature-pad"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/registry/ui/tabs"

export default function SignaturePadType() {
  const [signature, setSignature] = createSignal("")
  const [name, setName] = createSignal("")

  return (
    <Tabs defaultValue="draw" class="w-full max-w-sm">
      <TabsList aria-label="How to sign">
        <TabsTrigger value="draw">Draw</TabsTrigger>
        <TabsTrigger value="type">Type</TabsTrigger>
      </TabsList>
      <TabsContent value="draw">
        <SignaturePad value={signature()} onValueChange={setSignature}>
          <SignaturePadArea>
            <SignaturePadLine />
            <SignaturePadClear class="absolute end-1.5 top-1.5" />
          </SignaturePadArea>
        </SignaturePad>
      </TabsContent>
      <TabsContent value="type">
        <Field>
          <FieldLabel for="typed-signature">Full name</FieldLabel>
          <Input
            id="typed-signature"
            autocomplete="name"
            value={name()}
            onValueChange={(next) => setName(next)}
          />
          <p
            aria-hidden="true"
            class="h-16 truncate border-b border-dashed text-center font-[cursive] text-3xl leading-16"
          >
            {name()}
          </p>
        </Field>
      </TabsContent>
    </Tabs>
  )
}
