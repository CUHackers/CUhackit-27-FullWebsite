# Hello World 2026

Website for the Hello World 2026 hackathon (Clemson, 08/29/2026). The whole site
is a **simulated retro desktop OS**: a wallpaper, a grid of draggable app icons,
a taskbar, and draggable popup windows. There is one route and the page never
scrolls.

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

`.claude/launch.json` defines the `helloworld-2026` dev server for the Claude
desktop preview pane.

## Architecture at a glance

```
main.tsx → App.tsx (BrowserRouter, single "/" route)
         → pages/HomePage.tsx          picks a view via useIsMobile()
             ├─ views/DesktopView.tsx  → <Scene />          (≥ 820px wide)
             └─ views/MobileView.tsx   → <Scene mobile />   (< 820px wide)

views/Scene.tsx  ← almost everything lives here
  ├─ .desktop__surface   wallpaper + icon grid + popup layer
  │    ├─ <ul .desktop__icons>   DESKTOP_ICONS, positioned on a CSS grid
  │    └─ <Popup> × n            one per open window (components/Popup.tsx)
  └─ .desktop__taskbar   TRAY_LEFT | TRAY_APPS ……… TRAY_RIGHT + date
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
| `src/index.css` | Reset, theme tokens, locked-viewport shell |
| `index.html` | Viewport meta (zoom disabled), Inter + VT323 fonts, favicon |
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
| Organizers | desktop | left 1, top 1 | — |
| Photos | desktop | left 2, top 1 | url → Box album (`PHOTO_ALBUM_URL`) |
| Contact Us | desktop | left 3, top 1 | popup `contact` |
| Tracks | desktop | left 1, top 2 | — |
| About | desktop | left 1, bottom 3 | popup `about` |
| Rules | desktop | left 1, bottom 2 | — |
| Top Secret | desktop | left 1, bottom 1 | — |
| Register | desktop | right 1, top 1 | url → MLH event page |
| Location | desktop | right 1, top 2 | url → Google Maps search |
| Schedule | desktop | right 1, top 3 | popup `schedule` |
| Hacker Guide | desktop | right 1, top 4 | — |
| FAQ | desktop | right 2, bottom 1 | — |
| Trash | desktop | right 1, bottom 1 | drop target: deletes icons dropped on it |
| Power | taskbar left | — | — |
| Video | taskbar apps | — | url → Box album (same as Photos) |
| Mail, Sponsors | taskbar apps | — | — |
| Volume | taskbar right | — | — |
| Settings | taskbar right | — | popup `settings` |
| 08/29/2026 | taskbar far right | — | static text, VT323 |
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

**Mobile** is the same arrangement on an explicit **5×5** grid
(`repeat(5, var(--cell))`), sized by whichever axis is tighter; the last row
stretches so bottom-anchored icons hug the bottom edge. Glyphs are ~46px at 375px
wide. No dragging, no deleting.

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

Those percentages live in `registry.ts` as a `PopupChrome` per artwork. **Every
popup SVG so far has had different geometry**, so each has its own `*_CHROME`:

| Popup | Aspect | Title bar | Notes |
| --- | --- | --- | --- |
| `settings` | 1.986 | full width, 19.79% tall | uses `DEFAULT_CHROME` |
| `welcome` | 1.310 | full width, 13.10% | `placement: { left: 20, bottom: 14 }`, auto-opens |
| `contact` | 1.975 | full width, 19.20% | art inset 5.36 left / 3.41 top |
| `schedule` | 1.070 | left 7.60%, width 92.12% | art inset on the **left** |
| `about` | 1.114 | left 11.74%, width 88.07% | artwork wrapped in `<g transform="matrix(1, 0, 0, 1, 31, 4)">` (+31/+4) |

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
   All five popups currently agree with their artwork to within 0.01%.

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
   `url`, or `scale`. Check the anchor doesn't collide with an existing one on
   the 5-row minimum.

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
| `public/icons/*.svg` | Normalized viewBoxes (see recipe), then SVGO'd. `camera.svg` is unused. |
| `public/popups/*.svg` | SVGO'd. `about.svg` is **~1.1MB** (1,142 dither paths) — the heaviest asset by far. |
| `public/wallpaper.webp` | 5054×3092, cropped from the designer's export to remove a cyan bar and white strip. Its field colour is exactly `--bg` (`#1c1a2f`), so letterboxing is invisible. Desktop `75% auto`, mobile `contain`. |
| `public/favicon.png` | 128×128 crop of the wallpaper's logo mark. |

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

- In use: `--bg` (`#1c1a2f`), `--ink`, `--taskbar-bg` (`#6ac9cd`), `--taskbar-ink`
  (`#1c1a2f`, 8.76:1 on the taskbar), `--taskbar-border`, `--taskbar-h` (64px;
  52px on mobile — the grid's cell size reads this).
- **Unused leftovers:** `--surface`, `--muted`, `--accent`, `--border`,
  `--mobile-bar-h`.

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
- There is no image tooling on this Windows machine. `convert` on PATH is
  **`C:\Windows\System32\convert.exe` (the FAT→NTFS volume converter) — never run
  it.** Image crops were done via canvas in the browser.

## Known issues and follow-ups

- **State is in memory only.** Icon moves and deletions reset on reload, and on
  crossing the mobile breakpoint. Deletion has no undo and no confirmation.
- **Mobile popup buttons** are ~21–25px wide (vertically extended to ~41–45px);
  the artwork places them too close together to widen further without overlap.
- **No keyboard way to move icons**; dragging is pointer-only.
- **Asset weight:** `about.svg` ~1.1MB, `power.svg` ~138KB. Re-exporting those
  with flat fills/patterns instead of per-pixel paths would cut them sharply.
- The date in the taskbar is hard-coded text, not a clock.
- **Dead code:** `components/ScrollToTop.tsx` (the page can't scroll),
  `.scrollable`, the unused tokens above, `camera.svg`, and `isDragging` returned
  by `useWindowDrag`. React Router is in use for a single route.
- `npm audit` flags a React Router advisory that applies only to RSC mode, which
  this SPA doesn't use.
- The repository has no commits yet.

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
