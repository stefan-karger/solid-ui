import {
  iconLibraryNames,
  type IconLibraryName
} from "@solid-ui/registry/icons"
import { onSettled } from "solid-js"

import { iconLibraryChange } from "~/lib/presets/preview-channel"
import { loadIconLibrary } from "~/registry/icons/icon-placeholder"

// Shows the icon library the preview's script asks for. An island, because the
// icons need Solid, which would hold the page script back (see CHUNKING.md).
export default function PreviewIcons() {
  onSettled(() => {
    const root = document.documentElement
    const update = () => {
      const library = root.dataset.iconLibrary as IconLibraryName | undefined
      if (!library) return
      void loadIconLibrary(library).then((show) => {
        if (root.dataset.iconLibrary !== library) return
        show()
        root.removeAttribute("data-icons-loading")
      })
    }
    update()
    window.addEventListener(iconLibraryChange, update)
    // Create switches libraries on hover, so they are all fetched ahead.
    for (const library of iconLibraryNames) void loadIconLibrary(library)
    return () => window.removeEventListener(iconLibraryChange, update)
  })
  return null
}
