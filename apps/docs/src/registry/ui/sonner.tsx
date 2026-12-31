import { createSignal, onSettled } from "solid-js"
import { Toaster as Sonner, type ToasterProps } from "solid-sonner"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"

// Follows the `.dark` class on the root element, like the theme tokens.
function createColorMode() {
  const [mode, setMode] = createSignal<"light" | "dark">("light")
  onSettled(() => {
    const root = document.documentElement
    const update = () =>
      setMode(root.classList.contains("dark") ? "dark" : "light")
    update()
    const observer = new MutationObserver(update)
    observer.observe(root, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  })
  return mode
}

export function Toaster(props: ToasterProps) {
  const mode = createColorMode()
  return (
    <Sonner
      theme={mode()}
      class="toaster group"
      // Getters render a new icon for each toast.
      icons={{
        get success() {
          return (
            <IconPlaceholder
              lucide="CircleCheckIcon"
              solar="CheckCircleIcon"
              class="size-4"
            />
          )
        },
        get info() {
          return (
            <IconPlaceholder
              lucide="InfoIcon"
              solar="InfoCircleIcon"
              class="size-4"
            />
          )
        },
        get warning() {
          return (
            <IconPlaceholder
              lucide="TriangleExclamationPointIcon"
              solar="DangerTriangleIcon"
              class="size-4"
            />
          )
        },
        get error() {
          return (
            <IconPlaceholder
              lucide="OctagonXIcon"
              solar="CloseCircleIcon"
              class="size-4"
            />
          )
        },
        get loading() {
          return (
            <IconPlaceholder
              lucide="LoaderCircleIcon"
              solar="LoaderIcon"
              class="size-4 motion-safe:animate-spin"
            />
          )
        }
      }}
      style={{
        // Sonner sets a system font stack; use the app's font instead.
        "font-family": "inherit",
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--popover-foreground)",
        "--normal-border": "var(--border)",
        "--border-radius": "var(--radius)"
      }}
      toastOptions={{
        classNames: {
          toast: "cn-toast"
        }
      }}
      {...props}
    />
  )
}
