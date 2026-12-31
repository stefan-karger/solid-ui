import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText
} from "~/registry/ui/input-group"

export default function InputGroupSpinner() {
  return (
    <div class="grid w-full max-w-sm gap-4">
      <InputGroup>
        <InputGroupInput placeholder="Searching..." />
        <InputGroupAddon align="inline-end">
          <IconPlaceholder
            lucide="LoaderIcon"
            solar="Star2Icon"
            class="size-4 animate-spin"
          />
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput placeholder="Processing..." />
        <InputGroupAddon>
          <IconPlaceholder
            lucide="LoaderCircleIcon"
            solar="LoaderIcon"
            class="size-4 animate-spin"
          />
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput placeholder="Saving changes..." />
        <InputGroupAddon align="inline-end">
          <InputGroupText>Saving...</InputGroupText>
          <IconPlaceholder
            lucide="LoaderIcon"
            solar="Star2Icon"
            class="size-4 animate-spin"
          />
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput placeholder="Refreshing data..." />
        <InputGroupAddon>
          <IconPlaceholder
            lucide="RefreshCwIcon"
            solar="LoaderIcon"
            class="size-4 animate-spin"
          />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupText class="text-muted-foreground">
            Please wait...
          </InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
