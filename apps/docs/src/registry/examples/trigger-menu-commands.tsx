import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuHint,
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuStatus
} from "~/registry/ui/trigger-menu"

const commands = [
  {
    value: "status",
    label: "status",
    arguments: [
      {
        name: "status",
        hint: "<status>",
        required: true,
        items: ["available", "busy", "away"]
      },
      { name: "until", hint: "[until]", items: ["30m", "1h", "today"] }
    ]
  },
  {
    value: "search",
    label: "search",
    arguments: [{ name: "query", hint: "<query>", required: true }]
  },
  { value: "clear", label: "clear" }
]

export default function TriggerMenuCommands() {
  return (
    <div class="w-full max-w-sm">
      <TriggerMenu
        triggers={[{ char: "/", boundary: "start", items: commands }]}
      >
        <TriggerMenuInput
          aria-label="Message"
          placeholder="Type / for commands"
        />
        <TriggerMenuHint />
        <TriggerMenuStatus />
        <TriggerMenuContent>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
    </div>
  )
}
