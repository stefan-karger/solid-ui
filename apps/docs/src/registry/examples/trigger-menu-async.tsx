import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuStatus
} from "~/registry/ui/trigger-menu"

const issues = [
  "Calendar skips a day",
  "Dialog keeps its focus",
  "Drawer closes too early",
  "Menu opens off screen",
  "Slider jumps on touch",
  "Toast covers the footer"
]

function searchIssues(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const text = query.toLowerCase()
      resolve(issues.filter((issue) => issue.toLowerCase().includes(text)))
    }, 400)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

export default function TriggerMenuAsync() {
  return (
    <div class="w-full max-w-sm">
      <TriggerMenu triggers={[{ char: "#", items: searchIssues }]}>
        <TriggerMenuInput
          aria-label="Description"
          placeholder="Type # to link an issue"
        />
        <TriggerMenuStatus />
        <TriggerMenuContent>
          <TriggerMenuEmpty>
            {(state) => (state.loading ? "Searching…" : "No issues found.")}
          </TriggerMenuEmpty>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
    </div>
  )
}
