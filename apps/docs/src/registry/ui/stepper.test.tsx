import { render } from "@solidjs/web"
import { settle } from "@ui-sdk/core/testing"
import { createSignal, For } from "solid-js"
import { expect, it } from "vitest"

import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperTitle,
  StepperTrigger,
  type StepperProps
} from "./stepper"

const steps = ["cart", "shipping", "payment"]

function show(props: Partial<StepperProps>) {
  const host = document.createElement("div")
  document.body.append(host)
  const dispose = render(
    () => (
      <Stepper steps={steps} {...props}>
        <StepperList>
          <For each={steps}>
            {(step) => (
              <StepperItem value={step}>
                <StepperTrigger>
                  <StepperIndicator />
                  <StepperTitle>{step}</StepperTitle>
                </StepperTrigger>
              </StepperItem>
            )}
          </For>
        </StepperList>
        <For each={steps}>
          {(step) => (
            <StepperPanel value={step}>
              <StepperPrevious />
              <StepperNext />
            </StepperPanel>
          )}
        </For>
      </Stepper>
    ),
    host
  )
  const triggers = [
    ...host.querySelectorAll<HTMLElement>("[data-slot=stepper-trigger]")
  ]
  return {
    triggers,
    panel: () =>
      host.querySelector<HTMLElement>(
        "[data-slot=stepper-panel]:not([hidden])"
      )!,
    current: () =>
      triggers.findIndex((el) => el.getAttribute("aria-current") === "step"),
    locked: () =>
      triggers.map((el) => el.getAttribute("aria-disabled") === "true"),
    completed: () => triggers.map((el) => el.hasAttribute("data-completed")),
    [Symbol.dispose]() {
      dispose()
      host.remove()
    }
  }
}

const press = async (key: string) => {
  document.activeElement!.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
  )
  await settle()
}

const frame = () => new Promise((done) => requestAnimationFrame(done))

it("moves between triggers with the arrow keys and selects on press", async () => {
  using view = show({})
  await settle()
  expect(view.triggers.map((el) => el.tabIndex)).toEqual([0, -1, -1])
  view.triggers[0]!.focus()
  await press("ArrowRight")
  expect(document.activeElement).toBe(view.triggers[1])
  expect(view.current()).toBe(0)
  view.triggers[1]!.click()
  await settle()
  await frame()
  expect(view.current()).toBe(1)
  expect(view.completed()).toEqual([true, false, false])
  expect(document.activeElement).toBe(view.triggers[1])
})

it("locks later steps when linear and moves focus to the new panel", async () => {
  using view = show({ linear: true })
  await settle()
  expect(view.locked()).toEqual([false, true, true])
  view.triggers[2]!.click()
  await settle()
  expect(view.current()).toBe(0)

  const cart = view.panel()
  const next = cart.querySelector<HTMLElement>("[data-slot=stepper-next]")!
  next.focus()
  next.click()
  await settle()
  await frame()
  expect(view.current()).toBe(1)
  expect(view.panel()).not.toBe(cart)
  expect(document.activeElement).toBe(view.panel())
  const label = view.panel().getAttribute("aria-labelledby")!
  expect(document.getElementById(label)?.textContent).toBe("shipping")
})

it("takes completed steps from the app", async () => {
  using view = show({ linear: true, completed: ["cart", "shipping"] })
  await settle()
  expect(view.completed()).toEqual([true, true, false])
  expect(view.locked()).toEqual([false, false, false])
})

it("keeps Next locked until the app completes the current step", async () => {
  const [completed, setCompleted] = createSignal<string[]>([])
  using view = show({
    linear: true,
    get completed() {
      return completed()
    }
  })
  await settle()
  const next = view
    .panel()
    .querySelector<HTMLElement>("[data-slot=stepper-next]")!
  expect(next.getAttribute("aria-disabled")).toBe("true")
  next.click()
  await settle()
  expect(view.current()).toBe(0)
  setCompleted(["cart"])
  await settle()
  next.click()
  await settle()
  expect(view.current()).toBe(1)
})
