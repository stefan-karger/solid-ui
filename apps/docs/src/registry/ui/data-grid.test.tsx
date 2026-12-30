import { render } from "@solidjs/web"
import { createColumnHelper, createTable } from "@tanstack/solid-table"
import { settle } from "@ui-sdk/core/testing"
import { expect, it } from "vitest"

import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  DataGridTable,
  type DataGridFeatures
} from "./data-grid"
import {
  applyCellChanges,
  DataGridCells,
  type DataGridCellChange
} from "./data-grid-cells"
import { DataGridTableVirtual } from "./data-grid-virtual"

it("keeps every column below grouped headers", async () => {
  type Row = Record<string, string>
  const helper = createColumnHelper<DataGridFeatures, Row>()
  const ids = Array.from({ length: 40 }, (_, index) => `c${index}`)
  const columns = [
    helper.group({
      id: "all",
      header: "All",
      columns: helper.columns(
        ids.map((id) => helper.accessor((row) => row[id], { id }))
      )
    })
  ]
  const host = document.createElement("div")
  document.body.append(host)
  const dispose = render(() => {
    const table = createTable({
      features: dataGridFeatures,
      columns,
      data: [{ c0: "first", c39: "last" }]
    })
    return (
      <DataGrid table={table}>
        <DataGridContainer>
          <DataGridTableVirtual virtualizeColumns />
        </DataGridContainer>
      </DataGrid>
    )
  }, host)
  try {
    await settle()
    expect(host.querySelectorAll("colgroup col")).toHaveLength(ids.length)
  } finally {
    dispose()
    host.remove()
  }
})

it("writes changes only into their own rows", () => {
  const data = ["__proto__", "constructor", "a"].map((id) => ({ id, name: "" }))
  const next = applyCellChanges(
    data,
    [
      { rowId: "__proto__", columnId: "name", value: "Mara", previousValue: "" }
    ],
    (row) => row.id
  )
  expect(next).toEqual([{ id: "__proto__", name: "Mara" }, data[1], data[2]])
  expect(next[1]).toBe(data[1])
  expect(({} as { name?: string }).name).toBeUndefined()
})

it("takes only numbers in the empty cells of a number column", async () => {
  const helper = createColumnHelper<
    DataGridFeatures,
    { value: number | null }
  >()
  const columns = helper.columns([
    helper.accessor("value", { meta: { cellEdit: {} } })
  ])
  const changes: DataGridCellChange[] = []
  const host = document.createElement("div")
  document.body.append(host)
  const dispose = render(() => {
    const table = createTable({
      features: dataGridFeatures,
      columns,
      data: [{ value: null }, { value: null }, { value: 3 }]
    })
    return (
      <DataGrid table={table}>
        <DataGridCells onCellsChange={(next) => changes.push(...next)}>
          <DataGridContainer>
            <DataGridTable />
          </DataGridContainer>
        </DataGridCells>
      </DataGrid>
    )
  }, host)
  try {
    await settle()
    const cell = host.querySelector<HTMLElement>("tbody [role=gridcell]")!
    cell.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, isPrimary: true })
    )
    cell.focus()
    await settle()
    const clipboardData = new DataTransfer()
    clipboardData.setData("text/plain", "12\nhello")
    cell.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData, bubbles: true })
    )
    await settle()
    expect(changes.map(({ rowId, value }) => [rowId, value])).toEqual([
      ["0", 12]
    ])
  } finally {
    dispose()
    host.remove()
  }
})
