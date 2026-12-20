/**
 * Popup windows.
 *
 * Each popup is a single flat SVG: the chrome, title bar, minimize/close buttons
 * and the message are all baked in as vector paths. There are no addressable
 * elements inside and no <text> nodes, so nothing can be wired to the artwork
 * itself. Instead the image is rendered as-is and transparent hit areas are laid
 * over it, positioned by percentage.
 *
 * The percentages below were measured out of `settings popup.svg`
 * (viewBox 309.75 x 156):
 *
 *   title bar (#945ede)  y 1.35 -> 32.23, full width
 *   minimize             x 264.84 -> 279.82, y 8.59 -> 23.58
 *   close (X)            x 283.38 -> 298.36, y 8.59 -> 23.58
 */

import { FAQ } from '../data/faq';
import { RULES } from '../data/rules';

export type Box = { left: number; top: number; width: number; height: number };

export type PopupChrome = {
    /**
     * Drag handle. `left`/`width` default to the full box; set them when the
     * window art is inset from the viewBox, so the strip matches the bar the
     * user can actually see rather than reaching into empty space.
     */
    titleBar: { top: number; height: number; left?: number; width?: number };
    minimize: Box;
    close: Box;
};

/**
 * Geometry for a popup whose artwork is a *template* rather than a finished
 * picture: the SVG leaves bands blank and this says where the live content goes.
 *
 * Same idea as PopupChrome — percentages of the viewBox, measured off the
 * rendered artwork — except these overlays are opaque and carry content instead
 * of being transparent hit areas.
 */
export type PopupCarousel = {
    /** Band above the portrait. */
    name: Box;
    /** Band below the portrait, between the two arrows. */
    title: Box;
    /**
     * The portrait sits here. The artwork paints an *opaque* checkerboard in
     * this box, so the image has to cover it exactly — a gap shows as checks.
     */
    photo: Box;
    prev: Box;
    next: Box;
};

/**
 * Geometry for a *picker* window: a column of buttons down the left and a panel
 * on the right that fills with whichever one is chosen. Both the FAQ and the
 * Rules windows are built this way.
 *
 * Unlike PopupCarousel's bands, the buttons here are *already drawn* — the
 * artwork paints "QUESTION 1" or "Rule 1" on them. So these boxes are
 * transparent hit areas like the window furniture, not content overlays; only
 * `panel` carries anything visible.
 */
export type PickerEntry = {
    /** Shown above the body, where an entry has a title of its own. */
    heading?: string;
    body: string;
};

export type PopupPicker = {
    /** One per painted button, top to bottom. */
    buttons: Box[];
    /** The tan panel on the right. */
    panel: Box;
    /** The word the artwork paints on each button, used in accessible names. */
    label: string;
    /**
     * Head each panel with "<label> <n>:" instead of the entry's own heading.
     * For a list whose items have no title of their own — the rules — this is
     * what tells you which one you are reading now that the buttons carry no
     * selected state.
     */
    numbered?: boolean;
    /** Heading colour, since the panel is tan in every picker window. */
    headingColor?: string;
    /** What the buttons choose between, in button order. */
    entries: PickerEntry[];
};

/** Measured from `settings.svg` (viewBox 309.75 x 156). */
export const DEFAULT_CHROME: PopupChrome = {
    titleBar: { top: 0.87, height: 19.79 },
    minimize: { left: 85.5, top: 5.51, width: 4.84, height: 9.61 },
    close: { left: 91.49, top: 5.51, width: 4.84, height: 9.61 },
};

/**
 * Measured from `welcome.svg` (viewBox 199.5 x 152.25). Its window furniture is
 * genuinely different from the settings one — a shorter title bar (#1700d1) and
 * larger, differently placed buttons — so it needs its own numbers.
 *
 *   title bar  y 0.01 -> 19.95
 *   minimize   x 165.25 -> 177.05, y 3.88 -> 15.67
 *   close      x 180.86 -> 192.64, y 3.88 -> 15.67
 */
export const WELCOME_CHROME: PopupChrome = {
    titleBar: { top: 0.01, height: 13.1 },
    minimize: { left: 82.83, top: 2.55, width: 5.91, height: 7.75 },
    close: { left: 90.66, top: 2.55, width: 5.91, height: 7.75 },
};

/**
 * Measured from `contact.svg` (viewBox 235.5 x 119.25). The window art is inset
 * from the viewBox edges (5.36 left, 3.41 top) to leave room for its shadow, so
 * these percentages are relative to the whole box, not the window.
 *
 *   title bar  y 3.41 -> 26.31 (#945ede)
 *   minimize   x 192.92 -> 207.83, y 7.26 -> 22.16
 *   close      x 211.36 -> 226.27, y 7.26 -> 22.16
 */
export const CONTACT_CHROME: PopupChrome = {
    titleBar: { top: 2.86, height: 19.2 },
    minimize: { left: 81.92, top: 6.09, width: 6.33, height: 12.5 },
    close: { left: 89.75, top: 6.09, width: 6.33, height: 12.5 },
};

/**
 * Measured from `schedule.svg` (viewBox 298.5 x 279). The window art is inset
 * 22.67 from the left, so the title bar is given explicit left/width rather
 * than spanning the whole box.
 *
 *   title bar  x 22.67 -> 297.65, y 3.61 -> 31.11 (#fd0200)
 *   minimize   x 252.26 -> 267.24, y 9.93 -> 24.91
 *   close      x 270.79 -> 285.76, y 9.93 -> 24.91
 */
export const SCHEDULE_CHROME: PopupChrome = {
    titleBar: { left: 7.6, width: 92.12, top: 1.3, height: 9.86 },
    minimize: { left: 84.51, top: 3.56, width: 5.02, height: 5.37 },
    close: { left: 90.72, top: 3.56, width: 5.02, height: 5.37 },
};

/**
 * Measured from `about.svg` (viewBox 271.5 x 243.75).
 *
 * Unlike the others, this file wraps its artwork in a translating group —
 * `matrix(1, 0, 0, 1, 36, 6)` in the current export, which SVGO rewrites to
 * `translate(36 6)` — so the raw path coordinates sit well away from where the
 * shapes actually land. Measure *rendered* geometry (getBBox on the live
 * elements, or a pixel scan), never the path data, or the overlays end up ~11%
 * adrift. The offset is not stable across exports: it was (31, 4) before the
 * 20 December 2026 artwork, so do not assume the number above either — read it
 * out of the file you are measuring.
 *
 * Percentages below are of the viewBox, as rendered:
 *   title bar  left 11.74  width 88.06  top 1.75  height 9.81  (#ff519a)
 *   minimize   left 83.77  top 3.59     5.51 x 6.14
 *   close      left 90.60  top 3.59     5.51 x 6.14
 */
export const ABOUT_CHROME: PopupChrome = {
    titleBar: { left: 11.74, width: 88.07, top: 1.75, height: 9.81 },
    minimize: { left: 83.77, top: 3.59, width: 5.52, height: 6.15 },
    close: { left: 90.6, top: 3.59, width: 5.52, height: 6.15 },
};

/**
 * Measured from `organizers popup.svg` (viewBox 303 x 305.25). Unlike the other
 * popups this artwork is a template: the bands above and below the portrait are
 * left blank, and the "Name Here" / "Title Here" in the mockup were annotations,
 * not part of the file. So nothing needs masking — the live text just lands in
 * the empty bands.
 *
 *   title bar  y 3.04 -> 33.18, x 0.86 -> 302.32 (#ffd44b)
 *   minimize   x 256.75 -> 271.71, y 10.81 -> 25.77
 *   close      x 275.25 -> 290.21, y 10.81 -> 25.77
 */
export const ORGANIZERS_CHROME: PopupChrome = {
    titleBar: { left: 0.28, width: 99.49, top: 0.99, height: 9.88 },
    minimize: { left: 84.73, top: 3.54, width: 4.94, height: 4.9 },
    close: { left: 90.84, top: 3.54, width: 4.94, height: 4.9 },
};

/**
 * Content bands for the same artwork.
 *
 *   portrait     x 66.74 -> 231.04, y 88.74 -> 253.04 (the checkerboard)
 *   left arrow   x 9.71 -> 49.36,   y 245.80 -> 285.45
 *   right arrow  x 238.31 -> 283.20, y 244.08 -> 288.97
 *
 * The arrows' boxes are the embedded PNGs' full extent, which is wider than the
 * drawn chevron — that is deliberate, it buys a bigger tap target and overlaps
 * nothing.
 *
 * The two text bands were found by scanning the rendered artwork for runs of
 * rows that are nothing but panel grey, rather than inferred from neighbouring
 * shapes — the gaps are bigger than the surrounding geometry suggests:
 *
 *   name band    y 55.75 -> 84.00  (full content width)
 *   title band   y 257.75 -> 287.50 (scanned between the arrows)
 *
 * Both are ~29 units tall, and the mockup centres its text horizontally on the
 * window, not on the portrait — so both bands are centred at 50%.
 *
 * `title` is narrower than `name` on purpose: it is the widest box still centred
 * on the window that cannot reach either arrow (the right arrow starts at 78.65%
 * and is the tighter side). A long role therefore shrinks to fit inside the
 * arrows instead of running underneath them.
 */
export const ORGANIZERS_CAROUSEL: PopupCarousel = {
    name: { left: 6.6, top: 18.26, width: 86.8, height: 9.25 },
    title: { left: 21.35, top: 84.44, width: 57.3, height: 9.75 },
    photo: { left: 22.03, top: 29.07, width: 54.22, height: 53.82 },
    prev: { left: 3.2, top: 80.53, width: 13.09, height: 12.99 },
    next: { left: 78.65, top: 79.96, width: 14.82, height: 14.71 },
};

/** Every TBD window draws the same artwork. */
const TBD_SRC = '/popups/tbd.svg';
const TBD_ASPECT = 309.75 / 155.25;

/**
 * `tbd.svg` — the "still being finalized" window, shared by every section whose
 * content isn't written yet.
 *
 * Its viewBox (309.75 x 155.25) is almost the settings one, but not quite, so
 * it carries its own measurements rather than leaning on DEFAULT_CHROME. The
 * artwork is inset from the viewBox on the left, hence the explicit
 * `left`/`width` on the title bar — without them the drag strip would reach
 * into empty space beside the window.
 *
 *   title bar (#fe7fc0)  x 0.63 -> 308.15, y 0 -> 30.75
 *   minimize             x 264.32 -> 279.25, y 7.86 -> 22.79
 *   close (X)            x 282.78 -> 297.71, y 7.86 -> 22.79
 *
 * The two button boxes below are deliberately larger than those painted glyphs,
 * the same trick the organizer arrows use. This window is wide and short, so a
 * box matching the artwork exactly renders about 17x17 CSS px on a phone — too
 * small to tap. Grown to the title bar's height, and halfway into the gap
 * between them, they reach roughly 20x30 instead. They overlap nothing: the
 * glyphs stay put, only the invisible targets grow.
 */
export const TBD_CHROME: PopupChrome = {
    titleBar: { left: 0.2, width: 99.28, top: 0, height: 19.81 },
    minimize: { left: 84.75, top: 1.29, width: 5.84, height: 17.39 },
    close: { left: 90.85, top: 1.29, width: 5.84, height: 17.39 },
};

/**
 * Measured from `faq.svg` (viewBox 249 x 242.25).
 *
 * The title bar comes from the path box, so the strip covers the bar's 3D
 * border as well as its blue face. Everything else was read off a 4x raster of
 * the artwork rather than off path boxes: several paths here carry an
 * off-canvas shadow copy that inflates their bounding box by a third, which
 * would have put the question buttons on top of the answer panel.
 *
 *   title bar (#1700d1)  x 9.68 -> 248.19, y 2.36 -> 26.21
 *   minimize             x 206.31 -> 221.27, y 5.93 -> 20.88
 *   close (X)            x 224.81 -> 239.76, y 5.93 -> 20.88
 */
export const FAQ_CHROME: PopupChrome = {
    titleBar: { left: 3.89, width: 95.79, top: 0.98, height: 9.85 },
    minimize: { left: 82.86, top: 2.45, width: 6.01, height: 6.17 },
    close: { left: 90.29, top: 2.45, width: 6.01, height: 6.17 },
};

/**
 * The painted blue button faces are 7.74-7.84% tall, about 26 CSS px on a
 * phone. Each box below is grown 1.2% at top and bottom — roughly 34px — which
 * the gaps between buttons absorb while still leaving 1.7-2.8% of dead space,
 * so a near miss activates nothing rather than the neighbour. Same reasoning as
 * TBD_CHROME and the organizer arrows: the artwork does not move, only the
 * invisible targets.
 *
 * Painted faces, for reference: left 8.84, width 34.04, tops at 22.50, 35.40,
 * 47.47, 59.44 and 71.52.
 */
export const FAQ_PANEL: PopupPicker = {
    buttons: [
        { left: 8.84, top: 21.3, width: 34.04, height: 10.14 },
        { left: 8.84, top: 34.2, width: 34.04, height: 10.24 },
        { left: 8.84, top: 46.27, width: 34.04, height: 10.24 },
        { left: 8.84, top: 58.24, width: 34.04, height: 10.14 },
        { left: 8.84, top: 70.32, width: 34.04, height: 10.14 },
    ],
    panel: { left: 46.18, top: 20.95, width: 44.98, height: 69.87 },
    label: 'Question',
    entries: FAQ.map((entry) => ({ heading: entry.question, body: entry.answer })),
};

/**
 * Measured from `rules.svg` (viewBox 255.75 x 241.5), the same way as the FAQ:
 * the title bar off its path box so the strip covers the 3D border, everything
 * else off a 4x raster of the artwork.
 *
 *   title bar (#ff7f07)  x 16.13 -> 254.82, y 1.96 -> 25.83
 *   minimize             x 212.17 -> 227.15, y 5.93 -> 20.90
 *   close (X)            x 230.69 -> 245.66, y 5.93 -> 20.90
 */
export const RULES_CHROME: PopupChrome = {
    titleBar: { left: 6.31, width: 93.33, top: 0.81, height: 9.88 },
    minimize: { left: 82.96, top: 2.46, width: 5.86, height: 6.2 },
    close: { left: 90.2, top: 2.46, width: 5.85, height: 6.2 },
};

/**
 * Painted button faces: left 10.85, width 33.14, tops at 22.57, 35.61, 47.72,
 * 59.63 and 71.74, each about 7.8% tall. Grown 1.2% top and bottom for the
 * same reason as FAQ_PANEL — 26 CSS px is too short to tap on a phone — which
 * the 4-5% gaps between them absorb with room to spare.
 */
export const RULES_PANEL: PopupPicker = {
    buttons: [
        { left: 10.85, top: 21.37, width: 33.14, height: 10.16 },
        { left: 10.85, top: 34.41, width: 33.14, height: 10.16 },
        { left: 10.85, top: 46.52, width: 33.14, height: 10.16 },
        { left: 10.85, top: 58.43, width: 33.14, height: 10.27 },
        { left: 10.85, top: 70.54, width: 33.14, height: 10.27 },
    ],
    panel: { left: 48, top: 20.81, width: 43.79, height: 70.19 },
    label: 'Rule',
    numbered: true,
    /* The title bar's orange (#ff7f07) only reaches 2.1:1 on this tan, and the
       artwork's own button-shadow orange (#b25905) only 4.03:1 — both under
       the 4.5:1 AA floor for text this size. Darkened until it clears it:
       4.91:1, and still plainly the window's orange. */
    headingColor: '#9e4e04',
    entries: RULES.map((body) => ({ body })),
};

/**
 * Where a window first appears, as percentages of the surface. Given in CSS
 * terms so the browser resolves it — the JS never has to recompute the
 * responsive width to work out where a corner is. Omit for centred.
 */
export type Placement = { left?: number; right?: number; top?: number; bottom?: number };

export type PopupDef = {
    id: string;
    src: string;
    /** Accessible name for the dialog. */
    title: string;
    /** width / height of the artwork, used to reserve the right box. */
    aspect: number;
    /** Override only if a popup's SVG uses different window furniture. */
    chrome?: PopupChrome;
    /** Set when the artwork is a template the app fills in — see PopupCarousel. */
    carousel?: PopupCarousel;
    /** Set when the artwork is a button list the app fills in — see PopupPicker. */
    picker?: PopupPicker;
    /** Desktop-only starting position; mobile always centres. */
    placement?: Placement;
    /** Opens itself this many ms after the scene mounts. */
    autoOpenDelay?: number;
};

export const POPUPS: Record<string, PopupDef> = {
    settings: {
        id: 'settings',
        src: '/popups/settings.svg',
        title: 'Settings',
        aspect: 309.75 / 156,
    },
    contact: {
        id: 'contact',
        src: '/popups/contact.svg',
        title: 'Contact Us',
        aspect: 235.5 / 119.249998,
        chrome: CONTACT_CHROME,
    },
    about: {
        id: 'about',
        src: '/popups/about.svg',
        title: 'About',
        aspect: 271.5 / 243.749992,
        chrome: ABOUT_CHROME,
    },
    schedule: {
        id: 'schedule',
        src: '/popups/schedule.svg',
        title: 'Schedule',
        aspect: 298.5 / 279,
        chrome: SCHEDULE_CHROME,
    },
    organizers: {
        id: 'organizers',
        src: '/popups/organizers.svg',
        title: 'Meet the Organizers',
        aspect: 303 / 305.25,
        chrome: ORGANIZERS_CHROME,
        carousel: ORGANIZERS_CAROUSEL,
    },
    faq: {
        id: 'faq',
        src: '/popups/faq.svg',
        title: 'FAQs',
        aspect: 249 / 242.25,
        chrome: FAQ_CHROME,
        picker: FAQ_PANEL,
    },
    rules: {
        id: 'rules',
        src: '/popups/rules.svg',
        title: 'Rules',
        aspect: 255.75 / 241.5,
        chrome: RULES_CHROME,
        picker: RULES_PANEL,
    },
    /*
     * Three windows, one picture. The artwork carries no title text, so the
     * same file serves all three; they are separate entries rather than one
     * shared `tbd` popup because `usePopups` keys by id — sharing one would
     * mean clicking Sponsors merely raised the window Tracks had already
     * opened, and a screen reader would hear the same dialog name three times.
     *
     * Replacing any of these with real content means pointing `src` at new
     * artwork, re-measuring its chrome, and rewriting its entry in
     * `data/popupContent.ts`.
     */
    tracks: {
        id: 'tracks',
        src: TBD_SRC,
        title: 'Tracks',
        aspect: TBD_ASPECT,
        chrome: TBD_CHROME,
    },
    guide: {
        id: 'guide',
        src: TBD_SRC,
        title: 'Hacker Guide',
        aspect: TBD_ASPECT,
        chrome: TBD_CHROME,
    },
    sponsors: {
        id: 'sponsors',
        src: TBD_SRC,
        title: 'Sponsors',
        aspect: TBD_ASPECT,
        chrome: TBD_CHROME,
    },
    welcome: {
        id: 'welcome',
        src: '/popups/welcome.svg',
        title: 'Welcome',
        aspect: 199.5 / 152.249993,
        chrome: WELCOME_CHROME,
        /*
         * Left of centre, but not hugging the edge. A centred window would sit
         * at left: 33% (the surface minus the window's 34% width, halved), so
         * 20% biases it about 13 points to the left. Its bottom edge sits 14%
         * up from the taskbar, keeping it in the middle-to-bottom band.
         */
        placement: { left: 20, bottom: 14 },
        autoOpenDelay: 3000,
    },
};

export const chromeFor = (def: PopupDef): PopupChrome => def.chrome ?? DEFAULT_CHROME;
