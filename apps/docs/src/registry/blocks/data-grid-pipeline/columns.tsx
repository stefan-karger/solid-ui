import { createColumnHelper } from "@tanstack/solid-table"

import {
  CountryCell,
  DealIcon,
  formatDate,
  formatMoney,
  Initials,
  owners,
  StageBadge,
  stages,
  type Deal
} from "~/registry/lib/data-grid-demo"
import { Calendar } from "~/registry/ui/calendar"
import {
  DataGridTableRowSelect,
  DataGridTableRowSelectAll,
  type DataGridFeatures
} from "~/registry/ui/data-grid"
import { DataGridColumnHeader } from "~/registry/ui/data-grid-controls"

const column = createColumnHelper<DataGridFeatures, Deal>()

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
    meta: {
      title: "Company",
      icon: () => <DealIcon name="company" />,
      cellClass: "font-medium",
      cellEdit: {}
    }
  }),
  column.accessor("stage", {
    size: 140,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => <StageBadge stage={info.getValue()} />,
    meta: {
      title: "Stage",
      icon: () => <DealIcon name="stage" />,
      cellEdit: { options: [...stages] }
    }
  }),
  column.accessor("value", {
    size: 130,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => formatMoney(info.getValue()),
    meta: {
      title: "Value",
      icon: () => <DealIcon name="value" />,
      align: "end",
      cellClass: "tabular-nums",
      cellEdit: { parse: parseMoney, empty: 0 }
    }
  }),
  column.accessor("probability", {
    size: 160,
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
    meta: {
      title: "Probability",
      icon: () => <DealIcon name="percent" />,
      cellEdit: { parse: parsePercent, empty: 0 }
    }
  }),
  column.accessor((deal) => (deal.value * deal.probability) / 100, {
    id: "weighted",
    size: 130,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => formatMoney(info.getValue()),
    meta: {
      title: "Weighted",
      icon: () => <DealIcon name="sum" />,
      align: "end",
      cellClass: "text-muted-foreground tabular-nums"
    }
  }),
  column.accessor("closeDate", {
    size: 140,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => formatDate(info.getValue()),
    meta: {
      title: "Close Date",
      icon: () => <DealIcon name="date" />,
      cellEdit: {
        parse: parseDay,
        editor: (props) => (
          <Calendar
            value={props.value}
            onValueChange={(day) => day && props.commit(day)}
          />
        )
      }
    }
  }),
  column.accessor("owner", {
    size: 150,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => (
      <span class="flex items-center gap-2">
        <Initials name={info.getValue()} class="size-5" />
        <span class="truncate">{info.getValue()}</span>
      </span>
    ),
    meta: {
      title: "Owner",
      icon: () => <DealIcon name="person" />,
      cellEdit: { options: owners }
    }
  }),
  column.accessor("region", {
    size: 145,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    meta: { title: "Region", icon: () => <DealIcon name="region" /> }
  }),
  column.accessor("country", {
    size: 140,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    cell: (info) => <CountryCell country={info.getValue()} />,
    meta: { title: "Country", icon: () => <DealIcon name="country" /> }
  }),
  column.accessor("contact", {
    size: 170,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    meta: {
      title: "Contact",
      icon: () => <DealIcon name="person" />,
      cellEdit: {}
    }
  }),
  column.accessor("email", {
    size: 240,
    header: (info) => <DataGridColumnHeader column={info.column} />,
    meta: {
      title: "Email",
      icon: () => <DealIcon name="email" />,
      cellClass: "text-muted-foreground",
      cellEdit: {}
    }
  })
])
