import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from "~/registry/ui/input-group"

export default function InputGroupIcon() {
  return (
    <div class="grid w-full max-w-sm gap-6">
      <InputGroup>
        <InputGroupInput placeholder="Search..." />
        <InputGroupAddon>
          <IconPlaceholder
            lucide="SearchIcon"
            solar="MagnifierIcon"
            class="size-4"
          />
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput placeholder="Enter your email" type="email" />
        <InputGroupAddon>
          <IconPlaceholder
            lucide="MailIcon"
            solar="LetterIcon"
            class="size-4"
          />
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput placeholder="Card number" />
        <InputGroupAddon>
          <IconPlaceholder
            lucide="CreditCardIcon"
            solar="CardIcon"
            class="size-4"
          />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <IconPlaceholder
            lucide="CheckIcon"
            solar="CheckIcon"
            class="size-4"
          />
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput placeholder="Card number" />
        <InputGroupAddon align="inline-end">
          <IconPlaceholder lucide="StarIcon" solar="StarIcon" class="size-4" />
          <IconPlaceholder
            lucide="InfoIcon"
            solar="InfoCircleIcon"
            class="size-4"
          />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
