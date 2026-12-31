import {
  TokenInput,
  TokenInputEditor,
  TokenInputMenu
} from "~/registry/ui/token-input"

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

export default function TokenInputCommands() {
  return (
    <div class="w-full max-w-sm">
      <TokenInput>
        <TokenInputEditor
          aria-label="Message"
          placeholder="Type / for commands"
        />
        <TokenInputMenu
          triggers={[
            {
              char: "/",
              type: "command",
              boundary: "start",
              items: commands
            }
          ]}
        />
      </TokenInput>
    </div>
  )
}
