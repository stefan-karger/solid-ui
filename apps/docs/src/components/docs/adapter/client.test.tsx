import bootstrap from "@astrojs/solid-js/client.js"
import type { JSX } from "@solidjs/web"
import { createSignal, onCleanup } from "solid-js"
import { afterEach, describe, expect, it, vi } from "vitest"

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))
afterEach(async () => {
  for (const element of document.querySelectorAll("astro-island"))
    element.dispatchEvent(new Event("astro:unmount"))
  await flush()
  document.body.innerHTML = ""
})

function island() {
  const element = document.createElement("astro-island")
  element.setAttribute("ssr", "")
  document.body.append(element)
  return element
}

describe("Astro client contract", () => {
  it("normalizes slot names for client-only islands", async () => {
    for (const slotName of ["named-slot", "named_slot"]) {
      const element = island()
      const Component = (props: {
        children?: JSX.Element
        namedSlot?: JSX.Element
      }) => (
        <section>
          {props.children}
          <aside>{props.namedSlot}</aside>
        </section>
      )
      await bootstrap(element)(
        Component,
        {},
        { default: "<b>Default</b>", [slotName]: "<i>Named</i>" },
        { client: "only" }
      )
      await flush()
      expect(element.querySelector("aside")?.textContent).toBe("Named")
      expect(element.querySelector("b")?.textContent).toBe("Default")
    }
  })

  it("skips an island that unmounts before its queued startup", async () => {
    const element = island()
    const Component = vi.fn(() => <p>Should not mount</p>)
    const ready = bootstrap(element)(Component, {}, {}, { client: "only" })
    element.dispatchEvent(new Event("astro:unmount"))
    await ready
    expect(Component).not.toHaveBeenCalled()
  })

  it("cleans up an island exactly once", async () => {
    const element = island()
    const cleanup = vi.fn()
    const Component = () => {
      const [count, setCount] = createSignal(0)
      onCleanup(cleanup)
      return (
        <button onClick={() => setCount(count() + 1)}>count: {count()}</button>
      )
    }
    const mount = bootstrap(element)
    await mount(Component, {}, {}, { client: "only" })
    await flush()
    element.querySelector("button")!.click()
    await flush()
    expect(element.textContent).toBe("count: 1")
    element.dispatchEvent(new Event("astro:unmount"))
    element.dispatchEvent(new Event("astro:unmount"))
    expect(cleanup).toHaveBeenCalledTimes(1)
  })
})
