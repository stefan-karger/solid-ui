import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuStatus,
  type TriggerDefinition
} from "~/registry/ui/trigger-menu"

const triggers: TriggerDefinition[] = [
  {
    char: "@",
    items: [
      { type: "group", label: "Design", items: ["Ada", "Grace"] },
      { type: "group", label: "Engineering", items: ["Alan", "Katherine"] }
    ]
  },
  { char: "#", items: ["announcements", "design", "engineering", "support"] },
  {
    char: ":",
    items: ["🎉 tada", "👍 thumbs up", "👀 eyes"],
    insert: (item) => `${item.label.split(" ")[0]} `
  }
]

export default function TriggerMenuTriggers() {
  return (
    <div class="w-full max-w-sm">
      <TriggerMenu triggers={triggers}>
        <TriggerMenuInput aria-label="Message" placeholder="Type @, # or :" />
        <TriggerMenuStatus />
        <TriggerMenuContent>
          <TriggerMenuEmpty>No matches.</TriggerMenuEmpty>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
    </div>
  )
}
