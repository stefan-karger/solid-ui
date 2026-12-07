import { Input } from "~/registry/ui/input"
import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadLine
} from "~/registry/ui/signature-pad"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/registry/ui/tabs"

export default function SignaturePadTyped() {
  return (
    <Tabs defaultValue="draw" class="w-full max-w-sm">
      <TabsList>
        <TabsTrigger value="draw">Draw</TabsTrigger>
        <TabsTrigger value="type">Type</TabsTrigger>
      </TabsList>
      <TabsContent value="draw">
        <SignaturePad aria-label="Signature">
          <SignaturePadArea>
            <SignaturePadLine />
            <SignaturePadClear class="absolute end-1.5 top-1.5" />
          </SignaturePadArea>
        </SignaturePad>
      </TabsContent>
      <TabsContent value="type">
        <Input
          aria-label="Type your full name to sign"
          autocomplete="name"
          placeholder="Your full name"
        />
      </TabsContent>
    </Tabs>
  )
}
