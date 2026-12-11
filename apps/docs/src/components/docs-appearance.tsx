import * as TogglePrimitive from "@ui-sdk/solid/toggle"
import { createSignal, For, onSettled } from "solid-js"

import {
  applyAppearance,
  defaultMode,
  defaultStyle,
  isDocsStyle,
  readAppearance,
  saveAppearance,
  styles,
  type ColorMode,
  type DocsStyle
} from "~/lib/appearance"
import { initializeSourceThemes } from "~/lib/docs-source-theme"
import { Button } from "~/registry/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "~/registry/ui/select"

export default function DocsAppearance() {
  const [style, setStyle] = createSignal<DocsStyle>(defaultStyle)
  const [mode, setMode] = createSignal<ColorMode>(defaultMode)
  onSettled(() => {
    const sync = () => {
      const appearance = readAppearance({
        getItem: (key) => localStorage.getItem(key)
      })
      setStyle(appearance.style)
      setMode(appearance.mode)
      applyAppearance(appearance.style, appearance.mode)
    }
    const disposeSourceThemes = initializeSourceThemes()
    sync()
    window.addEventListener("storage", sync)
    return () => {
      disposeSourceThemes()
      window.removeEventListener("storage", sync)
    }
  })
  return (
    <div class="flex items-center gap-1 sm:gap-2" data-docs-appearance>
      <Select<DocsStyle>
        value={style()}
        onValueChange={(value) => {
          if (!isDocsStyle(value)) return
          setStyle(value)
          saveAppearance(value, mode())
        }}
      >
        <SelectTrigger aria-label="Preview style" class="w-24 capitalize">
          <SelectValue />
        </SelectTrigger>
        <SelectContent class="ring-border">
          <For each={styles}>
            {(name) => (
              <SelectItem
                value={name}
                label={name[0]!.toUpperCase() + name.slice(1)}
                class="capitalize"
              >
                {name}
              </SelectItem>
            )}
          </For>
        </SelectContent>
      </Select>
      <TogglePrimitive.Toggle
        aria-label="Toggle theme"
        pressed={mode() === "dark"}
        onPressedChange={(pressed) => {
          const next = pressed ? "dark" : "light"
          setMode(next)
          saveAppearance(style(), next)
        }}
        render={(part) => (
          <Button
            {...part}
            variant="ghost"
            size="icon"
            class="extend-touch-target"
          />
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="size-[18px]"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18m0-12 4.65-4.65M12 14.3l7.37-7.37M12 19.6l8.85-8.85" />
        </svg>
      </TogglePrimitive.Toggle>
    </div>
  )
}
