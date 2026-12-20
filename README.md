# CUhackit ’27

Website for the CUhackit ’27 hackathon (Clemson, 20-21 February 2027). The whole site
is a **simulated retro desktop OS**: a wallpaper, a grid of draggable app icons,
a taskbar, and draggable popup windows. There is one route and the page never
scrolls.

The site was built for Hello World 2026 and repurposed for CUhackit ’27; some
artwork still carries the old event's details. See
[Review feedback](#review-feedback-20-december-2026) and
[What still needs doing](#what-still-needs-doing).

Stack: Vite 7, React 19, TypeScript 5.9, React Router 7, SVGO 4. No CSS
framework, no state library, no tests.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | `tsc -b` type-check, then build to `dist/` |
| `npm run lint` | ESLint (flat config, react-hooks + react-refresh rules) |
| `npm run preview` | Serve the production build |
| `npm run optimize:svg` | Run SVGO over `public/icons` and `public/popups` in place |

`.claude/launch.json` defines the `cuhackit-27` dev server for the Claude
desktop preview pane.

## Architecture at a glance

```
main.tsx → App.tsx (BrowserRouter, single "/" route)
         → pages/HomePage.tsx          skip link, then picks a view
             ├─ components/TextVersion.tsx  → plain document (when switched on)
             ├─ views/DesktopView.tsx       → <Scene />        (≥ 820px wide)
             └─ views/MobileView.tsx        → <Scene mobile /> (< 820px wide)

views/Scene.tsx  ← almost everything lives here
  ├─ .desktop__surface   wallpaper + icon grid + popup layer
  │    ├─ <ul .desktop__icons>   DESKTOP_ICONS, positioned on a CSS grid
  │    └─ <Popup> × n            one per open window (components/Popup.tsx)
  └─ .desktop__taskbar   TRAY_LEFT | TRAY_APPS … [Plain text version] … TRAY_RIGHT + date
```

| File | Role |
| --- | --- |
| `src/views/Scene.tsx` | **The data and wiring.** `DESKTOP_ICONS`, `TRAY_*` arrays, link URLs, activation rules, icon drag/trash state, popup layer, auto-open timers. Start here. |
| `src/views/Scene.css` | Surface, icon grid, halo, taskbar, and the `.desktop--mobile` overrides |
| `src/popups/registry.ts` | **Popup definitions** (`POPUPS`) and per-artwork hit-area geometry (`*_CHROME`) |
| `src/components/Popup.tsx` / `.css` | One window: the SVG image plus transparent click/drag overlays |
| `src/hooks/useIconDrag.ts` | Pointer-driven icon dragging, grid snapping, drop-on-trash |
| `src/hooks/usePopups.ts` | Open windows, positions, z-order, cascade |
| `src/hooks/useWindowDrag.ts` | Free-form title-bar dragging with edge clamping |
| `src/hooks/useIsMobile.ts` | `MOBILE_BREAKPOINT = 820`, via `matchMedia` + `useSyncExternalStore` |
| `src/data/event.ts` | **Single source of truth for event facts** — name, date, venue, links. Change them here, not in a component. |
| `src/data/organizers.ts` | `ORGANIZERS` — the carousel's name/title/photo list |
| `src/data/faq.ts` | `FAQ` — the five questions and their answers |
| `src/data/rules.ts` | `RULES` — the five rules |
| `src/data/popupContent.ts` | **Transcriptions of the popup artwork** (see [Accessibility](#accessibility)) |
| `src/components/OrganizerCarousel.tsx` | The Organizers popup's cycling name, title and portrait |
| `src/components/PickerPanel.tsx` | The button-list windows (FAQs, Rules): buttons plus the panel they fill |
| `src/components/TextVersion.tsx` / `.css` | The accessible plain-document version of the whole site |
| `src/components/ContentBlocks.tsx` | Renders `popupContent` blocks, shared by the hidden copy and the text version |
| `src/hooks/useTextVersion.ts` | Text-version on/off, persisted in `localStorage`; lifts the viewport zoom lock |
| `src/index.css` | Reset, theme tokens, locked-viewport shell, `.visually-hidden` |
| `index.html` | Viewport meta (zoom disabled), link-preview metadata, Inter + VT323 fonts, favicon |
| `svgo.config.js` | SVGO settings — read its comment before changing it |

`DesktopView`/`MobileView` are three-line wrappers. Both form factors render the
**same `Scene`** so the arrangement can't drift; `mobile` only changes sizing,
disables dragging, and switches double-click to single tap.

## What every item does

Desktop icons open on **double-click** (desktop) or **single tap** (mobile).
Taskbar buttons act on a **single click** on both. An item has either a `popup`
(opens a window from the registry), a `url` (opens a new tab with
`noopener,noreferrer`), or neither (inert).

| Item | Where | Starting anchor | Action |
| --- | --- | --- | --- |
| Organizers | desktop | left 1, top 1 | popup `organizers` (cycling carousel) |
| Photos | desktop | left 2, top 1 | url → Box album (`PHOTO_ALBUM_URL`) |
| Contact Us | desktop | left 3, top 1 | popup `contact` |
| Tracks | desktop | left 1, top 2 | popup `tracks` (TBD artwork) |
| Mentor Form | desktop | left 2, top 2 | url → mentor interest form (`MENTOR_FORM_URL`) |
| Judging Form | desktop | left 3, top 2 | url → judge interest form (`JUDGING_FORM_URL`) |
| About | desktop | left 1, bottom 2 | popup `about` |
| Rules | desktop | left 1, bottom 1 | popup `rules` (five rules, one panel) |
| ~~Top Secret~~ | desktop | left 1, bottom 3 | commented out until nearer the event |
| Register | desktop | right 1, top 1 | url → participant registration form (`REGISTER_URL`) |
| Location | desktop | right 1, top 2 | url → Google Maps search |
| Schedule | desktop | right 1, top 3 | popup `schedule` |
| Hacker Guide | desktop | right 1, top 4 | popup `guide` (TBD artwork) |
| FAQ | desktop | right 2, bottom 1 | popup `faq` (five questions, one answer panel) |
| Trash | desktop | right 1, bottom 1 | drop target: deletes icons dropped on it |
| Power | taskbar left | — | — |
| Video | taskbar apps | — | url → Box album (same as Photos) |
| Mail | taskbar apps | — | — (desktop only; dropped on mobile, where the bar is tight) |
| Sponsors | taskbar apps | — | popup `sponsors` (TBD artwork) |
| Volume | taskbar right | — | — |
| Plain text version | taskbar centre | — | switches to the text version |
| Settings | taskbar right | — | popup `settings` |
| 02/20/2027 | taskbar far right | — | static text, VT323 (`EVENT_DATE_SHORT`) |
| Welcome | — | — | popup `welcome`, **auto-opens 3s after mount** |

## The icon grid

**Desktop** (`.desktop__icons` in `Scene.css`) is a uniform, auto-sized grid:

```css
--cell: min(176px, (100dvh - var(--taskbar-h) - var(--pad)*2 - var(--gap)*4) / 5);
grid-template-columns: repeat(auto-fill, minmax(var(--cell), 1fr));
grid-template-rows:    repeat(auto-fill, minmax(var(--cell), 1fr));
```

- The cell is derived from **height ÷ 5**, which guarantees **at least five rows**.
  That matters: the right-hand stack is four deep plus a bottom row, so at four
  rows Hacker Guide and Trash would collide. Taller windows get more rows.
- **Columns scale freely** — `auto-fill` fits as many cells as the width allows
  (8 at 1280×800, 10 at 1920×1080; shorter windows get smaller cells and so more
  columns). Every track is a real drop target; there is no dead spacer column.
- The glyph is `72.73%` of its cell (a 128px glyph in a 176px cell). Each icon
  can be nudged with `scale` (applied as a CSS transform; the cell clips overflow).

**Anchors** (`anchor: { left|right, top|bottom }`) are rendered with **CSS grid
negative line numbers**: `right: 1` becomes `grid-column: -2` (the last track).
This keeps edge-pinned icons on the edge at any column count with **zero
measurement**, so the layout is correct on first paint. Don't replace this with a
`ResizeObserver` — see *Testing notes*.

**Dragging** (`useIconDrag`, desktop only): pointer events with pointer capture,
4px threshold separating a click from a drag, snaps to the nearest track centre
(read from the *computed* track sizes, since `1fr` tracks are uneven). Dropping on
an occupied cell is rejected; dropping on the Trash deletes the icon. A dragged
icon becomes absolutely placed (`placed` state) and stops following its anchor.
There is deliberately **no drop preview** (removed at the user's request).

**Mobile** is the same arrangement on an explicit **4×5** grid
(`repeat(4, var(--cell))`). Four columns rather than five because width is what
starves the icons — at 375px the height axis allows a 145px cell while the width
axis caps it at 65px — and `right: 1` resolves to the last column whatever the
count, so dropping one needs no anchor changes. Icons render ~71px instead of
~53px. **Keep the cell formula's subtractions matching the box** (2 x `--pad`,
3 x `--gap` for four columns); leave a gap out and the tracks overflow the
content box and silently eat the padding.

The vertical slack sits in the **fourth** row, not the last, and every cell is
`align-self: end` — so rows 4 and 5 fall together against the bottom edge with
the empty space above them. (With the stretch on row 5, row 4 stayed pinned
under row 3 and its icons were stranded mid-screen.) Rows 1-3 and 5 are exactly
one cell tall, so the alignment only decides where row 4 lands. No dragging, no
deleting, and Mail is dropped from the taskbar.

The **halo** on hover/press/focus is `filter: drop-shadow(...)` on the glyph, so
it traces the artwork's silhouette rather than a box. `:active` is what carries
it on touch. Keyboard focus also gets an outline ring.

## Popups

Every popup is **one flat SVG** with the window chrome, title bar, buttons and
message baked in as paths — there are no addressable elements and no `<text>`.
So `Popup.tsx` renders the SVG as an inert `<img>` and lays **transparent
overlays** on top at percentage coordinates:

- a title-bar strip (drag handle, desktop only — not rendered on mobile)
- a Minimize button and a Close button (both currently just close the window)

Those percentages live in `registry.ts` as a `PopupChrome` per **artwork**.
Nearly every artwork has had different geometry, so most have their own
`*_CHROME` — the exception is `tbd.svg`, which three popups share. Eleven popups
are drawn by nine artworks:

| Popup | Aspect | Chrome | Notes |
| --- | --- | --- | --- |
| `settings` | 1.986 | `DEFAULT_CHROME` | full-width bar, 19.79% tall |
| `welcome` | 1.310 | `WELCOME_CHROME` | `placement: { left: 20, bottom: 14 }`, auto-opens |
| `contact` | 1.975 | `CONTACT_CHROME` | art inset 5.36 left / 3.41 top |
| `schedule` | 1.070 | `SCHEDULE_CHROME` | bar at left 7.60%, width 92.12% — art inset on the **left** |
| `about` | 1.114 | `ABOUT_CHROME` | bar at left 11.74%, width 88.07%. Artwork wrapped in a `matrix(1, 0, 0, 1, 31, 4)` group (+31/+4), which SVGO rewrites to `translate(31 4)` |
| `organizers` | 0.993 | `ORGANIZERS_CHROME` | also carries `ORGANIZERS_CAROUSEL` — a template, not a finished picture |
| `faq` | 1.028 | `FAQ_CHROME` | also carries `FAQ_PANEL` (`PopupPicker`) |
| `rules` | 1.059 | `RULES_CHROME` | also carries `RULES_PANEL` (`PopupPicker`) |
| `tracks`, `guide`, `sponsors` | 1.995 | `TBD_CHROME` | three popups, one `tbd.svg`. Separate entries because `usePopups` keys by id — sharing one would mean opening Sponsors merely raised Tracks' window |

**Positioning modes** (`Popup.tsx`): *centred* (default, and always on mobile),
*placed* (`def.placement` corner offsets, desktop only), *dragged* (absolute px
once the user moves it). The first two are pure CSS, so the responsive width
`clamp(300px, 34%, 560px)` stays the single source of truth. Mobile width is
`min(92%, 420px)`.

**Stacking** (`usePopups`): several windows can be open; opening one that's
already open just raises it; pressing a window raises it; new windows cascade by
28px. z-index is derived from state (`topZ + 1`) rather than a counter so
updaters stay pure under StrictMode.

**Dragging** (`useWindowDrag`) clamps so at least 48px of the window — including
its title bar — always stays inside the surface.

## Accessibility

The artwork is the problem: **every popup's copy is baked into its SVG as vector
paths**, so there is not a single `<text>` node in `public/popups`. A screen
reader reaching one of these windows finds an empty frame. Two things close that
gap.

**1. Transcriptions.** `src/data/popupContent.ts` holds a written version of each
popup's artwork. `Popup.tsx` renders it inside a `.visually-hidden` block, so the
simulated desktop reads correctly in place.

> **These must be kept in step with the artwork.** Re-export a popup with new
> wording and the transcription has to change with it, or assistive tech will
> confidently report the old copy. Nothing automated catches this.
>
> One deliberate exception: transcriptions write the event as "CUhackit ’27",
> with the apostrophe the artwork's lettering lacks, so the spoken name matches
> the rest of the site. Everything else follows the picture word for word.

**2. The text version.** Two ways in: a **"Plain text version" button in the
middle of the taskbar**, visible to everyone, and a skip link that is the first
focusable element on the page ("Switch to the text version of this site") for
anyone arriving by keyboard. Either swaps the whole desktop for an ordinary
scrolling document built from the same data — `event.ts`, `organizers.ts`,
`faq.ts`, `rules.ts` and `popupContent.ts` — so the two can't disagree. The
choice persists in `localStorage` under `cuhackit:text-version`.

The taskbar button sits between the two trays rather than being positioned at
the centre: `space-between` puts it within a few pixels of centre at every
width, and flex can never let it overlap them. Its label drops to "Plain text"
below 820px: the full label needs ~142px and the gap between the trays is ~112px
at 375px wide, even with Mail dropped.

Also worth knowing:

- **Icons open on double-click, which a keyboard cannot produce.** `Scene.tsx`
  carries an explicit Enter/Space handler for this; don't remove it assuming the
  click handler covers it.
- Opening a popup moves focus into it; Escape closes it and focus returns to the
  icon that opened it.
- The text version lifts the viewport's `user-scalable=no` (WCAG 1.4.4) and
  restores it on exit. The desktop keeps the lock, since it is a simulated OS.
- An item with no `popup` and no `url` announces itself as
  "(not available yet)" — `accessibleName` in `Scene.tsx` derives that from the
  entry alone, so an inert icon never presents as a button that does nothing.
- The text version leaves out `image` blocks (`omitImages` on `ContentBlocks`).
  They describe a picture inside the artwork, which helps where the artwork is
  on screen and reads oddly where it is not.

## Recipes

### Add a popup

1. Copy the SVG to `public/popups/<id>.svg`.
2. **Measure its chrome from the original file, before SVGO** (SVGO rewrites
   `#c0c0c0` to `silver` and can restructure groups):
   - Button faces are the small `fill="#c0c0c0"` squares near the top right.
     The **left one is Minimize** — confirm by finding its horizontal-bar glyph
     inside it.
   - The title bar is the full-width coloured bar starting at the frame's
     top-left corner (`grep` for paths starting at the frame's `M x y`).
   - **Check for a wrapping `<g transform="matrix(1, 0, 0, 1, dx, dy)">`.** If
     present, add `dx`/`dy` to every coordinate. Missing this is exactly what
     broke the About popup (overlays ~11% adrift, buttons unusable).
   - Convert to percentages of the **viewBox**: `x / vbWidth * 100`,
     `y / vbHeight * 100`. If the art is inset from the viewBox, give the title
     bar explicit `left`/`width`.
3. Add a `*_CHROME` constant and a `POPUPS` entry with
   `aspect: vbWidth / vbHeight`.
4. Set `popup: '<id>'` on the icon (or tray item) that should open it.
5. `npm run optimize:svg`.
6. **Verify against the rendered artwork, not your own constants.** Inline the
   SVG into a hidden div at the popup's exact rendered size, locate the button
   faces *geometrically* (small, square, top ~15% of the box — never by fill
   colour), and diff against the overlay rects; also check
   `document.elementFromPoint` at each button's centre returns the button.
   All nine artworks currently agree with their overlays to within 0.01%.

### Add a desktop icon

1. Copy the SVG to `public/icons/<name>.svg`.
2. **Normalize its viewBox** so it sizes like the rest: measure the artwork's
   bounding box (`svg.getBBox()` in the browser), then rewrite the root tag to a
   square centred on the art with the art filling 80% of it:
   `side = max(w, h) / 0.8`,
   `viewBox = "${cx - side/2} ${cy - side/2} ${side} ${side}"`,
   `width="128" height="128"`. Every current icon's longest axis then renders at
   the same size (75.2px at a 1280×800 window).
3. `npm run optimize:svg`.
4. Add an entry to `DESKTOP_ICONS` with an `anchor`, and optionally `popup`,
   `url`, or `scale`. Check the anchor doesn't collide with an existing one at
   the **5-row minimum on desktop** or on mobile's **4x5** grid — mobile is the
   tighter of the two, since `left: 3` and `right: 2` both land in column 3
   there.

### Add a link

Set `url` on any desktop icon or tray item. The accessible name automatically
gets "(opens in a new tab)".

### Tune an icon's optical size

Set `scale` (e.g. `1.15`). Normalization matches each icon's *longest axis*, so
tall narrow icons (Hacker Guide) read lighter than chunky ones; `scale` trims
that by eye. Clipping only kicks in above ~1.37×.

## Assets

| Asset | Notes |
| --- | --- |
| `public/icons/*.svg` | Normalized viewBoxes (see recipe), then SVGO'd. All are referenced by `DESKTOP_ICONS` or a `TRAY_*` array except `topSecret.svg`, whose entry is commented out. |
| `public/popups/*.svg` | SVGO'd. `about.svg` is **732KB** (dither paths plus an embedded JPEG) — still the heaviest popup by a wide margin. `tbd.svg` is drawn by three popups at once. |
| `public/organizers/*.jpg` | Carousel portraits — eight, 512x512, cropped square and centred on the face. The frame is 1:1 and crops rather than squashes, so square in means square out. |
| `public/popups/faq.svg`, `rules.svg` | Both paint their five buttons' labels, so the real wording lives in `data/faq.ts` and `data/rules.ts`, not on the buttons. |
| `public/wallpaper.svg` | The logo mark on a **transparent** ground (456KB, 138 embedded PNGs; SVGO saves almost nothing because the payload is raster). `--bg` fills the surface, so there is no image/colour boundary at all. Two hand edits to the export, both of which a re-export undoes: its viewBox was re-origined to `-28.613 -12.15 321.75 331.5` so the ink sits at the centre, and its drop shadow was stripped with `scripts/dehaze-wallpaper.py`. Desktop `46% auto`, mobile `61vmin auto`. |
| `public/favicon.png` | 128×128 crop of the logo mark, from the previous wallpaper raster. Same mark, so it still matches. |
| `public/og.png` | 1200×630 link-preview card, centre-cropped from the previous wallpaper raster. Same mark. Referenced by the `og:image` in `index.html`. |

**The `viewBox` is load-bearing.** Icon framing and every popup hit area are
percentages of it. SVGO 4 no longer strips it by default, but re-check after any
SVGO upgrade or config change.

Original source art lives outside the repo (`Desktop/Assets`,
`Desktop/fwcuhackitwebicons`, and the individual popup SVGs on the Desktop).

## Locked viewport

The page itself never scrolls, zooms, bounces, or pull-to-refreshes:

- `src/index.css` — `overflow: hidden; overscroll-behavior: none` on `html, body`,
  and `position: fixed; inset: 0` on `body` (the fixed position is what actually
  stops iOS rubber-banding).
- `index.html` — viewport meta `maximum-scale=1, user-scalable=no,
  viewport-fit=cover`. This disables pinch-zoom, a deliberate accessibility
  trade-off.
- `.desktop` is a `height: 100%` flex column; `.desktop__surface` uses
  `flex: 1; min-height: 0` so content shrinks rather than pushing the taskbar off.

Any pane that must scroll internally should use the `.scrollable` utility in
`index.css` (currently unused).

## Theme tokens

Defined on `:root` in `src/index.css`:

- The desktop uses `--bg` (`#1c1a2f`), `--ink`, `--taskbar-bg` (`#6ac9cd`),
  `--taskbar-ink` (`#1c1a2f`, 8.76:1 on the taskbar), `--taskbar-border`, and
  `--taskbar-h` (64px; 52px on mobile — the grid's cell size reads this).
- The text version uses `--muted`, `--accent` and `--border`. They are set here
  rather than in `TextVersion.css` so the whole palette stays in one place.
- `--surface` and `--mobile-bar-h` were unused leftovers and have been removed.

Fonts: Inter (UI) and VT323 (the pixel-font date), both from Google Fonts.

## Testing notes (read before verifying anything in the preview pane)

There are no automated tests; verification has been done in the Claude desktop
browser pane. That environment has quirks that produce false failures:

- **The pane is often hidden.** Screenshots then time out, and the document is
  `visibilityState: hidden`, which means `requestAnimationFrame`, `img.decode()`
  and **`ResizeObserver` never fire**, and CSS transitions freeze at their start
  value. Use `getBBox()`, `createImageBitmap()` (rasters only — it can't decode
  SVG), `getAnimations().forEach(a => a.finish())`, and DOM measurement instead.
- **Emulated resizes don't fire `resize`.** After `resize_window`, dispatch
  `window.dispatchEvent(new Event('resize'))` and read results in a **separate**
  call (React re-renders asynchronously). Dispatching resize and clicking in the
  same call remounts `Scene` and silently drops the click.
- **Crossing 820px remounts `Scene`**, discarding icon positions, deletions, and
  open popups, and restarting the Welcome timer. Expect this when testing both
  views in one tab.
- **Real mouse clicks can mis-target** when the pane is scaled (they hit-test to
  `<html>`). Synthetic `PointerEvent`s dispatched on the exact element are
  reliable; send a whole drag gesture (down → move → move → up) in **one** call.
- **`window.open` can't be verified end to end** — synthetic clicks aren't user
  gestures (`navigator.userActivation.hasBeenActive === false`), so the popup
  blocker rejects it. Stub `window.open` to capture its arguments instead.
- **The console buffer keeps stale HMR errors** across reloads. Confirm "zero
  errors" in a freshly created tab.
- **No ImageMagick / `sharp` in this checkout.** Crops, pixel scans and asset
  measurement were done by rendering in headless Chrome
  (`--headless --allow-file-access-from-files --screenshot`) and reading the
  result, or via canvas in the browser. On Windows machines, note that `convert`
  on PATH is `C:\Windows\System32\convert.exe`, the FAT→NTFS volume converter
  — never run it.

## Review feedback, 20 December 2026

Six points came back from a read-through of the live desktop. Five are fixed;
the one still open is recorded with what was measured, because the numbers
decide what the fix has to be.

1. ~~The welcome email's "from" box lowercased CUhackit, and "don't" had no
   apostrophe.~~ Fixed by a re-exported `welcome.svg` (20 December 2026). The
   transcription in `data/popupContent.ts` was updated to match.
2. ~~Maya Mack is missing from Meet the Organizers.~~ Added as the ninth and
   last entry. Her portrait is cropped from an Instagram screenshot, so it is
   384px and softer than the other eight; replace it if a full-resolution shot
   turns up.
3. **The Video/Photos link opens an empty folder.** Confirmed: the Box share
   resolves to a folder named "CUhackit 2027" that reports "There are no items
   in this folder." It is a *new* folder for this year, not last year's album,
   so the label "Photos and Videos from CUhackit '27" is right - there is just
   nothing in it until after the event. Both the Photos desktop icon and the
   Video tray app point at it. Decide whether to leave it empty, seed it with
   previous-event photos, or hide both items until there is something to show.
4. ~~The schedule window's white text fails contrast.~~ Fixed by a re-exported
   `schedule.svg` (20 December 2026). There is now no `#ffffff` anywhere in the
   artwork - the day headings, event labels and footer are `#000000` on the
   `#c0c0c0` window grey, **11.54:1**. Same agenda, same times, so the
   transcription in `data/popupContent.ts` was already correct and unchanged.
   Chrome re-measured before and after SVGO: identical to `SCHEDULE_CHROME`.

5. ~~About's body text is too small.~~ Fixed by a re-exported `about.svg`
   (20 December 2026). The copy was rewritten shorter - two paragraphs instead
   of three, 709 characters of transcript against 1,102 - and both columns are
   now set at the same size. Measured the same way as before: ink **7.7px ->
   9.4px**, line pitch **10.3px -> 13.5px** on a 1024px viewport. Chrome
   re-measured: identical to `ABOUT_CHROME`, so the overlays were untouched -
   but the file's wrapping offset changed from `(31, 4)` to `(36, 6)`, which is
   exactly the trap the comment on `ABOUT_CHROME` warns about. The
   transcription and the photo's description in `data/popupContent.ts` were
   rewritten to follow the new artwork.
6. ~~The background changes colour partway across.~~ Fixed, though not by the
   route the original diagnosis pointed at. The replacement wallpaper is the
   logo mark on a **transparent** ground, so `--bg` now paints the whole surface
   and there is no image/colour boundary left to show a seam - whatever the
   display's gamut. (The original diagnosis stands as a record: the old
   `wallpaper.webp` carried a 456-byte `ICCP` chunk while the CSS hex did not,
   and its own margin matched `--bg` to within 4/255, so a colour-management
   mismatch was the only candidate. It was never reproduced on an sRGB display,
   and the fix sidesteps it rather than confirming it.)

## What still needs doing

The site was built for Hello World 2026. The code has been repurposed for
CUhackit ’27, but some of it is waiting on content that doesn't exist yet.

**Live-facing and wrong:**

- **The three Google Forms turn a signed-out visitor away.** Register, Mentor
  Form and Judging Form all point at real forms now, but as of 17 December 2026
  each one redirects an anonymous visitor to a Google sign-in page instead of
  the form. Anyone without a Google account, or outside whichever organization
  the forms are restricted to, cannot respond. Fix it in Forms' own sharing
  settings; nothing in this repo can.
- **The link-preview copy still bills the event as one day.** `EVENT_DATE_LONG`
  and the schedule both say 20-21 February now, but the hand-written
  `description` and `og:description` in `index.html` still read "20 February
  2027" — a static HTML file cannot import `event.ts`, so the two are only kept
  together by hand. The taskbar's visible `02/20/2027` is deliberate: it is a
  clock readout with room for one date, and its spoken equivalent gives the
  range.

**Waiting on content:**

- **Three sections show the "still being finalized" window** rather than real
  content: Tracks, Hacker Guide and Sponsors. They share `tbd.svg`; see
  `POPUPS` in `popups/registry.ts` for what replacing one involves.
- **Rules 3 and 4 are proposals, not policy.** Rules 1, 2 and 5 came from the
  team; the middle two were filled in so the window is not half empty, and are
  flagged as such in `data/rules.ts`. Confirm or replace them.
- **Top Secret is held back until nearer the event.** Its entry in
  `DESKTOP_ICONS` is commented out and its artwork is still in
  `public/icons/topSecret.svg`, so bringing it back is uncommenting one line.
  Whatever it turns out to be still has to be designed and built.
- **Mail** is the only item left with no content and no window at all. It
  announces itself as not available (see [Accessibility](#accessibility)) but
  is no longer listed anywhere in the text version. Power and Volume are OS
  furniture and are meant to stay inert.

**Before launch:**

- **`og:image` is a relative path.** Discord, Slack and iMessage resolve it;
  Facebook does not. Once the site has a domain, make it absolute and add a
  matching `og:url`.
- **`index.html`'s link-preview copy repeats `event.ts` by hand**, because a
  static HTML file can't import TypeScript. Change one and change the other.

## Known issues and follow-ups

- **State is in memory only.** Icon moves and deletions reset on reload, and on
  crossing the mobile breakpoint. Deletion has no undo and no confirmation.
- **Mobile popup buttons** draw at 17–22px and are extended by a pseudo-element
  to ~21–26px wide by ~41–54px tall. Vertical growth is free; horizontal is not,
  since the artwork places the two buttons only a few px apart.
- **No keyboard way to move icons**; dragging is pointer-only.
- **Asset weight:** `wallpaper.svg` 456KB (196KB gzipped, against 84KB for the
  webp it replaced), `about.svg` 732KB, `power.svg` 138KB. Re-exporting those
  with flat fills/patterns instead of per-pixel paths would cut them sharply.
- The date in the taskbar is hard-coded text, not a clock.
- **Dead code:** `.scrollable` and `isDragging` returned by `useWindowDrag`.
  React Router is in use for a single route.
- `npm audit` flags a React Router advisory that applies only to RSC mode, which
  this SPA doesn't use.
- **No tests, no CI, no deploy config.** There is no `test` script, no
  `.github/`, and no host configuration.

## Conventions

- **Data lives in arrays/records, not JSX.** To change what an icon does, edit
  `DESKTOP_ICONS` / `TRAY_*` in `Scene.tsx` or `POPUPS` in `registry.ts`.
- Comments explain *why* — especially the non-obvious constraints above. Keep
  them accurate when you change behaviour.
- State updaters must stay **pure** (React double-invokes them under
  StrictMode). Live drag state is mirrored into refs for that reason.
- `setPointerCapture` is always wrapped in `try/catch`; it throws for an
  inactive pointer.
- Static files are referenced with absolute paths (`/icons/trash.svg`).
