// Type-checks the registry source as `solidui-cli add` writes it, once per icon
// library. The docs only check the placeholders, whose props are looser than
// the libraries' own.
import path from "node:path"
import { fileURLToPath } from "node:url"

import { iconLibraryNames, transformIcons } from "@solid-ui/registry/icons"
import ts from "typescript"

const root = fileURLToPath(new URL("..", import.meta.url))
const { config } = ts.readConfigFile(
  path.join(root, "tsconfig.json"),
  ts.sys.readFile
)
const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root)
const registry = path.join(root, "src/registry").replaceAll("\\", "/")
const files = ts.sys
  .readDirectory(registry, [".tsx"])
  .filter(
    (file) =>
      !file.startsWith(`${registry}/icons/`) &&
      ts.sys.readFile(file)?.includes("<IconPlaceholder")
  )

for (const library of iconLibraryNames) {
  const host = ts.createCompilerHost(options)
  const readFile = host.readFile.bind(host)
  host.readFile = (file) => {
    const source = readFile(file)
    return source && files.includes(file)
      ? transformIcons(source, library)
      : source
  }
  const program = ts.createProgram(files, { ...options, noEmit: true }, host)
  const errors = files.flatMap((file) =>
    ts.getPreEmitDiagnostics(program, program.getSourceFile(file))
  )
  if (errors.length) {
    console.error(ts.formatDiagnosticsWithColorAndContext(errors, host))
    process.exitCode = 1
  }
  console.log(
    `Icons checked: ${errors.length} errors in ${files.length} files with ${library}.`
  )
}
