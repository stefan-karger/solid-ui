import { createSignal } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import { Button } from "~/registry/ui/button"
import { ButtonGroup } from "~/registry/ui/button-group"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from "~/registry/ui/input-group"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/registry/ui/tooltip"

export default function ButtonGroupInputGroup() {
  const [voiceEnabled, setVoiceEnabled] = createSignal(false)

  return (
    <ButtonGroup class="[--radius:9999rem]">
      <ButtonGroup>
        <Button aria-label="Add" size="icon" variant="outline">
          <IconPlaceholder lucide="PlusIcon" solar="AddIcon" class="size-4" />
        </Button>
      </ButtonGroup>
      <ButtonGroup class="flex-1">
        <InputGroup>
          <InputGroupInput
            disabled={voiceEnabled()}
            placeholder={
              voiceEnabled() ? "Record and send audio..." : "Send a message..."
            }
          />
          <InputGroupAddon align="inline-end">
            <Tooltip>
              <TooltipTrigger
                aria-label="Voice Mode"
                aria-pressed={voiceEnabled() ? "true" : "false"}
                render={(partProps) => (
                  <InputGroupButton {...partProps} size="icon-xs" />
                )}
                class="data-active:bg-primary data-active:text-primary-foreground"
                data-active={voiceEnabled()}
                onClick={() => setVoiceEnabled((value) => !value)}
              >
                <IconPlaceholder
                  lucide="AudioLinesIcon"
                  solar="SoundwaveIcon"
                  class="size-4"
                />
              </TooltipTrigger>
              <TooltipContent>Voice Mode</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
      </ButtonGroup>
    </ButtonGroup>
  )
}
