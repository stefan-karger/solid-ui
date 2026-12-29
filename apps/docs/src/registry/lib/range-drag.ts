import {
  announce,
  bindDrag,
  bindHold,
  createAutoScroll,
  dragThreshold,
  isRTL,
  keepFocus,
  type AutoScrollOptions
} from "@ui-sdk/core"
import { createSignal, onCleanup } from "solid-js"

// Lets people draw, move and resize ranges, like the events of a calendar or
// the tasks of a plan. Ranges are numbers that count on from track to track, so
// one can run past the end of a week or of a day.

type Range = { start: number; end: number }
type RangeAction = "move" | "resize" | "delete"
/** A range as it looks while a pointer draws or changes it. */
type RangeDraft = Range & {
  id: string
  action: "draw" | "move" | "resize"
  /** Whether letting go here changes nothing. */
  isRefused?: boolean
}

const drawnRange = "drawn-range"

type RangeDragOptions = {
  /** The direction tracks run: across, like a week, or down, like a day. */
  axis: "x" | "y"
  /** The tracks in order. */
  tracks: () => string[]
  /** How long a track is, and the steps in it that ranges move by. */
  length: () => number
  step: () => number
  /** How long a range a click on an empty track makes. */
  size: () => number
  range: (id: string) => Range | undefined
  isLocked: (id: string) => boolean
  onChange: (id: string, range: Range, action: RangeAction) => void
  /** Whether a range can go where it's drawn, moved or resized to. */
  isAllowed: (id: string, range: Range, action: RangeAction | "draw") => boolean
  /** Whether people can draw a range, and what happens with it. */
  onDraw: () => ((range: Range) => void) | undefined
  /** What covers the edges of the element that scrolls, like a fixed column. */
  inset?: AutoScrollOptions["inset"]
  /** What screen readers hear after a key changed a range. */
  message: (id: string) => string
  /** What they hear when it isn't allowed. */
  refusal: () => string
}

const isControl = (event: Event) =>
  (event.target as Element).closest("button, a, [popover]") !== null

const useRangeDrag = (options: RangeDragOptions) => {
  const [draft, setDraft] = createSignal<RangeDraft | null>(null)
  const elements = new Map<string, HTMLElement>()
  let stop: (() => void) | undefined
  onCleanup(() => stop?.())

  const isAcross = options.axis === "x"

  // The step under the pointer, on the given track or on the nearest one.
  const stepAt = (x: number, y: number, only?: string) => {
    const boxes = options.tracks().flatMap((track, index) => {
      const el = elements.get(track)
      if (!el || (only !== undefined && track !== only)) return []
      const box = el.getBoundingClientRect()
      const [from, to, at] = isAcross
        ? [box.top, box.bottom, y]
        : [box.left, box.right, x]
      return { el, box, index, distance: Math.max(from - at, at - to, 0) }
    })
    if (boxes.length === 0) return 0
    const { el, box, index } = boxes.reduce((nearest, other) =>
      other.distance < nearest.distance ? other : nearest
    )
    const along = isAcross
      ? (isRTL(el) ? box.right - x : x - box.left) / box.width
      : (y - box.top) / box.height
    const steps = options.length() / options.step()
    const step = Math.min(Math.max(Math.floor(along * steps), 0), steps - 1)
    return index * steps + step
  }

  // Moves both ends, or one, which stops a step from the other.
  const changed = (
    range: Range,
    by: number,
    edge: "start" | "end" | undefined
  ): Range => {
    const step = options.step()
    if (!edge) return { start: range.start + by, end: range.end + by }
    const steps = Math.floor((range.end - range.start) / step)
    const most = Math.max(steps - 1, 0) * step
    return edge === "end"
      ? { start: range.start, end: range.end + Math.max(by, -most) }
      : { start: range.start + Math.min(by, most), end: range.end }
  }

  const isSame = (id: string, { start, end }: Range) => {
    const range = options.range(id)
    return range?.start === start && range.end === end
  }

  const drag = (
    el: HTMLElement,
    event: PointerEvent,
    only: string | undefined,
    toDraft: (from: number, to: number) => RangeDraft,
    commit: (draft: RangeDraft) => void,
    /** What a finger holds before it moves. */
    held: RangeDraft | false
  ) => {
    let pointer = { x: event.clientX, y: event.clientY }
    const from = stepAt(pointer.x, pointer.y, only)
    // A signal still reads as its old value when the last move and the release
    // come at once.
    let last: RangeDraft | undefined
    const show = (next: RangeDraft) => {
      const { id, action } = next
      last = {
        ...next,
        isRefused: !isSame(id, next) && !options.isAllowed(id, next, action)
      }
      setDraft(last)
    }
    const update = () => show(toDraft(from, stepAt(pointer.x, pointer.y, only)))
    if (held) show(held)
    const scroll = createAutoScroll({
      onScroll: update,
      inset: (scroller) => options.inset?.(scroller)
    })
    stop?.()
    const release = bindDrag(el, event, {
      threshold: dragThreshold,
      cancelOnEscape: true,
      onMove({ x, y }) {
        pointer = { x, y }
        scroll.update(x, y)
        update()
      },
      onEnd(_event, isCanceled) {
        scroll.stop()
        setDraft(null)
        if (last && !last.isRefused && !isCanceled) commit(last)
      }
    })
    stop = () => {
      release()
      scroll.stop()
    }
  }

  const change = (id: string, next: Range, action: RangeAction) => {
    if (!isSame(id, next)) options.onChange(id, next, action)
  }

  const draw = (el: HTMLElement, event: PointerEvent, track: string) => {
    const step = options.step()
    const isHeld = event.pointerType === "touch"
    drag(
      el,
      event,
      isAcross ? undefined : track,
      (from, to) => ({
        id: drawnRange,
        action: "draw",
        start: Math.min(from, to) * step,
        end: (Math.max(from, to) + 1) * step
      }),
      ({ start, end }) => options.onDraw()?.({ start, end }),
      isHeld && { id: drawnRange, action: "draw", ...clicked(event, track) }
    )
  }

  /** The range that a click on an empty track makes. */
  const clicked = ({ clientX, clientY }: MouseEvent, track: string) => {
    const at = stepAt(clientX, clientY, track) * options.step()
    const last = (options.tracks().indexOf(track) + 1) * options.length()
    const start = Math.min(at, last - options.size())
    return { start, end: start + options.size() }
  }

  const pull = (
    el: HTMLElement,
    event: PointerEvent,
    id: string,
    track: string
  ) => {
    const range = options.range(id)!
    const edge = (event.target as Element)
      .closest("[data-range-edge]")
      ?.getAttribute("data-range-edge") as "start" | "end" | undefined
    const action = edge ? "resize" : "move"
    drag(
      el,
      event,
      edge && !isAcross ? track : undefined,
      (from, to) => ({
        id,
        action,
        ...changed(range, (to - from) * options.step(), edge)
      }),
      ({ start, end }) => change(id, { start, end }, action),
      event.pointerType === "touch" && { id, action, ...range }
    )
  }

  // The page would scroll under a finger that holds something. This stays on an
  // element that a render replaces, since events of the finger still go there.
  const keepStill = (event: TouchEvent) => {
    if (draft() && event.cancelable) event.preventDefault()
  }

  // A mouse and a pen drag at once. Fingers scroll, so one rests for a moment
  // before it holds something.
  const bindPress = (
    canStart: (event: Event) => boolean,
    start: (el: HTMLElement, event: PointerEvent) => void
  ) => {
    let release: (() => void) | undefined
    onCleanup(() => release?.())
    return {
      ref(el: HTMLElement) {
        release?.()
        el.addEventListener("touchmove", keepStill, { passive: false })
        release = bindHold(el, {
          delay: 300,
          keys: [],
          onPress: ({ input, event }) => input === "touch" && canStart(event),
          onHold: ({ event }) => start(el, event as PointerEvent)
        })
      },
      onPointerDown(event: PointerEvent) {
        if (event.button !== 0 || event.pointerType === "touch") return
        if (canStart(event)) start(event.currentTarget as HTMLElement, event)
      }
    }
  }

  return {
    draft,
    /** Props for the element a track's ranges sit in. */
    track: (track: string) => {
      let element: HTMLElement | undefined
      onCleanup(() => {
        if (elements.get(track) === element) elements.delete(track)
      })
      const press = bindPress(
        (event) => !isControl(event) && options.onDraw() !== undefined,
        (el, event) => draw(el, event, track)
      )
      return {
        ...press,
        ref(el: HTMLElement) {
          element = el
          elements.set(track, el)
          press.ref(el)
        },
        onClick(event: MouseEvent) {
          if (isControl(event)) return
          const range = clicked(event, track)
          if (options.isAllowed(drawnRange, range, "draw"))
            options.onDraw()?.(range)
        }
      }
    },
    /** Props for a range's button on a track. */
    item: (id: string, track: string) => ({
      "data-range-id": id,
      ...bindPress(
        () => options.range(id) !== undefined && !options.isLocked(id),
        (el, event) => pull(el, event, id, track)
      ),
      onKeyDown(event: KeyboardEvent) {
        const range = options.range(id)
        if (!range || options.isLocked(id)) return
        // Renders can put the range on another track, as a new element.
        const follow = (selector: string) => {
          keepFocus(() => {
            const all = [track, ...options.tracks()]
            for (const name of all) {
              const found = elements
                .get(name)
                ?.querySelector<HTMLElement>(selector)
              if (found) return found
            }
            return undefined
          })
          queueMicrotask(() => announce(options.message(id)))
        }
        const isRefused = (next: Range, action: RangeAction) => {
          if (options.isAllowed(id, next, action)) return false
          announce(options.refusal())
          return true
        }
        if (event.key === "Delete" || event.key === "Backspace") {
          event.preventDefault()
          if (isRefused(range, "delete")) return
          options.onChange(id, range, "delete")
          return follow("button")
        }
        const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]
        const key = keys.indexOf(event.key)
        if (key < 0 || event.altKey || event.ctrlKey || event.metaKey) return
        const isAlong = key < 2 === isAcross
        const isBack =
          (key % 2 === 0) !== (key < 2 && isRTL(event.currentTarget as Element))
        if (event.shiftKey && !isAlong) return
        event.preventDefault()
        const by =
          (isAlong ? options.step() : options.length()) * (isBack ? -1 : 1)
        const next = changed(range, by, event.shiftKey ? "end" : undefined)
        const action = event.shiftKey ? "resize" : "move"
        if (!isSame(id, next) && isRefused(next, action)) return
        change(id, next, action)
        follow(`[data-range-id="${CSS.escape(id)}"]`)
      }
    })
  }
}

export {
  drawnRange,
  useRangeDrag,
  type Range,
  type RangeAction,
  type RangeDraft
}
