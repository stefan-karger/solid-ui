import { twMerge } from "tailwind-merge"

import { transformIcons, type IconLibraryName } from "./icons.ts"
import { MENU_MARKERS, STRING_LITERAL } from "./menu.ts"

export const ACTIVE_REGISTRY_STYLE = "nova"

export type RegistrySourceLanguage =
  | "tsx"
  | "ts"
  | "jsx"
  | "js"
  | "css"
  | "json"
  | "text"

export type PreparedRegistrySource = {
  code: string
  language: RegistrySourceLanguage
  registryPath: string
  displayPath: string
}

type PrepareRegistrySourceOptions = {
  registryPath: string
  styleName: string
  styleCss?: string
  target?: string
  // Keep the menu marker classes for the CLI, which resolves them from the
  // project's menu color. Without it they are removed, as for the default.
  keepMenuMarkers?: boolean
  // Resolve the icon placeholders to this library, as the docs show them.
  // Without it they stay for the CLI, which resolves them from the project.
  iconLibrary?: IconLibraryName
}

const INTERNAL_ALIASES = [
  ["~/registry/ui/", "~/components/ui/"],
  ["~/registry/lib/", "~/lib/"],
  ["~/registry/hooks/", "~/hooks/"],
  ["~/registry/components/", "~/components/"]
] as const

const SCRIPT_LANGUAGES = new Set<RegistrySourceLanguage>([
  "tsx",
  "ts",
  "jsx",
  "js"
])
const preparedStyleMaps = new Map<string, Map<string, string>>()

export function normalizeRegistryPath(
  path: string,
  itemName = "unknown"
): string {
  if (
    !path ||
    /^[a-zA-Z]:[\\/]/.test(path) ||
    path.startsWith("/") ||
    path.startsWith("\\")
  ) {
    throw new Error(
      `[registry] Item "${itemName}" has an invalid absolute or empty path: "${path}"`
    )
  }

  const normalized = path.replaceAll("\\", "/")
  const segments = normalized.split("/")
  if (
    segments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    throw new Error(
      `[registry] Item "${itemName}" has an invalid path segment: "${path}"`
    )
  }
  return normalized
}

export function inferRegistryLanguage(path: string): RegistrySourceLanguage {
  const extension = path.split(".").pop()?.toLowerCase()
  return extension === "tsx" ||
    extension === "ts" ||
    extension === "jsx" ||
    extension === "js" ||
    extension === "css" ||
    extension === "json"
    ? extension
    : "text"
}

export function getRegistryDisplayPath(
  registryPath: string,
  target?: string
): string {
  if (target) return target
  if (registryPath.startsWith("ui/")) return `components/${registryPath}`
  return registryPath
}

// Menu color markers have no utilities of their own. The Create preview styles
// them from the preset, and the CLI resolves them with transformMenu.
const PRESET_ONLY_TOKENS = new Set<string>(MENU_MARKERS)

export function extractStyleMap(
  styleCss: string,
  styleName: string
): Map<string, string> {
  const result = new Map<string, string>()
  const selector = /\.((?:cn-)[a-z0-9-]+)\s*\{/g
  let match: RegExpExecArray | null

  while ((match = selector.exec(styleCss))) {
    const token = match[1]!
    let depth = 1
    let cursor = selector.lastIndex
    let quote: '"' | "'" | null = null

    for (; cursor < styleCss.length && depth > 0; cursor++) {
      const character = styleCss[cursor]
      const previous = styleCss[cursor - 1]
      if (quote) {
        if (character === quote && previous !== "\\") quote = null
      } else if (character === '"' || character === "'") {
        quote = character
      } else if (character === "{") {
        depth++
      } else if (character === "}") {
        depth--
      }
    }

    if (depth !== 0) {
      throw new Error(
        `[registry-source] Malformed .${token} rule in style-${styleName}.css`
      )
    }

    const body = styleCss.slice(selector.lastIndex, cursor - 1)
    const utilities = [...body.matchAll(/@apply\s+([^;]+?)(?:;|$)/g)]
      .map((apply) => apply[1]!.trim())
      .filter(Boolean)
      .join(" ")

    // Only utilities reach the exported source.
    const dropped = body
      .replace(/\/\*[\s\S]*?\*\/|@apply[^;]*(?:;|$)|\{[^{}]*\}/g, "")
      .match(/[\w-]+\s*:[^;{}]+;/)
    if (dropped) {
      throw new Error(
        `[registry-source] Write "${dropped[0]}" in .${token} of style-${styleName}.css as a utility`
      )
    }

    if (!utilities) {
      if (!body.replace(/\/\*[\s\S]*?\*\//g, "").trim()) {
        selector.lastIndex = cursor
        continue
      }
      throw new Error(
        `[registry-source] .${token} has no @apply declaration in style-${styleName}.css`
      )
    }

    const previous = result.get(token)
    if (previous && previous !== utilities) {
      throw new Error(
        `[registry-source] Conflicting .${token} definitions in style-${styleName}.css`
      )
    }
    if (previous) {
      throw new Error(
        `[registry-source] Duplicate .${token} definition in style-${styleName}.css`
      )
    }

    if (!PRESET_ONLY_TOKENS.has(token)) result.set(token, utilities)
    selector.lastIndex = cursor
  }

  return result
}

function rewriteInternalAliases(source: string): string {
  let transformed = source
  for (const [internal, consumer] of INTERNAL_ALIASES) {
    transformed = transformed.replaceAll(internal, consumer)
  }
  return transformed
}

function replaceSemanticTokens(
  source: string,
  styleMap: Map<string, string>,
  registryPath: string,
  keep: ReadonlySet<string>
): string {
  return source.replace(STRING_LITERAL, (literal) => {
    const quote = literal[0]
    if (!/\bcn-[a-z0-9-]+\b/.test(literal)) return literal
    if (quote === "`" && literal.includes("${")) {
      throw new Error(
        `[registry-source] Cannot safely transform a semantic class in a template expression in ${registryPath}`
      )
    }

    const value = literal
      .slice(1, -1)
      .replace(/(?:^|\s)\bcn-[a-z0-9-]+\b(?=\s|$)/g, (segment: string) => {
        const token = segment.trim()
        if (keep.has(token)) return segment
        const utilities = styleMap.get(token)
        if (!utilities) return ""

        const leadingWhitespace = segment.slice(
          0,
          segment.length - token.length
        )
        const escapedUtilities =
          quote === "'"
            ? utilities.replaceAll("'", "\\'")
            : utilities.replaceAll('"', '\\"')
        return `${leadingWhitespace}${escapedUtilities}`
      })

    // Tailwind orders utilities by its own rules, not by their place in the
    // string. Keep only the last of those that conflict, as shadcn/ui does.
    return `${quote}${twMerge(value)}${quote}`
  })
}

export async function prepareRegistrySource(
  raw: string,
  options: PrepareRegistrySourceOptions
): Promise<PreparedRegistrySource> {
  const language = inferRegistryLanguage(options.registryPath)
  let code = raw.replace(/\r\n?/g, "\n").trimEnd()
  code = rewriteInternalAliases(code)

  if (SCRIPT_LANGUAGES.has(language)) {
    if (options.iconLibrary) code = transformIcons(code, options.iconLibrary)
    if (!options.styleCss) {
      throw new Error(
        `[registry-source] Missing style-${options.styleName}.css while preparing ${options.registryPath}`
      )
    }
    const styleMap =
      preparedStyleMaps.get(options.styleCss) ??
      extractStyleMap(options.styleCss, options.styleName)
    preparedStyleMaps.set(options.styleCss, styleMap)
    code = replaceSemanticTokens(
      code,
      styleMap,
      options.registryPath,
      options.keepMenuMarkers ? PRESET_ONLY_TOKENS : new Set()
    )
  }

  if (/~\/registry\/(?:ui|lib|hooks|components)\//.test(code)) {
    throw new Error(
      `[registry-source] Internal registry alias remains in ${options.registryPath}`
    )
  }
  const unresolved = options.keepMenuMarkers
    ? code.replace(/\bcn-menu-(?:target|translucent)\b/g, "")
    : code
  if (SCRIPT_LANGUAGES.has(language) && /\bcn-[a-z0-9-]+\b/.test(unresolved)) {
    throw new Error(
      `[registry-source] Semantic class remains in ${options.registryPath}`
    )
  }

  return {
    code,
    language,
    registryPath: options.registryPath,
    displayPath: getRegistryDisplayPath(options.registryPath, options.target)
  }
}
