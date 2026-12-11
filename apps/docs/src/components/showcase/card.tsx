import { untrack } from "solid-js"

import { showcaseColumns } from "."

const components = Object.fromEntries(
  showcaseColumns.flatMap((column) =>
    column.cards.map((card) => [card.id, card.component])
  )
)

// Each card is its own island, so only the cards people see hydrate.
export default function ShowcaseCard(props: { id: string }) {
  const Card = untrack(() => components[props.id]!)
  return <Card />
}
