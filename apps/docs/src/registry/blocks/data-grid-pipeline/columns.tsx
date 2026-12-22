import { createColumnHelper } from "@tanstack/solid-table"

import {
  formatDate,
  formatMoney,
  regions,
  stages,
  type Deal
} from "~/registry/lib/data-grid-demo"
import { Badge } from "~/registry/ui/badge"
import {
  DataGridTableRowSelect,
  DataGridTableRowSelectAll,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import { DataGridColumnHeader } from "~/registry/ui/data-grid-controls"

const column = createColumnHelper<DataGridFeatures, Deal>()

const stageColors: Record<Deal["stage"], string> = {
  Lead: "bg-muted-foreground",
  Qualified: "bg-blue-500",
  Proposal: "bg-amber-500",
  Won: "bg-emerald-500",
  Lost: "bg-red-500"
}

const parseMoney = (text: string) => {
  const value = Number(text.replace(/[$,\s]/g, ""))
  return text.trim() && value >= 0 ? value : undefined
}
const parsePercent = (text: string) => {
  const value = Number(text.replace("%", ""))
  return text.trim() && value >= 0 && value <= 100 ? value : undefined
}
const parseDay = (text: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(text.trim()) && !Number.isNaN(Date.parse(text))
    ? text.trim()
    : undefined

export const columns = column.columns([
  column.display({
    id: "select",
    size: 40,
    enableHiding: false,
    enableResizing: false,
    header: () => <DataGridTableRowSelectAll />,
    cell: (info) => <DataGridTableRowSelect row={info.row} />
  }),
  column.accessor("company", {
    size: 220,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    meta: { title: "Company", cellClass: "font-medium", cellEdit: {} }
  }),
  column.accessor("stage", {
    size: 140,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => (
      <Badge variant="outline">
        <span
          class={`size-1.5 rounded-full ${stageColors[info.getValue()]}`}
          aria-hidden="true"
        />
        {info.getValue()}
      </Badge>
    ),
    meta: { title: "Stage", cellEdit: { options: [...stages] } }
  }),
  column.accessor("value", {
    size: 130,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => formatMoney(info.getValue()),
    meta: {
      title: "Value",
      align: "end",
      cellClass: "tabular-nums",
      cellEdit: { parse: parseMoney, empty: 0 }
    }
  }),
  column.accessor("probability", {
    size: 150,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => (
      <span class="flex items-center gap-2 tabular-nums">
        <span class="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <span
            class="block h-full rounded-full bg-primary"
            style={{ width: `${info.getValue()}%` }}
          />
        </span>
        <span class="w-9 text-end">{info.getValue()}%</span>
      </span>
    ),
    meta: { title: "Probability", cellEdit: { parse: parsePercent, empty: 0 } }
  }),
  column.accessor((deal) => (deal.value * deal.probability) / 100, {
    id: "weighted",
    size: 130,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => formatMoney(info.getValue()),
    meta: {
      title: "Weighted",
      align: "end",
      cellClass: "text-muted-foreground tabular-nums"
    }
  }),
  column.accessor("closeDate", {
    size: 140,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => formatDate(info.getValue()),
    meta: { title: "Close Date", cellEdit: { parse: parseDay } }
  }),
  column.accessor("owner", {
    size: 150,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    meta: { title: "Owner", cellEdit: {} }
  }),
  column.accessor("region", {
    size: 130,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    meta: { title: "Region", cellEdit: { options: regions } }
  }),
  column.accessor("contact", {
    size: 170,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    meta: { title: "Contact", cellEdit: {} }
  }),
  column.accessor("email", {
    size: 240,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    meta: {
      title: "Email",
      cellClass: "text-muted-foreground",
      cellEdit: {}
    }
  })
])
