import {
  iconImport,
  iconLibraryNames,
  type IconLibraryName
} from "@solid-ui/registry/icons"
import { Dynamic, type ComponentProps } from "@solidjs/web"
import { createMemo, createSignal, omit, type Component } from "solid-js"

import * as lucide from "./__lucide__"

export type IconPlaceholderProps = Record<IconLibraryName, string> &
  ComponentProps<"svg">

// The libraries type optional props without `undefined`, which only differs
// under exactOptionalPropertyTypes; the SVG props pass through unchanged.
type Icons = Record<string, Component<ComponentProps<"svg">>>
type IconSet = { library: IconLibraryName; icons: Icons }

const lucideSet: IconSet = { library: "lucide", icons: lucide as Icons }
const [iconSet, setIconSet] = createSignal(lucideSet)

// Loads a library's icons and returns the switch that shows them on the whole
// page, for the Create page's preview. Only Lucide ships with the docs.
export async function loadIconLibrary(library: IconLibraryName) {
  const set =
    library === "solar"
      ? { library, icons: (await import("./__solar__")) as Icons }
      : lucideSet
  return () => setIconSet(set)
}

// Registry source names its icons through this component, one prop per icon
// library, after shadcn/ui 0e5b2e6,
// apps/v4/app/(app)/(create)/components/icon-placeholder.tsx (MIT). The docs
// render Lucide; solidui-cli and the docs' code views replace each
// placeholder with the project's library (see @solid-ui/registry/icons).
export function IconPlaceholder(props: IconPlaceholderProps) {
  const others = omit(props, ...iconLibraryNames)
  // Islands can hydrate after a switch, so they start with the server's Lucide.
  const set = createMemo(() => iconSet(), {
    ssrSource: "client",
    loadingValue: lucideSet
  })
  const icon = () => {
    const { library, icons } = set()
    return icons[iconImport(library, props[library]).local]
  }
  return <Dynamic component={icon()} {...others} />
}
