// The layout follows the block viewer of shadcn/ui (MIT). Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { JSX } from "@solidjs/web"
import { createResizableController } from "@ui-sdk/solid/resizable"
import { createEffect, createSignal, For, onCleanup } from "solid-js"

import { copyToClipboard } from "~/lib/clipboard"
import { cn } from "~/lib/utils"
import { Button, buttonVariants } from "~/registry/ui/button"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from "~/registry/ui/resizable"
import { Separator } from "~/registry/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "~/registry/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "~/registry/ui/toggle-group"
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel
} from "~/registry/ui/tree"

const icons = {
  desktop:
    "M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 21h8M12 17v4",
  tablet:
    "M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 18h.01",
  mobile:
    "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 18h.01",
  fullscreen:
    "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M8 8h8a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z",
  refresh: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8M21 3v5h-5",
  terminal: "M12 19h8M4 17l6-6-6-6",
  check: "M20 6 9 17l-5-5",
  folder:
    "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
  file: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2zM14 2v5a1 1 0 0 0 1 1h5"
}

const Icon = (props: { name: keyof typeof icons }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d={icons[props.name]} />
  </svg>
)

const devices = [
  { icon: "desktop", label: "Desktop", size: 100 },
  { icon: "tablet", label: "Tablet", size: 60 },
  { icon: "mobile", label: "Mobile", size: 30 }
] as const

const Divider = (props: { class?: string }) => (
  <Separator
    orientation="vertical"
    class={cn("h-4! self-center! max-lg:hidden", props.class)}
  />
)

const Folder = (props: { path: string; children: JSX.Element }) => (
  <TreeItem value={props.path} branch>
    <TreeItemLabel class="rounded-none">
      <TreeItemIndicator />
      <Icon name="folder" />
      <span class="truncate">{props.path.split("/").at(-1)}</span>
    </TreeItemLabel>
    <TreeGroup>{props.children}</TreeGroup>
  </TreeItem>
)

/** A block's preview and code. `children` is one code figure for each file. */
export default function BlockViewer(props: {
  name: string
  title: string
  description: string
  /** Paths in the project, all under `components/<name>/`. */
  files: string[]
  children?: JSX.Element
}) {
  const [view, setView] = createSignal("preview")
  const [file, setFile] = createSignal(() => props.files[0]!)
  const [copied, setCopied] = createSignal(false)
  const panels = createResizableController()
  const src = () => `/view/${props.name}`
  const folder = () => `components/${props.name}`
  let frame!: HTMLIFrameElement
  let code!: HTMLDivElement
  let resetTimer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(resetTimer))

  createEffect(file, (path) => {
    for (const figure of code.querySelectorAll<HTMLElement>("[data-file]"))
      figure.hidden = figure.dataset.file !== path
  })

  async function copyCommand() {
    if (!(await copyToClipboard(`npx solidui-cli@latest add ${props.name}`)))
      return
    clearTimeout(resetTimer)
    setCopied(true)
    resetTimer = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section
      id={props.name}
      aria-label={props.title}
      class="flex min-w-0 scroll-mt-24 flex-col gap-4 [--height:min(930px,calc(100svh-9rem))]"
    >
      <div class="flex items-center gap-2 lg:pe-3.5">
        <Tabs value={view()} onValueChange={setView} class="max-lg:hidden">
          <TabsList aria-label="View">
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
        </Tabs>
        <Divider class="mx-2" />
        <h2 class="min-w-0 text-sm font-medium">
          <a href={`#${props.name}`} class="underline-offset-2 hover:underline">
            {props.description.replace(/\.$/, "")}
          </a>
        </h2>
        <div class="ms-auto flex shrink-0 items-center gap-2">
          <div class="flex items-center gap-1 rounded-lg p-0.75 lg:border style-lyra:rounded-none style-maia:rounded-full style-luma:rounded-full style-sera:rounded-none style-rhea:rounded-full">
            <ToggleGroup
              aria-label="Preview width"
              defaultValue={["desktop"]}
              deselectable={false}
              spacing={1}
              class="max-lg:hidden"
            >
              <For each={devices}>
                {(device) => (
                  <ToggleGroupItem
                    value={device.icon}
                    aria-label={device.label}
                    title={device.label}
                    class="size-6 min-w-0 p-0 [&_svg]:size-3.5"
                    onClick={() => {
                      setView("preview")
                      panels.resize(0, device.size)
                    }}
                  >
                    <Icon name={device.icon} />
                  </ToggleGroupItem>
                )}
              </For>
            </ToggleGroup>
            <Divider />
            <a
              href={src()}
              target="_blank"
              aria-label="Open in New Tab"
              title="Open in New Tab"
              class={cn(
                buttonVariants({ variant: "ghost", size: "icon-xs" }),
                "size-6 [&_svg]:size-3.5"
              )}
            >
              <Icon name="fullscreen" />
            </a>
            <Divider />
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Refresh Preview"
              title="Refresh Preview"
              class="size-6 max-lg:hidden [&_svg]:size-3.5"
              onClick={() => frame.contentWindow?.location.reload()}
            >
              <Icon name="refresh" />
            </Button>
          </div>
          <Divider class="mx-1" />
          <Button
            variant="outline"
            size="sm"
            class="font-mono tracking-normal normal-case max-lg:hidden"
            onClick={copyCommand}
          >
            <Icon name={copied() ? "check" : "terminal"} />
            npx solidui-cli add {props.name}
          </Button>
          <span role="status" class="sr-only">
            {copied() ? "Command copied" : ""}
          </span>
        </div>
      </div>
      <div
        hidden={view() !== "preview"}
        class="relative h-(--height) min-h-120 [--dot:#d4d4d4] dark:[--dot:#404040]"
      >
        <div class="absolute inset-0 bg-[radial-gradient(var(--dot)_1px,transparent_1px)] bg-size-[20px_20px] max-lg:hidden lg:end-3.5" />
        <ResizablePanelGroup controller={panels} class="relative">
          <ResizablePanel defaultSize={100} minSize={30}>
            <iframe
              ref={frame}
              src={src()}
              title={`${props.title} preview`}
              loading="lazy"
              class="size-full rounded-frame border bg-background"
            />
          </ResizablePanel>
          <ResizableHandle
            aria-label="Resize preview"
            class="w-3.5 bg-transparent after:h-8 after:w-1.5 after:rounded-full after:bg-border after:transition-[height] hover:after:h-10 max-lg:hidden"
          />
          <ResizablePanel defaultSize={0} minSize={0} class="max-lg:hidden" />
        </ResizablePanelGroup>
      </div>
      <div hidden={view() !== "code"} class="h-(--height) min-h-120 lg:me-3.5">
        <div class="flex h-full overflow-hidden rounded-frame border bg-code text-code-foreground">
          <div class="flex w-72 shrink-0 flex-col border-e">
            <p class="border-b border-border/30 px-4 py-2.5 text-sm font-medium">
              Files
            </p>
            <Tree
              aria-label="Files"
              value={file()}
              defaultExpanded={["components", folder()]}
              onValueChange={(path) => {
                if (path && props.files.includes(path)) setFile(path)
              }}
              class="py-1"
            >
              <Folder path="components">
                <Folder path={folder()}>
                  <For each={props.files}>
                    {(path) => (
                      <TreeItem value={path}>
                        <TreeItemLabel class="rounded-none">
                          <TreeItemIndicator />
                          <Icon name="file" />
                          <span class="truncate">{path.split("/").at(-1)}</span>
                        </TreeItemLabel>
                      </TreeItem>
                    )}
                  </For>
                </Folder>
              </Folder>
            </Tree>
          </div>
          <div ref={code} class="min-w-0 flex-1">
            {props.children}
          </div>
        </div>
      </div>
    </section>
  )
}
