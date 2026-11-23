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
 * Unlike the others, this file wraps its artwork in
 * `<g transform="matrix(1, 0, 0, 1, 31, 4)">`, so the raw path coordinates are
 * 31 units left and 4 up from where the shapes actually land. The numbers below
 * include that offset — verify against *rendered* geometry, not the path data,
 * or the overlays end up ~11% adrift.
 *
 *   title bar  x 0.87 -> 239.97, y 0.25 -> 24.16 (#ff519a)   + (31, 4)
 *   minimize   x 196.43 -> 211.43, y 4.76 -> 19.75           + (31, 4)
 *   close      x 214.98 -> 229.97, y 4.76 -> 19.75           + (31, 4)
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
 * The two text bands are the gaps the artwork leaves. `name` is centred on the
 * portrait rather than on the window, because the portrait sits a few units left
 * of centre. `title` is centred on the arrows' own vertical centre (y 266), not
 * on the gap below the portrait — centring it in the gap would sit it ~8 units
 * below the arrows and read as misaligned.
 */
export const ORGANIZERS_CAROUSEL: PopupCarousel = {
    name: { left: 5.87, top: 21.97, width: 86.53, height: 5.61 },
    title: { left: 16.29, top: 84.39, width: 62.36, height: 5.5 },
    photo: { left: 22.03, top: 29.07, width: 54.22, height: 53.82 },
    prev: { left: 3.2, top: 80.53, width: 13.09, height: 12.99 },
    next: { left: 78.65, top: 79.96, width: 14.82, height: 14.71 },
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
        aspect: 298.5 / 278.999983,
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
