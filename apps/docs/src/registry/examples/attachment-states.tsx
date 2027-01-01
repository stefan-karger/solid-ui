import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle
} from "~/registry/ui/attachment"
import { Spinner } from "~/registry/ui/spinner"

export default function AttachmentStates() {
  return (
    <div class="mx-auto flex w-full max-w-sm flex-col gap-2 py-12">
      <Attachment state="idle" class="w-full">
        <AttachmentMedia>
          <IconPlaceholder lucide="Clock4Icon" solar="ClockCircleIcon" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>selected-file.pdf</AttachmentTitle>
          <AttachmentDescription>Ready to upload</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Remove selected-file.pdf">
            <IconPlaceholder lucide="XIcon" solar="CloseIcon" />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment state="uploading" class="w-full">
        <AttachmentMedia>
          <Spinner />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>design-system.zip</AttachmentTitle>
          <AttachmentDescription>Uploading · 64%</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Cancel upload">
            <IconPlaceholder lucide="XIcon" solar="CloseIcon" />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment state="processing" class="w-full">
        <AttachmentMedia>
          <IconPlaceholder lucide="FileTextIcon" solar="FileTextIcon" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>market-research.pdf</AttachmentTitle>
          <AttachmentDescription>Processing document</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Remove market-research.pdf">
            <IconPlaceholder lucide="XIcon" solar="CloseIcon" />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment state="error" class="w-full">
        <AttachmentMedia>
          <IconPlaceholder
            lucide="FileExclamationPointIcon"
            solar="FileWarningIcon"
          />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>financial-model.xlsx</AttachmentTitle>
          <AttachmentDescription>
            Upload failed. Try again.
          </AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Retry upload">
            <IconPlaceholder lucide="RefreshCwIcon" solar="RestartIcon" />
          </AttachmentAction>
          <AttachmentAction aria-label="Remove financial-model.xlsx">
            <IconPlaceholder lucide="XIcon" solar="CloseIcon" />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment state="done" class="w-full">
        <AttachmentMedia>
          <IconPlaceholder lucide="CheckIcon" solar="CheckIcon" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>uploaded-report.pdf</AttachmentTitle>
          <AttachmentDescription>Uploaded · 1.8 MB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Remove uploaded-report.pdf">
            <IconPlaceholder lucide="XIcon" solar="CloseIcon" />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
    </div>
  )
}
