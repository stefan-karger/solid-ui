# docs

## 1.11.1

### Patch Changes

- [#334](https://github.com/stefan-karger/solid-ui/pull/334) [`4abfc42`](https://github.com/stefan-karger/solid-ui/commit/4abfc42722bfa665238043f21b42390971676ec4) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Calendar** and **Tabs** write their selected styles as `data-selected:`, so Tailwind CSS IntelliSense no longer suggests shorter class names for them.

## 1.11.0

### Minor Changes

- [#243](https://github.com/stefan-karger/solid-ui/pull/243) [`a295099`](https://github.com/stefan-karger/solid-ui/commit/a29509946e2679508ecd76b897ebae1e4ebcb703) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Components and examples get their icons from an icon library: Lucide or [Solar](https://solar-icons.dev).

  **Breaking changes**

  - Registry items name icons with an `IconPlaceholder` instead of inline SVG and need solidui-cli with icon library support to install.
  - The component code on the docs imports its icons from `@lucide/solid`; the manual installation steps list it.

  **Docs**

  - The Create page has an Icon Library picker that switches the preview, and preset codes carry the icon library.
  - The home page and preview cards show Lucide icons instead of Hugeicons.
  - The Code Block examples label the wrap button "Wrap", and the Breadcrumb examples use "•" as a separator.

### Patch Changes

- Updated dependencies [[`a295099`](https://github.com/stefan-karger/solid-ui/commit/a29509946e2679508ecd76b897ebae1e4ebcb703)]:
  - @solid-ui/registry@0.2.0

## 1.10.0

### Minor Changes

- [#320](https://github.com/stefan-karger/solid-ui/pull/320) [`ee34fdc`](https://github.com/stefan-karger/solid-ui/commit/ee34fdc9eccdcdd365ccb33b79ba07c78194d79c) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Select** can filter a long list: pass a `SelectInput` and a `SelectEmpty` to `search` on `SelectContent`. Items show icons and other markup again, not only their text.

  **Phone Input** builds its country list on that Select. Enter picks the first match, and in Safari the number field takes focus after choosing a country.

### Patch Changes

- [#328](https://github.com/stefan-karger/solid-ui/pull/328) [`2ff5e06`](https://github.com/stefan-karger/solid-ui/commit/2ff5e065a1e2c86581a85c330f0cf23f97d330fc) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Keyboard focus and the highlighted item of menus and lists stay visible with forced colors (Windows high contrast). The rule is in `solid-ui.css`: run `npx solidui-cli init --force` to update it in an existing project.

  The choices of a **Questionnaire** show their focus ring.

- [#330](https://github.com/stefan-karger/solid-ui/pull/330) [`cb83d8a`](https://github.com/stefan-karger/solid-ui/commit/cb83d8af397912314b9fee2dac801c1ee3ad0eba) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Forced colors (Windows high contrast) show the remaining parts that vanished: the edge of dialogs, menus, tooltips and **Card**, the lines of **Separator**, **Resizable**, **Stepper** and **Timeline**, the bars of **Scroll Area**, **Delta Bar** and **Gantt**, and the current item of **Pagination**, **Stepper**, **Tree** and **Sidebar**. Menu items no longer have an outline each, only the highlighted one.

- [#329](https://github.com/stefan-karger/solid-ui/pull/329) [`9f7978f`](https://github.com/stefan-karger/solid-ui/commit/9f7978f303a4205641357052b56d6b570e9d64e8) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Forced colors (Windows high contrast) keep showing what is chosen and how far something is: the dot of a **Radio Group** and **Questionnaire**, the bar of **Progress**, **Slider** and **Switch**, and the chosen item of **Tabs**, **Toggle**, **Toggle Group** and **Calendar**.

- [#327](https://github.com/stefan-karger/solid-ui/pull/327) [`137714a`](https://github.com/stefan-karger/solid-ui/commit/137714aefed714c2675a99cb4705d4fbd7d9c50b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Invalid controls show keyboard focus again: the ring takes the focus color while the border stays red. This covers **Input**, **Textarea**, **Select**, **Native Select**, **Checkbox**, **Radio Group**, **Switch**, **Button**, **Combobox**, **Input Group**, **Questionnaire** and **Signature Pad** in every style, in light and dark mode.

- [#326](https://github.com/stefan-karger/solid-ui/pull/326) [`55c4c1b`](https://github.com/stefan-karger/solid-ui/commit/55c4c1bca4acb2fd4ae6ebe45e01d226313c189f) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Installed components no longer carry conflicting classes. **Autocomplete** and the search field of a **Select** show one focus ring instead of two, and the month and year menus of **Calendar** have the right corners in Lyra and Sera.

- [#322](https://github.com/stefan-karger/solid-ui/pull/322) [`6b7e68d`](https://github.com/stefan-karger/solid-ui/commit/6b7e68d7e06cf26c039ab7a756b810ea5625acbe) Thanks [@stefan-karger](https://github.com/stefan-karger)! - The first **Button Group** and **Dialog** examples render on the server like all others. The Button Group example on the Button page no longer fails to load now and then.

## 1.9.0

### Minor Changes

- [#318](https://github.com/stefan-karger/solid-ui/pull/318) [`463996b`](https://github.com/stefan-karger/solid-ui/commit/463996bc1616abeddc41b28649a3c8803250744f) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Trigger Menu** is now part of **Token Input**, so there is one field with suggestions instead of two components. `TokenInputMenu` takes the place of `TriggerMenu` with a `TriggerMenuContent`.

  Each trigger decides what a choice becomes: a token your app can read, or plain text with `insert`. For a field that holds only a string, pass `codec={plainTextCodec}`.

  A menu that loads its first suggestions now shows its loading message.

  **Breaking changes**

  - The `trigger-menu` item is gone. A `trigger-menu.tsx` you already have keeps working. For suggestions in a native `<input>` or `<textarea>`, use [UI SDK's Trigger Menu](https://ui-sdk.dev/docs/solid/components/trigger-menu).

## 1.8.0

### Minor Changes

- [#316](https://github.com/stefan-karger/solid-ui/pull/316) [`9810621`](https://github.com/stefan-karger/solid-ui/commit/9810621fb9144e04f2e6db0872f2ec6eed628875) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Token Input** and **Trigger Menu** take less code:

  - `TokenInputEditor` fits into an Input Group by itself. It replaces `InputGroupTokenInputEditor`, which is gone.
  - `<TriggerMenuContent />` lists the suggestions without any children, and `TriggerMenuStatus` is only needed for your own wording.
  - `TokenInputTokenText` cuts off a long label in a custom token.

  Long suggestions end with an ellipsis, a command's hint has the size of the text beside it, and tokens keep their place while the page loads. Tokens look like the chips of a Combobox. The examples are shorter, and both pages explain which of the two to use.

### Patch Changes

- [#316](https://github.com/stefan-karger/solid-ui/pull/316) [`9810621`](https://github.com/stefan-karger/solid-ui/commit/9810621fb9144e04f2e6db0872f2ec6eed628875) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Components run on UI SDK 0.1.0-beta.26. Dialogs and drawers keep the page's scroll position on pages whose `body` sets the overflow, a looping Carousel no longer throws when it hides mid-glide, a Select shows a label that arrives after its value, and a Menu closed by a press on blank space returns focus to its trigger.

## 1.7.0

### Minor Changes

- [#315](https://github.com/stefan-karger/solid-ui/pull/315) [`e045917`](https://github.com/stefan-karger/solid-ui/commit/e04591788ed73eacf67a40ae568371a5a9f880ec) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Add **Token Input** and **Trigger Menu**. A Trigger Menu opens suggestions while typing, like people after `@` and commands after `/`, in any textarea or input. A Token Input is a text field that keeps mentions, files and commands in one piece. The Prompt Input page shows how to use both in a message field, and `InputGroupAddon` now focuses a Token Input too.

  The lists of **Combobox**, **Autocomplete** and **Phone Input** scroll with the mouse wheel again. Copy the new `combobox` and `autocomplete` to get the fix.

  Several snippets on the AI Elements and Sidebar pages used React code that doesn't work in Solid. They are now written for Solid 2.

### Patch Changes

- [#313](https://github.com/stefan-karger/solid-ui/pull/313) [`01c1a74`](https://github.com/stefan-karger/solid-ui/commit/01c1a744096245efffc66d711bb7e47c5707995a) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Input Group** focuses a textarea too when you click an addon beside it. **Toast** fades without sliding when the system asks for reduced motion.

  The Prompt Input, Chat, Model Selector and Suggestion examples no longer send when Enter confirms text from an input method, like Japanese or Chinese. The animated Questionnaire example animates its questions again.

## 1.6.0

### Minor Changes

- [#308](https://github.com/stefan-karger/solid-ui/pull/308) [`6f22cf2`](https://github.com/stefan-karger/solid-ui/commit/6f22cf20e35982a11dcc0a702f2d6e55bc47297f) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Event Calendar** repeats events by a rule of iCalendar in `recurrence`, like `FREQ=WEEKLY;BYDAY=MO,WE`. People change or delete one occurrence and the others stay.

  `onEventsChange` now gets the events in the order you passed them.

- [#307](https://github.com/stefan-karger/solid-ui/pull/307) [`6342054`](https://github.com/stefan-karger/solid-ui/commit/6342054daf6883c92a2784b66883005115e44413) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Event Calendar** shows people, rooms or other `resources` side by side for a day. Events move between them by pointer and keyboard.

- [#306](https://github.com/stefan-karger/solid-ui/pull/306) [`134f497`](https://github.com/stefan-karger/solid-ui/commit/134f497356a105689fb6b2a4dbc446ec893ec2ef) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Event Calendar** has a `timeZone`. Events whose times are instants, like `2026-12-29T08:30:00Z`, show at the time of its clock, and new and changed events are instants again.

- [#305](https://github.com/stefan-karger/solid-ui/pull/305) [`d77d4d0`](https://github.com/stefan-karger/solid-ui/commit/d77d4d0a3ace4e51af9128d1a1481f89d00975b5) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Event Calendar** shows the days and hours you choose: a week without its weekend, a view of a few days, the hours from `startHour` to `endHour` and lines every 15 or 30 minutes. It also marks days off, numbers the weeks and tells you which days show, so you can load their events.

- [#310](https://github.com/stefan-karger/solid-ui/pull/310) [`6994578`](https://github.com/stefan-karger/solid-ui/commit/6994578bf1b91373ec65b999fee3aaf9a2afbd20) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Gantt** takes more `columns` after the names, and people can drag the edge of the names to make room for long ones. A task without dates gets them when people drag across its row, click it or press Enter there.

- [#309](https://github.com/stefan-karger/solid-ui/pull/309) [`a8e82ea`](https://github.com/stefan-karger/solid-ui/commit/a8e82ea494e6c494200493d69e14ddaeee19654e) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Gantt** shows more of a plan: scales of quarters and years, the dates that were planned below each bar, days off and the numbers of the weeks. `GanttPrevious`, `GanttNext` and `GanttTitle` go through the timeline, bars have a tooltip and content of your own, titles that don't fit go beside their bars, and a bar shows its dates while people drag it.

- [#311](https://github.com/stefan-karger/solid-ui/pull/311) [`f733f6d`](https://github.com/stefan-karger/solid-ui/commit/f733f6d83e5cca07903ba1559e0e5b61acc06eff) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Gantt** shows several bars in one row: a task with `inline` has its parts there, like the work of a person or the bookings of a room, and `onCreate` adds new ones.

- [#303](https://github.com/stefan-karger/solid-ui/pull/303) [`7b28ea1`](https://github.com/stefan-karger/solid-ui/commit/7b28ea1c4c39b173d12581a0d9ecaff73746da24) Thanks [@stefan-karger](https://github.com/stefan-karger)! - **Event Calendar** and **Gantt** can refuse changes: `canChange` and `canCreate` also run while people drag, and turn an event or a bar red where it can't go. On touch screens, hold an event, a bar or an empty time for a moment to drag it. Events in the hours can now be pulled at their start too.

## 1.5.0

### Minor Changes

- [#299](https://github.com/stefan-karger/solid-ui/pull/299) [`3a258aa`](https://github.com/stefan-karger/solid-ui/commit/3a258aa0f7aa9827ca0d3f40bdbc4a1c2377e1ed) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Add **Event Calendar**, which shows events by month, week, day or as a list. People draw a time to create an event, drag events to another time or day, across weeks and midnight too, and pull their ends. Arrow keys do the same. Every view follows the `locale` and right-to-left pages, and events keep the fields you add.

- [#301](https://github.com/stefan-karger/solid-ui/pull/301) [`c96a742`](https://github.com/stefan-karger/solid-ui/commit/c96a742f7a6d3f16971c9910c9e657d90a20ff89) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Add **Gantt**, which shows the tasks of a plan as bars on a timeline of days, weeks or months. People drag tasks to other dates and pull their ends, or use the arrow keys. Tasks nest, and show progress, milestones and arrows to the tasks that wait for them.

## 1.4.0

### Minor Changes

- [#297](https://github.com/stefan-karger/solid-ui/pull/297) [`97e6259`](https://github.com/stefan-karger/solid-ui/commit/97e62596ee0f5cd84dbcf4f795be9049ee33779c) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Combobox gets three more parts, and there are eight examples for common app patterns:

  - **Combobox**: `ComboboxSelectAll` chooses every matching option or a whole group, `ComboboxCreate` adds an option that isn't there yet, and `ComboboxChipsOverflow` keeps the chips on one line.
  - **New examples**: assign a person, rows per page, a form in a sheet with fixed buttons, a date range with presets, a password with its rules, a question before unsaved changes are lost, a locked checkbox that says why, and a Kanban board that puts a card back when saving fails.

- [#298](https://github.com/stefan-karger/solid-ui/pull/298) [`ce0db6c`](https://github.com/stefan-karger/solid-ui/commit/ce0db6c1877ce318c5ffb4210cf5ea34bc498d10) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Add **Phone Input**, which formats a phone number as it's typed and gives you one format to store, such as `+12015550123`. People choose the country from a searchable list, or type or paste a number that starts with `+`. Country names follow the `locale` you set.

### Patch Changes

- [#295](https://github.com/stefan-karger/solid-ui/pull/295) [`dbfd2be`](https://github.com/stefan-karger/solid-ui/commit/dbfd2beaea7808e9475e4f17a358a50a16b62b1a) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Correct faults in five examples:

  - **Combobox**: the search field in the popup takes the focus as it opens, so you can type right away. Clicking another field closes the popup without pulling the focus back.
  - **Collapsible** and **Sidebar**: chevrons turn and menu buttons stay highlighted while they're open.
  - **Input Group** and the AI message example: the copy buttons no longer say "Copied" when the browser has no clipboard, as on plain `http`.

## 1.3.0

### Minor Changes

- [#292](https://github.com/stefan-karger/solid-ui/pull/292) [`18f04b9`](https://github.com/stefan-karger/solid-ui/commit/18f04b9704c0e139450cb95d940f984d0133839f) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Add Sortable Tree and more ways to choose a time:

  - **Sortable Tree** is a new component. People move and nest its items by dragging or with the keyboard, and `accepts` decides where an item can go.
  - **Time Picker**: `granularity` adds seconds or leaves only hours, and `isTimeDisabled` blocks times, like booked ones. `TimePickerNow` and `TimePickerClear` are buttons for the space under the columns.

### Patch Changes

- [#291](https://github.com/stefan-karger/solid-ui/pull/291) [`9b7f113`](https://github.com/stefan-karger/solid-ui/commit/9b7f113d8f7d9e8367c96157505de0ef3e18fc28) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Fix faults in the form and drag components, and add what they lacked:

  - **Signature Pad**: `form` submits it with a form elsewhere on the page. A canceled reset keeps the ink, a `fieldset disabled` stops drawing, a lost pointer no longer blocks the next stroke, and a missing required signature focuses the pad.
  - **Time Picker**: the field keeps the focus while a time is typed, instead of losing it after the first digit. `min` and `max` with seconds, like `09:00:00`, no longer rule out the first minute. The columns are named in the picker's language.
  - **Autocomplete**: the suggestions are as wide as the whole field, with its addons and buttons.
  - **Color Picker**: the colors stay visible in Windows contrast themes.
  - **Sortable** and **Kanban**: `message` translates what screen readers hear.
  - **Tree**, **Number Field** and **File Upload** export UI SDK's controllers and helpers.
  - New examples: movable Kanban columns, start and end times, typing a signature, and files that are already saved.

## 1.2.3

### Patch Changes

- [#289](https://github.com/stefan-karger/solid-ui/pull/289) [`7dff9d0`](https://github.com/stefan-karger/solid-ui/commit/7dff9d0204c2bb2202b2554e5e50fd8d5fbccb23) Thanks [@wirunekaewjai](https://github.com/wirunekaewjai)! - Centers the Drawer handle when it sits inside a wrapper element. Reinstall Drawer to get the fix.

- [#290](https://github.com/stefan-karger/solid-ui/pull/290) [`a98e2a1`](https://github.com/stefan-karger/solid-ui/commit/a98e2a123fccc391129464b6c21eef13181c9886) Thanks [@wirunekaewjai](https://github.com/wirunekaewjai)! - Turns the Resizable handle to follow the divider in vertical groups. Reinstall Resizable to get the fix.

- [#287](https://github.com/stefan-karger/solid-ui/pull/287) [`961beeb`](https://github.com/stefan-karger/solid-ui/commit/961beebb657b990024904e76081089bc029f84b4) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Fixes visual faults in nine components. Reinstall the ones you use to get them.

  - **Attachment:** the remove button of a thumbnail has a background, so it stays visible on dark images.
  - **Button Group:** the last button keeps its rounded corners when a closed tooltip or other hidden content follows it. The corners and borders also mirror in right-to-left layouts.
  - **Calendar:** several months stack on small screens. Mira no longer puts a grey box behind the month's name.
  - **Carousel:** a vertical carousel has its arrows above and below, pointing up and down.
  - **Combobox:** the button that removes a chip has a small, centered icon.
  - **Message Scroller:** the button that scrolls to the end is opaque, so the text no longer shows through it.
  - **Sidebar:** the line beside a submenu disappears when the sidebar collapses to icons.
  - **Table:** headers align to the start in right-to-left layouts.
  - **Toggle Group:** joined toggles mirror their corners and borders in right-to-left layouts.

  The Combobox popup example opens below its button, and tall examples are no longer cut off in the docs.

## 1.2.2

### Patch Changes

- [#281](https://github.com/stefan-karger/solid-ui/pull/281) [`bf5182d`](https://github.com/stefan-karger/solid-ui/commit/bf5182d011f965f3896933847c39bbd8d76f6207) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Code samples meet WCAG AA contrast. In the GitHub themes the docs use, comments and function names fell below 4.5:1 on the code surfaces: they now take the shades GitHub's current themes use, `#59636e` and `#6639ba` in light mode and `#8b949e` for comments in dark mode. The registry highlighter behind `use-highlighted-code` replaces the same colors. Create's pickers name themselves by their visible label and value, such as "Style Rhea", instead of the label alone.

- [#284](https://github.com/stefan-karger/solid-ui/pull/284) [`bcb88c1`](https://github.com/stefan-karger/solid-ui/commit/bcb88c13cb1f614937341da61d2aff3692925f87) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Components are built and tested with `tw-animate-css` 1.5.0. In Chromium, dialogs, menus and other popups now open and close on the compositor, so their animations stay smooth while the page is busy. Existing projects get this by updating the package.

- [#279](https://github.com/stefan-karger/solid-ui/pull/279) [`41ede1d`](https://github.com/stefan-karger/solid-ui/commit/41ede1da8ce7504a9731f12dbe346780469b1f3c) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Docs pages are ready sooner on slow connections. Copy buttons, code tabs, accordions, the table of contents and the sidebar's scroll position no longer wait for the shared script chunk: on a slow 4G connection they work 0.9 to 1.7 seconds earlier. Registry sources follow the chosen style once the appearance control loads. Create fetches the other styles' stylesheets once the pointer or focus reaches its settings instead of on every visit, which saves 8 requests and about 125 KB on a visit that leaves the style alone.

## 1.2.1

### Patch Changes

- [#275](https://github.com/stefan-karger/solid-ui/pull/275) [`1eb1f15`](https://github.com/stefan-karger/solid-ui/commit/1eb1f156660a716c6bb00ded6e8cbdac1d423d9e) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Code Block reads its children once. Each line and token used to render several times, and hydration warned about every extra copy. Examples for Carousel, Progress, Input Group, Select and Tooltip now give screen readers a name for the carousel, the progress bar or the trigger, and the disabled-button tooltip uses `focusableWhenDisabled` so keyboard users reach it.

- [#278](https://github.com/stefan-karger/solid-ui/pull/278) [`1695e05`](https://github.com/stefan-karger/solid-ui/commit/1695e05bf77b1a87b0743f0d52e6910a586490ca) Thanks [@stefan-karger](https://github.com/stefan-karger)! - The docs respond faster. They load only the chosen style's CSS instead of all eight: every style recalculation matched each element against the rules of all of them, so opening a dialog or the search, or switching the color mode, took about twice as long. A page now downloads about 68 KB of CSS instead of 192 KB, compressed, and a style you switch to loads before it applies. The browser also skips the style and layout of code blocks off screen, which make up most of a page's elements, and the search list mounts when the pointer or focus reaches the search button, so it opens without a wait. On the home page and in Create, each example card hydrates once it scrolls into view, and cards hidden at the current width never do, which takes about half the work off loading the home page. The fonts presets can choose load only in Create, so the other pages leave out 111 font declarations, about 9 KB of compressed CSS. The Sidebar page loads its diagrams as AVIF at the size they show and only in the current color mode, once they scroll into view: about 12 KB instead of 161 KB of PNG. In Chromium browsers, a docs page starts loading while the pointer rests on its link, so it opens sooner on click. The styles write descendant rules as `[&_*]:` instead of `**:`, which the browser can rule out per element much faster, so components installed from the registry restyle faster too. Copy buttons read the code from the block they sit in, so pages no longer carry each code sample twice: about 8 % less compressed HTML across the docs.

- [#276](https://github.com/stefan-karger/solid-ui/pull/276) [`20d3301`](https://github.com/stefan-karger/solid-ui/commit/20d3301a10061cb89205dd7a2a937329402dd9d3) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Narrow docs pages no longer show an "On This Page" list above the content, and an opened example keeps its code open without a Collapse button over the first line, as on shadcn/ui. The table of contents stays in the right column on wide screens.

## 1.2.0

### Minor Changes

- [#268](https://github.com/stefan-karger/solid-ui/pull/268) [`fe97212`](https://github.com/stefan-karger/solid-ui/commit/fe972126f162779e94fa781e82992b3b8035149c) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Autocomplete suggests values while people type, and keeps any text they enter. Suggestions can be grouped, highlight what matched, complete inline or load from a server.

- [#264](https://github.com/stefan-karger/solid-ui/pull/264) [`a572df4`](https://github.com/stefan-karger/solid-ui/commit/a572df44e149f832ad1d0ad4a1b6fb955a635916) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Color Picker lets people choose a color from an area and sliders, type any CSS color, pick a preset or take one from the screen. It works in HSV, HSL, RGB and OKLCH.

- [#260](https://github.com/stefan-karger/solid-ui/pull/260) [`08bc0b4`](https://github.com/stefan-karger/solid-ui/commit/08bc0b47ee6b72edc7630ce1e935ea9f2b4d18de) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new File Upload takes files people choose, drop or paste, checks their type, size and number, and lists them as Attachments. It submits with a form through `name` and `required`. `FileUploadImage` previews an image before it uploads.

- [#266](https://github.com/stefan-karger/solid-ui/pull/266) [`2ff5432`](https://github.com/stefan-karger/solid-ui/commit/2ff5432912c0cf5bb8f8447890ce832b4dc2ce96) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Kanban is a board whose cards people move between columns by dragging, or with the keyboard. Columns can refuse a card, like one at its limit.

- [#260](https://github.com/stefan-karger/solid-ui/pull/260) [`08bc0b4`](https://github.com/stefan-karger/solid-ui/commit/08bc0b47ee6b72edc7630ce1e935ea9f2b4d18de) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Number Field is a number input with buttons, keyboard steps and drag to change. `format` shows currencies, percentages and units in any locale, and the value stays a plain number.

- [#261](https://github.com/stefan-karger/solid-ui/pull/261) [`a767a74`](https://github.com/stefan-karger/solid-ui/commit/a767a743962c831fa778679889d54c305672d1fc) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Rating collects a score from a row of stars, whole or half, with the mouse, touch or keyboard. With `readOnly` it shows any score, like an average of 4.2.

- [#259](https://github.com/stefan-karger/solid-ui/pull/259) [`4c4e2c0`](https://github.com/stefan-karger/solid-ui/commit/4c4e2c09fa2a60e61ffa25c102032d9b520b1862) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Signature Pad exports and redoes. `SignaturePadExport` downloads the signature as PNG, JPEG, SVG or path data, cropped to the ink, or hands the file to `onExport`. `signatureToBlob` and `signatureToSvg` do the same for a saved signature. `SignaturePadRedo` brings back an undone stroke. A pen now works while a palm rests on the pad, and the context menu no longer interrupts a stroke.

- [#257](https://github.com/stefan-karger/solid-ui/pull/257) [`b18e013`](https://github.com/stefan-karger/solid-ui/commit/b18e013b8549a89d2cc987861dcb1d1e59905c17) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Signature Pad lets people sign with a finger, a pen or the mouse. The signature is a string of SVG path data that stays sharp at any size, uses the theme's text color, and submits with a form through `name` and `required`. `SignaturePadUndo` and `SignaturePadClear` remove strokes.

- [#265](https://github.com/stefan-karger/solid-ui/pull/265) [`88517f9`](https://github.com/stefan-karger/solid-ui/commit/88517f9aadefa675774eee07a3ca2bab4d3da618) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Sortable lets people put a list, row or grid in order by dragging, or with the keyboard. Screen readers hear each step.

- [#260](https://github.com/stefan-karger/solid-ui/pull/260) [`08bc0b4`](https://github.com/stefan-karger/solid-ui/commit/08bc0b47ee6b72edc7630ce1e935ea9f2b4d18de) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Stepper shows the steps of a process, horizontally or vertically. `linear` locks later steps until the ones before them are completed, and focus moves to the new panel when the step changes. `StepperStatus` shows progress people can't change, like an order.

- [#263](https://github.com/stefan-karger/solid-ui/pull/263) [`c8c19a9`](https://github.com/stefan-karger/solid-ui/commit/c8c19a9b15c5745b12f7cb5a289a4bb3f95bd326) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Time Picker lets people type a time or choose it from columns of hours and minutes. It follows the clock of the page's language. `TimeInput` is the same field without the popup.

- [#262](https://github.com/stefan-karger/solid-ui/pull/262) [`5bd2fa2`](https://github.com/stefan-karger/solid-ui/commit/5bd2fa2350e65cce41e959f89b377eb15a1754e9) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Timeline shows dated events in order, like an activity log, a changelog or the progress of an order. It runs down the page or across it, with dots, icons or avatars on the line.

- [#269](https://github.com/stefan-karger/solid-ui/pull/269) [`43269a8`](https://github.com/stefan-karger/solid-ui/commit/43269a8d1fed72981584ced476846e974175df0f) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Tree shows a hierarchy, like files in folders, with branches that expand and collapse. Items can be selected one or many at a time, checked, rendered as links, or load their children when a branch opens.

### Patch Changes

- [#274](https://github.com/stefan-karger/solid-ui/pull/274) [`2072870`](https://github.com/stefan-karger/solid-ui/commit/20728706b19d851395c64e9811387a9c55ad7e68) Thanks [@stefan-karger](https://github.com/stefan-karger)! - The docs build with the published `@astrojs/solid-js` 8.0.1 and Astro 7.5 instead of a patched build of the Astro pull request. Islands that hydrate late, lazy islands in MDX and `client:only` slots now work without local fixes.

- [#273](https://github.com/stefan-karger/solid-ui/pull/273) [`3d12dbe`](https://github.com/stefan-karger/solid-ui/commit/3d12dbee094b8dd89f839035b50817eb892d9569) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Components import each UI SDK part module as a namespace, `import * as DialogPrimitive from "@ui-sdk/solid/dialog"`, like shadcn/ui's UI SDK base, instead of aliasing every part as `SdkXxx`. The components behave and look the same; a copied component shows a larger diff when you update it.

- [#267](https://github.com/stefan-karger/solid-ui/pull/267) [`6be5675`](https://github.com/stefan-karger/solid-ui/commit/6be567589066a7abfd6554d4edd9aadbb9e6f5ab) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Components run on UI SDK 0.1.0-beta.25. A Rating item hydrates its icon as plain children, and a Kanban list no longer reports `RUN_WITH_ANCESTOR_OWNER` in development.

## 1.1.1

### Patch Changes

- [#252](https://github.com/stefan-karger/solid-ui/pull/252) [`c2b28bb`](https://github.com/stefan-karger/solid-ui/commit/c2b28bb506ddd28c8715b2d126b78395775ec781) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A disabled Button that renders a link looks disabled and no longer reacts to hover. A disabled Button with `focusableWhenDisabled` is dimmed too and keeps its pointer events, so it can still show a tooltip.

- [#253](https://github.com/stefan-karger/solid-ui/pull/253) [`d777b59`](https://github.com/stefan-karger/solid-ui/commit/d777b5920780184d44c2b98e28be9bc21ea48c05) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Components are built and tested with Solid 2.0.5. Projects on an earlier Solid 2.0 patch don't need to update.

- [#249](https://github.com/stefan-karger/solid-ui/pull/249) [`744455e`](https://github.com/stefan-karger/solid-ui/commit/744455ea3d271547d5bba2804f62af9671ae8983) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Sonner toasts follow the selected style: each style's toast radius now wins over Sonner's own CSS, and toasts use the app's font instead of Sonner's system font stack.

## 1.1.0

### Minor Changes

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Button renders UI SDK's `Button`. An `onClick` that returns a Promise keeps the button pending until it settles, with `aria-busy` and `data-pending`, so a form can't submit twice; `focusableWhenDisabled` keeps a disabled button focusable. A Button that another part renders, like a dialog close or a combobox clear, keeps that part's `data-slot`.

  **Breaking changes**

  - `Button` and `AttachmentAction` take `render` instead of `as`: `<Button render={(part) => <a {...part} href="/login" />}>`.
  - `ButtonProps` is no longer generic, and `aria-pressed` takes `"true"`, `"false"` or `"mixed"` instead of a boolean.

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Calendar takes `captionLayout="dropdown"` to show styled month and year selects in place of the heading, and exports `CalendarMonthSelect` and `CalendarYearSelect` for custom layouts. The Month and Year Selector and Date of Birth examples use it.

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - The Carousel component exports `createCarouselController`, so a carousel can be paged from anywhere without importing from `@ui-sdk/solid/carousel`.

- [#246](https://github.com/stefan-karger/solid-ui/pull/246) [`cca76b7`](https://github.com/stefan-karger/solid-ui/commit/cca76b7cc2b3c85238664becb3113551771e9cbf) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Forms section shows how to build forms with Formisch and Valibot, with examples for inputs, textareas, selects, checkboxes, radio groups, switches, arrays and a complex form. TanStack Form follows once it supports Solid 2.

  `FieldError` accepts `errors={undefined}`, so `field.errors?.map(...)` passes straight through, and a `Field` shows its invalid styles whenever `data-invalid` is present, so `data-invalid={!!field.errors}` works with Solid 2's boolean attributes.

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Input renders UI SDK's `Input`, which adds `onValueChange`, `defaultValue`, a `controller` and the `data-filled`, `data-disabled`, `data-readonly` and `data-required` attributes.

  **Breaking changes**

  - A `value` makes the input controlled: pair it with `onValueChange`, since an `onInput` handler reads the value after the input has restored it. Use `defaultValue` for a starting value the user edits.

### Patch Changes

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Menubar builds on the Dropdown Menu components, so adding it also adds `dropdown-menu`. A Menubar label now has the muted color of a Dropdown Menu label.

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Components run on UI SDK 0.1.0-beta.24.

## 1.0.0

### Major Changes

- [#240](https://github.com/stefan-karger/solid-ui/pull/240) [`c5622a0`](https://github.com/stefan-karger/solid-ui/commit/c5622a071fc78e332ee2af021c309d652a4c1dec) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Solid UI v2: the docs and registry move to Solid 2 and UI SDK.

  - Components compose UI SDK primitives instead of Kobalte and Corvu, and examples use Solid 2 APIs.
  - The docs are rebuilt with Astro, MDX and Tailwind CSS 4, with eight visual styles, light and dark mode, and a preset editor.
  - The registry is published per style under `/r/styles/<style>/`. For a transition period, `/registry/` keeps serving the unchanged v1 components to `solidui-cli` 0.7.
  - Icons are inlined as SVG from Lucide, so components and examples no longer depend on `lucide-solid`.
  - New Installation, Vite, CLI and Migration pages, and the Shared Styles section shows the `solid-ui.css` that `solidui-cli` 1.0 generates.

### Patch Changes

- Updated dependencies [[`b99fde1`](https://github.com/stefan-karger/solid-ui/commit/b99fde1f55c44cf6dca7e6f5b54aa80ce95176f8)]:
  - @solid-ui/registry@0.1.0

## 0.5.1

### Patch Changes

- [`eeed205`](https://github.com/stefan-karger/solid-ui/commit/eeed205c4d8fa63e61d33d4ee8539b5d4a84b50e) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: isMobile now works correctly (#156)

- [`54b920c`](https://github.com/stefan-karger/solid-ui/commit/54b920c0f61c7da176a6ab728d4049dc6d12cb1c) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: delta-bar indicator know matches bar color

- [`27e6838`](https://github.com/stefan-karger/solid-ui/commit/27e6838c0a9c7262bd0f3e77a67a486036abd862) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: removed remaining ?? in favor of show

- [`cf9bf5b`](https://github.com/stefan-karger/solid-ui/commit/cf9bf5b42913d5428b538a665ee959e3b9133569) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add label,etc.. to select exports

- [`520da18`](https://github.com/stefan-karger/solid-ui/commit/520da188398055deba86dff75838f2c75775b4b3) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: remove bg blur from dialog (#160)

## 0.5.0

### Minor Changes

- [`c047e03`](https://github.com/stefan-karger/solid-ui/commit/c047e0330cb0887e11bcd8a80c568e3d2c1604d9) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Huge Update: Blocks, Sidebar, DataTable, DatePicker !!!

### Patch Changes

- [#147](https://github.com/stefan-karger/solid-ui/pull/147) [`185cf99`](https://github.com/stefan-karger/solid-ui/commit/185cf99f108c831b81ee896858497c998b7d216a) Thanks [@daelmaak](https://github.com/daelmaak)! - prevent layout bugs due to checkbox's positioning

## 0.4.3

### Patch Changes

- [#135](https://github.com/stefan-karger/solid-ui/pull/135) [`9cac3d4`](https://github.com/stefan-karger/solid-ui/commit/9cac3d472ba9ca39342bb8732e5e134b02a04b94) Thanks [@daelmaak](https://github.com/daelmaak)! - add: indeterminate state for checkbox

## 0.4.2

### Patch Changes

- [#129](https://github.com/stefan-karger/solid-ui/pull/129) [`529ed65`](https://github.com/stefan-karger/solid-ui/commit/529ed6509886441b95f4dd00d267c0657f6311d5) Thanks [@daelmaak](https://github.com/daelmaak)! - It makes sheet content vertically scrollable should it overflow the vertical space given by the viewport.

## 0.4.1

### Patch Changes

- [#96](https://github.com/stefan-karger/solid-ui/pull/96) [`d757250`](https://github.com/stefan-karger/solid-ui/commit/d757250c5d178531607e67b5e040f424876676d2) Thanks [@GiyoMoon](https://github.com/GiyoMoon)! - fix hydration issue in drawer-dialog example

## 0.4.0

### Minor Changes

- [`c9c4eda`](https://github.com/stefan-karger/solid-ui/commit/c9c4eda96deda495801cdf35a595157f53a11d61) Thanks [@stefan-karger](https://github.com/stefan-karger)! - tailwind preset moved back into config & dark-mode fix for root.css

## 0.3.0

### Minor Changes

- [`4d115f1`](https://github.com/stefan-karger/solid-ui/commit/4d115f1498579e447ac2bef35f228a6682f455b1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - all eslint/prettier problems are finally fixed & update to tailwind 3.4 (for size-x)

### Patch Changes

- [#60](https://github.com/stefan-karger/solid-ui/pull/60) [`d3d24a9`](https://github.com/stefan-karger/solid-ui/commit/d3d24a9baf94c963af53938b00d993c9a8f7ff52) Thanks [@GiyoMoon](https://github.com/GiyoMoon)! - Add transitions to the drawer component

## 0.2.0

### Minor Changes

- [`124f247`](https://github.com/stefan-karger/solid-ui/commit/124f247bbf506d9142575ad6c7cbe86bb7b85ac4) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add Pagination component

## 0.1.7

### Patch Changes

- [`6c935ed`](https://github.com/stefan-karger/solid-ui/commit/6c935ed5ded57937770a7e025424b8368f997b7a) Thanks [@stefan-karger](https://github.com/stefan-karger)! - switch from windows linebreaks (\r\n) to unix linebreaks (\n)

## 0.1.6

### Patch Changes

- [`fb995e4`](https://github.com/stefan-karger/solid-ui/commit/fb995e4ce48774a5551ba17c06a253c5be769977) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: added RadioGroupItemLabel

- [`d9cafce`](https://github.com/stefan-karger/solid-ui/commit/d9cafcef3966bafc5ff315636efe1fad2d8eb155) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: no more event bubbling on dropdown menu on mobile (#4)

## 0.1.5

### Patch Changes

- [#37](https://github.com/stefan-karger/solid-ui/pull/37) [`807b417`](https://github.com/stefan-karger/solid-ui/commit/807b4171e2c0aaad3e08858082f2fa76eb47a875) Thanks [@michaelessiet](https://github.com/michaelessiet)! - fix: changed search api url

- [#37](https://github.com/stefan-karger/solid-ui/pull/37) [`807b417`](https://github.com/stefan-karger/solid-ui/commit/807b4171e2c0aaad3e08858082f2fa76eb47a875) Thanks [@michaelessiet](https://github.com/michaelessiet)! - feat: add more examples

## 0.1.4

### Patch Changes

- [`cdb3cb1`](https://github.com/stefan-karger/solid-ui/commit/cdb3cb12116790a170b64186432340d91821157e) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: fixing release workflow

## 0.1.3

### Patch Changes

- [#26](https://github.com/stefan-karger/solid-ui/pull/26) [`c283e78`](https://github.com/stefan-karger/solid-ui/commit/c283e78feeba71a3cfcd3dac0464bd66ad8d6c29) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Changes:

  - add examples to docs frontpage
  - add npmjs publishing to workflow

## 0.1.2

### Patch Changes

- [`49f64c1`](https://github.com/stefan-karger/solid-ui/commit/49f64c1a0fcc1f079d885582922abd7de84509d1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add alert component

- [`9c2fc7d`](https://github.com/stefan-karger/solid-ui/commit/9c2fc7d8599b326ba156e22d16ce139de4058de9) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add alert-dialog component

- [`27f2321`](https://github.com/stefan-karger/solid-ui/commit/27f23214bf912ab4ea828a04298503643094f6c6) Thanks [@stefan-karger](https://github.com/stefan-karger)! - changed changeset PR title

- [`2267718`](https://github.com/stefan-karger/solid-ui/commit/2267718ad3a423b89ca972fda9452099b84da1a1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - added collapsible docs

- [`2b4c429`](https://github.com/stefan-karger/solid-ui/commit/2b4c429eb8e093a6f07b66f6190b6c22b5b7d163) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add hover-card component

- [`b7df68c`](https://github.com/stefan-karger/solid-ui/commit/b7df68cd68ec60653f7bfe7edc9f09555e43361e) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add context-menu component

- [`7ab72bc`](https://github.com/stefan-karger/solid-ui/commit/7ab72bc34a5639c08661a7f191efd2201a768c18) Thanks [@stefan-karger](https://github.com/stefan-karger)! - finish combobox component

- [`d2c27aa`](https://github.com/stefan-karger/solid-ui/commit/d2c27aaa50aa57655875c45409fe3db03b3da218) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add slider component

## 0.1.1

### Patch Changes

- [`55162eb`](https://github.com/stefan-karger/solid-ui/commit/55162eb29c0e48b65ae1687b69bb9474832ce8e1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fixing small bugs
