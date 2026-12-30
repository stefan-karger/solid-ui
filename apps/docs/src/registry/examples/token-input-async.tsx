import {
  TokenInput,
  TokenInputEditor,
  TokenInputMenu,
  TokenInputMenuEmpty,
  TokenInputMenuList
} from "~/registry/ui/token-input"

const issues = [
  { value: "101", label: "Calendar skips a day" },
  { value: "102", label: "Dialog keeps its focus" },
  { value: "103", label: "Drawer closes too early" },
  { value: "104", label: "Menu opens off screen" },
  { value: "105", label: "Slider jumps on touch" },
  { value: "106", label: "Toast covers the footer" }
]

function searchIssues(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<typeof issues>((resolve, reject) => {
    const timer = setTimeout(() => {
      const text = query.toLowerCase()
      resolve(
        issues.filter((issue) => issue.label.toLowerCase().includes(text))
      )
    }, 400)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

export default function TokenInputAsync() {
  return (
    <div class="w-full max-w-sm">
      <TokenInput>
        <TokenInputEditor
          aria-label="Description"
          placeholder="Type # to link an issue"
        />
        <TokenInputMenu
          triggers={[{ char: "#", type: "issue", items: searchIssues }]}
        >
          <TokenInputMenuEmpty>
            {(state) => (state.loading ? "Searching…" : "No issues found.")}
          </TokenInputMenuEmpty>
          <TokenInputMenuList />
        </TokenInputMenu>
      </TokenInput>
    </div>
  )
}
