// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { isISODate } from "@ui-sdk/core/date"
import { For, Show } from "solid-js"

import { cn } from "~/lib/utils"
import type { FilterField } from "~/registry/lib/filter-query"
import { Avatar, AvatarFallback } from "~/registry/ui/avatar"
import { Badge } from "~/registry/ui/badge"

export type Deal = {
  id: string
  company: string
  contact: string
  email: string
  stage: "Lead" | "Qualified" | "Proposal" | "Won" | "Lost"
  owner: string
  region: string
  country: string
  value: number
  probability: number
  closeDate: string
}

const names =
  "Northwind Halden Meridian Kestrel Alpine Brightwater Cobalt Danube Everline Foxglove Granite Harbor Ironbark Juniper Larkspur Marlow Nimbus Oakridge Pinecrest Quarry Redwood Saltmarsh Tidewater Willow".split(
    " "
  )
const trades =
  "Freight Optics Foods Robotics Dental Energy Studios Textiles Paper Pharma Insurance Logistics Tools Travel Media Labs Systems Ceramics Outdoors Mining Timber Seafood Marine Design".split(
    " "
  )
const contacts = [
  "Mara Lindqvist",
  "Tomás Rey",
  "Aiko Tanaka",
  "Ben Okafor",
  "Clara Weiss",
  "Dev Patel",
  "Elif Demir",
  "Finn Gallagher",
  "Greta Moreau",
  "Hugo Santos",
  "Ines Duarte",
  "Jakub Nowak",
  "Kaya Mbeki",
  "Leo Brandt",
  "Mina Farahani",
  "Noor Haddad"
]
export const owners = [
  "Nora Hahn",
  "Jonas Beck",
  "Priya Shah",
  "Luca Romano",
  "Sofia Klein",
  "Omar Aziz",
  "Ruth Adler",
  "Theo Laurent"
]
export const stages = ["Lead", "Qualified", "Proposal", "Won", "Lost"] as const
const countries = {
  EMEA: ["Germany", "France", "Italy", "Netherlands", "Poland", "Ireland"],
  Americas: ["Peru", "Colombia"],
  APAC: ["Japan", "Indonesia"]
}
export const regions = Object.keys(countries)

/** The same deals on the server and in the browser, so the markup matches. */
export function createDeals(count: number): Deal[] {
  return Array.from({ length: count }, (_, index) => {
    // A small hash spreads the values without a random source.
    const pick = (salt: number, length: number) => {
      const seed = Math.imul(index * 31 + salt, 2654435761)
      const mixed = Math.imul(seed ^ (seed >>> 15), 2246822519)
      return ((mixed ^ (mixed >>> 13)) >>> 0) % length
    }
    const from = <T,>(values: readonly T[], salt: number) =>
      values[pick(salt, values.length)]!
    const round = Math.floor(index / names.length)
    const contact = from(contacts, 3)
    const region = from(regions, 11) as keyof typeof countries
    const series = Math.floor(round / trades.length)
    return {
      id: `D-${1001 + index}`,
      company: `${names[index % names.length]} ${trades[(index + round) % trades.length]}${series ? ` ${series + 1}` : ""}`,
      contact,
      email: `${contact
        .toLowerCase()
        .normalize("NFD")
        .replace(/[^a-z ]/g, "")
        .replace(" ", ".")}@example.com`,
      stage: from(stages, 5),
      owner: from(owners, 7),
      region,
      country: from(countries[region], 29),
      value: 1000 + pick(13, 480) * 250,
      probability: pick(17, 21) * 5,
      closeDate: `2027-${String(1 + pick(19, 12)).padStart(2, "0")}-${String(1 + pick(23, 28)).padStart(2, "0")}`
    }
  })
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
})
export const formatMoney = (value: number) => money.format(value)

const day = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC"
})
export const formatDate = (iso: string) => iso && day.format(new Date(iso))
/** Reads a pasted or filled day, and refuses any other text. */
export const parseDay = (text: string) =>
  isISODate(text.trim()) ? text.trim() : undefined

// MARK: Cells

const icons = {
  company: [
    "M10 12h4",
    "M10 8h4",
    "M14 21v-3a2 2 0 0 0-4 0v3",
    "M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2",
    "M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"
  ],
  person: [
    "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",
    "M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0"
  ],
  stage: ["M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0", "M12 6v6l4 2"],
  region: [
    "M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0",
    "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
    "M2 12h20"
  ],
  value: ["M12 2v20", "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"],
  percent: [
    "M19 5 5 19",
    "M4 6.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0",
    "M15 17.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0"
  ],
  date: [
    "M8 2v4",
    "M16 2v4",
    "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2",
    "M3 10h18"
  ],
  sum: ["M18 7V4H6l6 8-6 8h12v-3"],
  country: [
    "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z",
    "M4 22v-7"
  ],
  email: [
    "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2",
    "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"
  ],
  search: ["m21 21-4.34-4.34", "M3 11a8 8 0 1 0 16 0a8 8 0 1 0-16 0"],
  add: ["M5 12h14", "M12 5v14"]
}

export const DealIcon = (props: { name: keyof typeof icons }) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <For each={icons[props.name]}>{(path) => <path d={path} />}</For>
  </svg>
)

const tints = [
  "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
  "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200"
]

/** A person as a round pair of letters. */
export const Initials = (props: { name: string; class?: string }) => (
  <Avatar size="sm" aria-hidden="true" class={cn(props.class)}>
    <AvatarFallback
      class={cn(
        "text-[0.625rem]! font-medium",
        tints[
          [...props.name].reduce((sum, one) => sum + one.charCodeAt(0), 0) %
            tints.length
        ]
      )}
    >
      {props.name
        .split(" ")
        .map((part) => part[0])
        .join("")}
    </AvatarFallback>
  </Avatar>
)

/** A person with initials, and with `detail` a second line. */
export const PersonCell = (props: { name: string; detail?: string }) => (
  <span class="flex min-w-0 items-center gap-2.5">
    <Initials name={props.name} class={props.detail ? "size-8" : ""} />
    <span class="min-w-0">
      <span class="block truncate font-medium">{props.name}</span>
      <Show when={props.detail}>
        <span class="block truncate text-xs text-muted-foreground">
          {props.detail}
        </span>
      </Show>
    </span>
  </span>
)

const stageColors: Record<string, string> = {
  Lead: "bg-muted-foreground",
  Qualified: "bg-blue-500",
  Proposal: "bg-amber-500",
  Won: "bg-emerald-500",
  Lost: "bg-red-500"
}

export const StageDot = (props: { stage: string }) => (
  <span
    aria-hidden="true"
    class={cn("mx-0.5 size-2 shrink-0 rounded-full", stageColors[props.stage])}
  />
)

export const StageBadge = (props: { stage: string }) => (
  <Badge variant="outline" class="gap-1.5 text-foreground">
    <span
      aria-hidden="true"
      class={cn("size-1.5 rounded-full", stageColors[props.stage])}
    />
    {props.stage}
  </Badge>
)

// Windows has no flags among its emoji, so these are drawn.
const flags: Record<string, { stripes: string[]; upright?: boolean }> = {
  Germany: { stripes: ["#000", "#d00", "#ffce00"] },
  France: { stripes: ["#002654", "#fff", "#ce1126"], upright: true },
  Italy: { stripes: ["#009246", "#fff", "#ce2b37"], upright: true },
  Netherlands: { stripes: ["#ae1c28", "#fff", "#21468b"] },
  Poland: { stripes: ["#fff", "#dc143c"] },
  Ireland: { stripes: ["#169b62", "#fff", "#ff883e"], upright: true },
  Peru: { stripes: ["#d91023", "#fff", "#d91023"], upright: true },
  Colombia: { stripes: ["#fcd116", "#fcd116", "#003893", "#ce1126"] },
  Japan: { stripes: ["#fff"] },
  Indonesia: { stripes: ["#ce1126", "#fff"] }
}

export const Flag = (props: { country: string }) => {
  const flag = () => flags[props.country]!
  const size = () => 12 / flag().stripes.length
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      class="size-4 shrink-0 rounded-full ring-1 ring-foreground/10"
    >
      <For each={flag().stripes}>
        {(color, index) => (
          <rect
            fill={color}
            x={flag().upright ? index() * size() : 0}
            y={flag().upright ? 0 : index() * size()}
            width={flag().upright ? size() : 12}
            height={flag().upright ? 12 : size()}
          />
        )}
      </For>
      <Show when={props.country === "Japan"}>
        <circle cx="6" cy="6" r="3" fill="#bc002d" />
      </Show>
    </svg>
  )
}

export const CountryCell = (props: { country: string }) => (
  <span class="flex min-w-0 items-center gap-2">
    <Flag country={props.country} />
    <span class="truncate">{props.country}</span>
  </span>
)

// MARK: Filters

/** What the deals can be filtered by. */
export const dealFields: FilterField[] = [
  {
    id: "company",
    label: "Company",
    icon: () => <DealIcon name="company" />,
    placeholder: "Northwind"
  },
  {
    id: "stage",
    label: "Stage",
    icon: () => <DealIcon name="stage" />,
    type: "select",
    defaultOperator: "is_any_of",
    options: stages.map((stage) => ({
      value: stage,
      label: stage,
      icon: () => <StageDot stage={stage} />
    }))
  },
  {
    id: "owner",
    label: "Owner",
    icon: () => <DealIcon name="person" />,
    type: "select",
    options: owners.map((owner) => ({
      value: owner,
      label: owner,
      icon: () => <Initials name={owner} class="size-5" />
    }))
  },
  {
    id: "region",
    label: "Region",
    icon: () => <DealIcon name="region" />,
    type: "select",
    options: regions.map((region) => ({ value: region, label: region }))
  },
  {
    id: "value",
    label: "Value",
    icon: () => <DealIcon name="value" />,
    type: "number",
    placeholder: "50000",
    format: (value) => formatMoney(Number(value))
  },
  {
    id: "closeDate",
    label: "Close Date",
    icon: () => <DealIcon name="date" />,
    type: "date"
  }
]
