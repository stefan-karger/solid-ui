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
  /**
   * How far apart tracks start. More than the length when a part is hidden, and
   * 0 when keys can't move a range to another track.
   */
  every?: () => number
  step: () => number
  /** How long a range a click on an empty track makes. */
  size: (start: number) => number
  range: (id: string) => Range | undefined
  /** How long a range can get. */
  max?: () => number
  isLocked: (id: string) => boolean
  canResize: (id: string) => boolean
  /** Takes a range that a key changed to a place that shows, if there is one. */
  settle?: (
    range: Range,
    by: number,
    action: "move" | "resize"
  ) => Range | undefined
  onChange: (id: string, range: Range, action: RangeAction) => void
  /** Whether a range can go where it's drawn, moved or resized to. */
  isAllowed: (id: string, range: Range, action: RangeAction | "draw") => boolean
  /** Whether people can draw a range with an id, and what happens with it. */
  onDraw: (id: string) => ((range: Range) => void) | undefined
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
  // It changes with a step, not with every pixel.
  const [draft, setDraft] = createSignal<RangeDraft | null>(null, {
    equals: (a, b) =>
      a?.id === b?.id &&
      a?.action === b?.action &&
      a?.start === b?.start &&
      a?.end === b?.end &&
      a?.isRefused === b?.isRefused
  })
  const elements = new Map<string, HTMLElement>()
  let stop: (() => void) | undefined
  onCleanup(() => stop?.())

  const isAcross = options.axis === "x"
  const every = () => options.every?.() ?? options.length()

  // The start of the step under the pointer, on the given or nearest track.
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
    const last = Math.ceil(steps) - 1
    const step = Math.min(Math.max(Math.floor(along * steps), 0), last)
    return index * every() + step * options.step()
  }

  // Moves both ends, or one, which stops a step from the other or at the most.
  const changed = (
    range: Range,
    by: number,
    edge: "start" | "end" | undefined
  ): Range => {
    const step = options.step()
    if (!edge) return { start: range.start + by, end: range.end + by }
    const length = range.end - range.start
    const most = Math.max(Math.floor(length / step) - 1, 0) * step
    const room = Math.max((options.max?.() ?? Infinity) - length, 0)
    return edge === "end"
      ? { ...range, end: range.end + Math.min(Math.max(by, -most), room) }
      : { ...range, start: range.start + Math.max(Math.min(by, most), -room) }
  }

  const isSame = (id: string, { start, end }: Range) => {
    const range = options.range(id)
    return range?.start === start && range.end === end
  }

  // The app can change its rules or take a range away during a drag.
  const refuses = ({ id, action, ...range }: RangeDraft) => {
    if (action === "draw") return !options.isAllowed(id, range, action)
    if (!options.range(id) || options.isLocked(id)) return true
    return !isSame(id, range) && !options.isAllowed(id, range, action)
  }

  const drag = (
    el: HTMLElement,
    event: PointerEvent,
    only: string | undefined,
    toDraft: (from: number, to: number) => RangeDraft,
    commit: (draft: RangeDraft) => void
  ) => {
    // A finger has already rested on it, so it holds the range at once.
    const isHeld = event.pointerType === "touch"
    let pointer = { x: event.clientX, y: event.clientY }
    const from = stepAt(pointer.x, pointer.y, only)
    // A signal still reads as its old value when the last move and the release
    // come at once.
    let last: RangeDraft | undefined
    const update = () => {
      const next = toDraft(from, stepAt(pointer.x, pointer.y, only))
      last = { ...next, isRefused: refuses(next) }
      setDraft(last)
    }
    const scroll = createAutoScroll({
      onScroll: update,
      inset: (scroller) => options.inset?.(scroller)
    })
    stop?.()
    setDraft(null)
    if (isHeld) update()
    const release = bindDrag(el, event, {
      threshold: isHeld ? 0 : dragThreshold,
      cancelOnEscape: true,
      onMove({ x, y }) {
        pointer = { x, y }
        scroll.update(x, y)
        update()
      },
      onEnd(_event, isCanceled) {
        scroll.stop()
        setDraft(null)
        if (last && !isCanceled && !refuses(last)) commit(last)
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

  const draw = (
    el: HTMLElement,
    event: PointerEvent,
    track: string,
    id: string
  ) => {
    drag(
      el,
      event,
      isAcross ? undefined : track,
      (from, to) => {
        const start = Math.min(from, to)
        const end = Math.max(from, to) + options.step()
        const most = start + (options.max?.() ?? Infinity)
        return {
          id,
          action: "draw",
          start,
          end: Math.min(end, most)
        }
      },
      ({ start, end }) => options.onDraw(id)?.({ start, end })
    )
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
        ...changed(range, to - from, edge)
      }),
      ({ start, end }) => change(id, { start, end }, action)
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
          onHold({ event }) {
            if (!canStart(event)) return
            // It can be a part that a render removes on its own.
            event.target?.addEventListener("touchmove", keepStill as never, {
              passive: false
            })
            start(el, event as PointerEvent)
          }
        })
      },
      onPointerDown(event: PointerEvent) {
        if (event.button !== 0 || event.pointerType === "touch") return
        if (canStart(event)) start(event.currentTarget as HTMLElement, event)
      }
    }
  }

  /** Props for an element on a track that draws the range with an id. */
  const area = (track: string, id = drawnRange) => ({
    ...bindPress(
      (event) => !isControl(event) && options.onDraw(id) !== undefined,
      (el, event) => draw(el, event, track, id)
    ),
    onClick(event: MouseEvent) {
      const create = options.onDraw(id)
      if (!create || isControl(event)) return
      const at = stepAt(event.clientX, event.clientY, track)
      const last = options.tracks().indexOf(track) * every() + options.length()
      const size = options.size(at)
      const start = Math.min(at, last - size)
      const range = { start, end: start + size }
      if (options.isAllowed(id, range, "draw")) create(range)
    }
  })

  return {
    draft,
    area,
    /** Props for the element a track's ranges sit in. */
    track: (track: string) => {
      let element: HTMLElement | undefined
      onCleanup(() => {
        if (elements.get(track) === element) elements.delete(track)
      })
      const press = area(track)
      return {
        ...press,
        ref(el: HTMLElement) {
          element = el
          elements.set(track, el)
          press.ref(el)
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
        if (event.shiftKey && !(isAlong && options.canResize(id))) return
        const by = (isAlong ? options.step() : every()) * (isBack ? -1 : 1)
        if (!by) return
        event.preventDefault()
        const moved = changed(range, by, event.shiftKey ? "end" : undefined)
        const action = event.shiftKey ? "resize" : "move"
        const next = options.settle ? options.settle(moved, by, action) : moved
        if (!next) return announce(options.refusal())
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
