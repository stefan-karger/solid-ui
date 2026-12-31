import type { ComponentProps } from "@solidjs/web"
import * as ToastPrimitive from "@ui-sdk/solid/toast"
import { Match, Switch } from "solid-js"

import { cn } from "~/lib/utils"
import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import { Button } from "~/registry/ui/button"

export { toast, createToaster } from "@ui-sdk/solid/toast"

function ToastIcon(props: { type: ToastPrimitive.ToastType }) {
  return (
    <Switch>
      <Match when={props.type === "success"}>
        <IconPlaceholder
          lucide="CircleCheckIcon"
          solar="CheckCircleIcon"
          data-slot="toast-icon"
          class="size-4 shrink-0"
        />
      </Match>
      <Match when={props.type === "info"}>
        <IconPlaceholder
          lucide="InfoIcon"
          solar="InfoCircleIcon"
          data-slot="toast-icon"
          class="size-4 shrink-0"
        />
      </Match>
      <Match when={props.type === "warning"}>
        <IconPlaceholder
          lucide="TriangleExclamationPointIcon"
          solar="DangerTriangleIcon"
          data-slot="toast-icon"
          class="size-4 shrink-0"
        />
      </Match>
      <Match when={props.type === "error"}>
        <IconPlaceholder
          lucide="OctagonXIcon"
          solar="CloseCircleIcon"
          data-slot="toast-icon"
          class="size-4 shrink-0"
        />
      </Match>
      <Match when={props.type === "loading"}>
        <IconPlaceholder
          lucide="LoaderCircleIcon"
          solar="LoaderIcon"
          data-slot="toast-icon"
          class="size-4 shrink-0 motion-safe:animate-spin"
        />
      </Match>
    </Switch>
  )
}

export function Toaster(
  props: Omit<ComponentProps<typeof ToastPrimitive.ToastRegion>, "class"> & {
    class?: string
  }
) {
  return (
    <ToastPrimitive.ToastRegion
      expanded
      side="top"
      align="center"
      {...props}
      class={cn(
        "group/toaster fixed z-100 m-4 h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*0.75rem)] w-[min(24rem,calc(100vw-2rem))] outline-none data-[align=center]:left-1/2 data-[align=center]:mx-0 data-[align=center]:-translate-x-1/2 data-[align=end]:end-0 data-[align=start]:start-0 data-[side=bottom]:bottom-0 data-[side=top]:top-0",
        props.class
      )}
    >
      {(item) => (
        <ToastPrimitive.Toast class="cn-toast absolute inset-x-0 flex h-(--toast-height) [translate:var(--toast-swipe-x,0px)_calc(-1*var(--offset)+var(--toast-swipe-y,0px))] items-center gap-3 border bg-popover p-4 text-popover-foreground shadow-lg transition-[translate,opacity] duration-200 outline-none select-none [--offset:calc(var(--toast-offset)+var(--toast-index)*0.75rem)] group-data-[side=bottom]/toaster:bottom-0 group-data-[side=top]/toaster:top-0 group-data-[side=top]/toaster:[translate:var(--toast-swipe-x,0px)_calc(var(--offset)+var(--toast-swipe-y,0px))] data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:transition-none motion-reduce:transition-opacity">
          <ToastIcon type={item.type} />
          <div class="min-w-0 flex-1">
            <ToastPrimitive.ToastTitle class="text-sm font-medium" />
            <ToastPrimitive.ToastDescription class="text-sm text-muted-foreground" />
          </div>
          <ToastPrimitive.ToastAction
            render={(part) => <Button {...part} variant="outline" size="sm" />}
          />
          {item.cancel && (
            <ToastPrimitive.ToastClose
              action={(event, details) =>
                item.cancel?.onCancel?.(event, details)
              }
              render={(part) => <Button {...part} variant="ghost" size="sm" />}
            >
              {item.cancel.label}
            </ToastPrimitive.ToastClose>
          )}
        </ToastPrimitive.Toast>
      )}
    </ToastPrimitive.ToastRegion>
  )
}
