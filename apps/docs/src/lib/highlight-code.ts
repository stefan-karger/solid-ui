import {
  createHighlighter,
  type BundledLanguage,
  type Highlighter,
  type ShikiTransformer
} from "shiki"
import githubDark from "shiki/themes/github-dark.mjs"
import githubLightDefault from "shiki/themes/github-light-default.mjs"

// The GitHub themes' comments and function names fall below 4.5:1 on the code
// surfaces, so they take the shades GitHub's current themes use.
// registry/lib/highlighter.tsx replaces the same colors.
export const LIGHT_CODE_THEME = {
  ...githubLightDefault,
  colorReplacements: { "#6e7781": "#59636e", "#8250df": "#6639ba" }
}
export const DARK_CODE_THEME = {
  ...githubDark,
  colorReplacements: { "#6a737d": "#8b949e" }
}

const registryLanguages = [
  "tsx",
  "ts",
  "jsx",
  "js",
  "css",
  "json",
  "text"
] as const
let highlighterPromise: Promise<Highlighter> | undefined

function getHighlighter() {
  highlighterPromise ??= createHighlighter({
    themes: [LIGHT_CODE_THEME, DARK_CODE_THEME],
    langs: [...registryLanguages]
  })
  return highlighterPromise
}

export async function highlightCode(
  code: string,
  language: string
): Promise<string> {
  const highlighter = await getHighlighter()
  const lang = registryLanguages.includes(
    language as (typeof registryLanguages)[number]
  )
    ? (language as BundledLanguage)
    : "text"

  return highlighter.codeToHtml(code, {
    lang,
    themes: { light: LIGHT_CODE_THEME.name, dark: DARK_CODE_THEME.name },
    transformers: [
      {
        pre(node) {
          node.properties["class"] =
            "no-scrollbar min-w-0 overflow-x-auto overflow-y-auto overscroll-x-contain overscroll-y-auto px-4 py-3.5 outline-none has-[[data-highlighted-line]]:px-0 has-[[data-line-numbers]]:px-0 !bg-transparent"
        },
        code(node) {
          node.properties["data-line-numbers"] = ""
        },
        line(node) {
          node.properties["data-line"] = ""
        }
      }
    ]
  })
}

// What a line starts with under npm, and under the other package managers.
const commands = [
  ["npm install", "yarn add", "pnpm add", "bun add"],
  ["npx create-", "yarn create ", "pnpm create ", "bunx --bun create-"],
  ["npm create", "yarn create", "pnpm create", "bun create"],
  ["npx", "yarn dlx", "pnpm dlx", "bunx --bun"],
  ["npm run", "yarn", "pnpm", "bun"]
] as const

const translate = (raw: string, manager: 1 | 2 | 3) =>
  raw
    .split("\n")
    .map((line) => {
      const command = commands.find(([npm]) => line.startsWith(npm))
      return command ? line.replace(command[0], command[manager]) : line
    })
    .join("\n")

export const transformers = [
  {
    code(node) {
      if (node.tagName !== "code") return

      const raw = this.source.replace(/\r\n?/g, "\n").trimEnd()
      node.properties["__raw__"] = raw

      if (commands.some(([npm]) => raw.startsWith(npm))) {
        node.properties["__npm__"] = raw
        node.properties["__yarn__"] = translate(raw, 1)
        node.properties["__pnpm__"] = translate(raw, 2)
        node.properties["__bun__"] = translate(raw, 3)
      }
    }
  }
] satisfies ShikiTransformer[]
