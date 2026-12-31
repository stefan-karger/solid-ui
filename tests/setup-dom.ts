// UI SDK development warnings throw instead of logging, so tests catch them.
Object.assign(globalThis, { __UI_SDK_STRICT__: true })

// DOM emulators do not implement the browser's top layer or layout visibility.
if (typeof document !== "undefined") {
  HTMLElement.prototype.showPopover = function () {}
  HTMLElement.prototype.hidePopover = function () {}
  Element.prototype.getAnimations = () => []
  Element.prototype.scrollIntoView = function () {}
  Element.prototype.checkVisibility = () => true
  document.elementFromPoint = () => null
  document.elementsFromPoint = () => []
}
