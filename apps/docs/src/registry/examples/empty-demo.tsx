import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import { Button } from "~/registry/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "~/registry/ui/empty"

export default function EmptyDemo() {
  return (
    <Empty class="max-w-md">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IconPlaceholder lucide="FolderCodeIcon" solar="FolderCodeIcon" />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          You haven&apos;t created any projects yet. Get started by creating
          your first project.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div class="flex flex-wrap items-center justify-center gap-2">
          <Button>Create project</Button>
          <Button variant="outline">Import project</Button>
        </div>
        <Button
          variant="link"
          class="text-muted-foreground"
          render={(part) => <a {...part} href="#" />}
        >
          Learn more{" "}
          <IconPlaceholder lucide="ArrowUpRightIcon" solar="ArrowRightUpIcon" />
        </Button>
      </EmptyContent>
    </Empty>
  )
}
