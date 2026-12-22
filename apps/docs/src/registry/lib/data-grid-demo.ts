export type Deal = {
  id: string
  company: string
  contact: string
  email: string
  stage: "Lead" | "Qualified" | "Proposal" | "Won" | "Lost"
  owner: string
  region: string
  value: number
  probability: number
  closeDate: string
}

const companies = [
  "Northwind Freight",
  "Halden Optics",
  "Meridian Foods",
  "Kestrel Robotics",
  "Alpine Dental",
  "Brightwater Energy",
  "Cobalt Studios",
  "Danube Textiles",
  "Everline Paper",
  "Foxglove Pharma",
  "Granite Insurance",
  "Harbor Logistics"
]
const contacts = [
  "Mara Lindqvist",
  "Tomás Rey",
  "Aiko Tanaka",
  "Ben Okafor",
  "Clara Weiss",
  "Dev Patel",
  "Elif Demir"
]
const owners = ["Nora Hahn", "Jonas Beck", "Priya Shah", "Luca Romano"]
export const stages = ["Lead", "Qualified", "Proposal", "Won", "Lost"] as const
export const regions = ["EMEA", "Americas", "APAC"]

/** The same deals on the server and in the browser, so the markup matches. */
export function createDeals(count: number): Deal[] {
  return Array.from({ length: count }, (_, index) => {
    // A small multiplicative hash spreads the values without a random source.
    const pick = (salt: number, length: number) =>
      (((index + 1) * 2654435761 + salt * 40503) >>> 0) % length
    const contact = contacts[pick(3, contacts.length)]!
    const suffix = Math.floor(index / companies.length)
    return {
      id: `D-${1001 + index}`,
      company: `${companies[index % companies.length]}${suffix ? ` ${suffix + 1}` : ""}`,
      contact,
      email: `${contact
        .toLowerCase()
        .normalize("NFD")
        .replace(/[^a-z ]/g, "")
        .replace(" ", ".")}@example.com`,
      stage: stages[pick(5, stages.length)]!,
      owner: owners[pick(7, owners.length)]!,
      region: regions[pick(11, regions.length)]!,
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
export const formatDate = (iso: string) => day.format(new Date(iso))
