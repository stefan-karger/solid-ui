import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import {
  CONFIG_FILE,
  componentsJsonSchema,
  LEGACY_CONFIG_FILE,
  type ComponentsJson
} from "@solid-ui/registry/config"
import { SUPPORTED_VERSIONS } from "@solid-ui/registry/versions"
import semver from "semver"

import {
  INSTALLATION_URL,
  LEGACY_CLI_VERSION,
  MIGRATION_URL
} from "~/constants"
import { findTailwindStylesheets, importsTailwind } from "~/project/css"
import { declaredRange, readPackageJson } from "~/project/package-json"
import { findAppTsConfig, type TsConfigFile } from "~/project/tsconfig"
import {
  canUpdateInto,
  isBelowRange,
  majorOf,
  resolveVersion,
  satisfies,
  type ResolvedVersion
} from "~/project/versions"
import { cliCommand } from "~/utils/package-manager"

export type PreflightIssue = {
  level: "error" | "warning"
  code:
    | "no-project"
    | "legacy-project"
    | "legacy-versions"
    | "unsupported-version"
    | "missing-requirement"
    | "no-tailwind-css"
    | "ambiguous-tailwind-css"
    | "missing-css"
    | "no-typescript"
    | "jsx-import-source"
  message: string
}

export type InitProject = {
  cwd: string
  // Stylesheet with `@import "tailwindcss"`, relative to cwd.
  tailwindCss: string
  tsconfig: TsConfigFile
  // Where the import alias points: ./src/* when the project has a src folder.
  aliasTarget: string
  hasConfig: boolean
  // The aliases of an existing, valid components.json; init keeps them.
  configAliases: ComponentsJson["aliases"] | null
  // Requirements package.json declares that aren't installed yet; init
  // installs the dependencies first.
  needsInstall: boolean
  versions: Record<string, ResolvedVersion>
}

export type InitPreflight =
  | { ok: true; project: InitProject; issues: PreflightIssue[] }
  | { ok: false; issues: PreflightIssue[] }

export type InitPreflightOptions = {
  // Overrides the Tailwind stylesheet search, as `--css` does.
  css?: string
  cliVersion: string
}

// Solid and Tailwind majors below these belong to the legacy registry.
const LEGACY_MAJORS: Record<string, number> = {
  "solid-js": 2,
  tailwindcss: 4
}

function formatRanges() {
  const entries = Object.entries(SUPPORTED_VERSIONS.requirements)
  return entries.map(([name, range]) => `  ${name} ${range}`).join("\n")
}

function legacyMessage(found: string[]) {
  return [
    "solidui-cli 1.x requires Solid 2 and Tailwind CSS 4.",
    `Found ${found.join(", ")}.`,
    "",
    "These are the minimum requirements from solidui-cli 1.0 on. For the previous",
    "registry (Solid 1, Kobalte and Corvu, Tailwind CSS 3), use version",
    `${LEGACY_CLI_VERSION} directly:`,
    "",
    `  ${cliCommand("init", LEGACY_CLI_VERSION)}`,
    "",
    `To move to Solid 2, see ${MIGRATION_URL}.`
  ].join("\n")
}

export function rangeMessage(cliVersion: string, found: ResolvedVersion[]) {
  const describe = (entry: ResolvedVersion) =>
    "version" in entry ? `${entry.name} ${entry.version}` : entry.name
  const newer = found.some(
    (entry) =>
      "version" in entry &&
      !isBelowRange(entry.version, SUPPORTED_VERSIONS.requirements[entry.name]!)
  )
  return [
    `solidui-cli ${cliVersion} supports these versions, which the Solid UI docs are tested with:`,
    formatRanges(),
    `Found ${found.map(describe).join(", ")}.`,
    "",
    newer
      ? `Newer versions are supported once a solidui-cli release has been tested with them.\nCheck for one with: ${cliCommand("init")}`
      : "Update the packages listed above, then run init again."
  ].join("\n")
}

export function runInitPreflight(
  cwd: string,
  options: InitPreflightOptions
): InitPreflight {
  const issues: PreflightIssue[] = []
  const error = (code: PreflightIssue["code"], message: string) =>
    issues.push({ level: "error", code, message })
  const warn = (code: PreflightIssue["code"], message: string) =>
    issues.push({ level: "warning", code, message })

  const pkg = readPackageJson(cwd)
  if (!pkg) {
    error(
      "no-project",
      `No package.json found in ${cwd}. Run init in the root of a Solid app.\nTo create one, see ${INSTALLATION_URL}.`
    )
    return { ok: false, issues }
  }

  if (existsSync(path.join(cwd, LEGACY_CONFIG_FILE))) {
    error(
      "legacy-project",
      `${LEGACY_CONFIG_FILE} belongs to solidui-cli ${LEGACY_CLI_VERSION} and the Solid 1 registry.\nKeep using that version for this project:\n\n  ${cliCommand("add <component>", LEGACY_CLI_VERSION)}\n\nTo move to Solid UI 1.x, see ${MIGRATION_URL}.`
    )
  }

  // Versions of everything the CLI requires.
  const versions: Record<string, ResolvedVersion> = {}
  for (const name of Object.keys(SUPPORTED_VERSIONS.requirements))
    versions[name] = resolveVersion(cwd, pkg, name)

  const legacy = Object.entries(LEGACY_MAJORS).flatMap(([name, major]) => {
    const entry = versions[name]!
    return "version" in entry && majorOf(entry.version) < major
      ? [`${name} ${entry.version}`]
      : []
  })
  if (legacy.length) error("legacy-versions", legacyMessage(legacy))

  // A Solid 1 or Tailwind CSS 3 project only needs the pointer to 0.7.2.
  const missing = legacy.length
    ? []
    : Object.values(versions).filter((entry) => entry.source === "missing")
  for (const entry of missing)
    error(
      "missing-requirement",
      `${entry.name} is not installed. Install it, then run init again.\nSee ${INSTALLATION_URL}.`
    )

  // Versions init can't bring into range stop it here: newer ones, another
  // major, or a declared range that can't install a supported version.
  // Older versions within the major are fine; init updates them after the
  // install. A range it can't read waits for the install.
  if (!legacy.length) {
    const outside = Object.values(versions).filter((entry) => {
      const range = SUPPORTED_VERSIONS.requirements[entry.name]!
      if (entry.source === "installed")
        return !(
          satisfies(entry.version, range) || canUpdateInto(entry.version, range)
        )
      if (entry.source === "declared")
        return !(
          semver.intersects(entry.declared, range, {
            includePrerelease: true
          }) || canUpdateInto(entry.version, range)
        )
      return false
    })
    if (outside.length)
      error("unsupported-version", rangeMessage(options.cliVersion, outside))
  }

  // Tailwind CSS 4 entry stylesheet.
  let tailwindCss: string | undefined
  if (options.css) {
    const file = path.resolve(cwd, options.css)
    if (!existsSync(file))
      error("missing-css", `${options.css} does not exist.`)
    else if (!importsTailwind(readFileSync(file, "utf8")))
      error(
        "no-tailwind-css",
        `${options.css} doesn't import Tailwind CSS. Add \`@import "tailwindcss";\` to it, or pass the stylesheet that has it.`
      )
    else tailwindCss = options.css
  } else {
    const stylesheets = findTailwindStylesheets(cwd)
    if (stylesheets.length === 1) tailwindCss = stylesheets[0]
    else if (stylesheets.length > 1)
      error(
        "ambiguous-tailwind-css",
        `More than one stylesheet imports Tailwind CSS: ${stylesheets.join(", ")}.\nPick the app stylesheet with --css <file>.`
      )
    else if (!legacy.length && versions.tailwindcss?.source !== "missing")
      error(
        "no-tailwind-css",
        `No stylesheet imports Tailwind CSS. Add \`@import "tailwindcss";\` to your app stylesheet.\nSee https://tailwindcss.com/docs/installation/using-vite.`
      )
  }

  // TypeScript only.
  const tsconfig = findAppTsConfig(cwd)
  if (!tsconfig || !declaredRange(pkg, "typescript")) {
    error(
      "no-typescript",
      "solidui-cli 1.x installs TypeScript source and needs a TypeScript project: a tsconfig.json and the typescript package."
    )
  } else {
    const source = tsconfig.config.compilerOptions?.jsxImportSource
    if (source !== "@solidjs/web")
      warn(
        "jsx-import-source",
        `${path.basename(tsconfig.path)} sets jsxImportSource to ${source ?? "nothing"}. Solid 2 components need "@solidjs/web".`
      )
  }

  if (
    issues.some((issue) => issue.level === "error") ||
    !tsconfig ||
    !tailwindCss
  )
    return { ok: false, issues }

  const configPath = path.join(cwd, CONFIG_FILE)
  let configAliases: ComponentsJson["aliases"] | null = null
  try {
    const parsed = componentsJsonSchema.safeParse(
      JSON.parse(readFileSync(configPath, "utf8"))
    )
    if (parsed.success) configAliases = parsed.data.aliases
  } catch {
    // No or unreadable components.json: init writes a new one.
  }
  return {
    ok: true,
    issues,
    project: {
      cwd,
      tailwindCss,
      tsconfig,
      aliasTarget: existsSync(path.join(cwd, "src")) ? "./src/*" : "./*",
      hasConfig: existsSync(configPath),
      configAliases,
      needsInstall: Object.values(versions).some(
        (entry) => entry.source === "declared" || entry.source === "unresolved"
      ),
      versions
    }
  }
}
