import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadLine
} from "~/registry/ui/signature-pad"

const signature =
  "M124 54C126 38 112 32 100 36S80 56 90 72S112 96 98 112S62 126 48 108M108 116C124 102 138 76 145 54C136 78 124 106 129 116S152 112 162 102S180 84 170 84S152 102 157 113S182 112 194 88S222 38 214 34S198 62 191 92S172 150 178 151S190 132 191 118S206 110 216 101S232 90 238 88C226 82 212 92 210 105S220 121 229 110S241 95 245 87C239 102 235 117 243 117S260 103 269 87C265 99 260 110 257 119C264 104 277 85 285 88S280 107 284 115S304 112 316 106S344 99 358 98M120 78C134 76 150 72 164 67"

export default function SignaturePadReadOnly() {
  return (
    <SignaturePad
      aria-label="Saved signature"
      class="max-w-sm"
      readOnly
      defaultValue={signature}
    >
      <SignaturePadArea>
        <SignaturePadLine />
      </SignaturePadArea>
    </SignaturePad>
  )
}
