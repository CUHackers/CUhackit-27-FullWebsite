import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useIconDrag } from '../hooks/useIconDrag';
import type { Cell, Positions } from '../hooks/useIconDrag';
import { usePopups } from '../hooks/usePopups';
import { POPUPS } from '../popups/registry';
import {
    EVENT_DATE_LONG,
    EVENT_DATE_SHORT,
    EVENT_NAME,
    JUDGING_FORM_URL,
    MAPS_URL,
    MENTOR_FORM_URL,
    PHOTO_ALBUM_URL,
    REGISTER_URL,
} from '../data/event';
import Popup from '../components/Popup';
import './Scene.css';

/** Dropping an icon onto this one removes it from the desktop. */
const TRASH_ID = 'trash';

/** Only used if the grid has not been laid out yet. */
const FALLBACK = { cols: 6, rows: 5 };

/**
 * Where an icon starts, expressed relative to an edge rather than as absolute
 * coordinates. The grid's column count changes with the window, so `right: 1`
 * ("last column") is what keeps the right-hand stack on the right edge whether
 * there are six columns or ten.
 */
type Anchor = { left?: number; right?: number; top?: number; bottom?: number };

/*
 * `icon` is the basename in /public/icons. Every icon's viewBox is normalised
 * to a square centred on its artwork, so they can all be rendered at one size.
 */
type DesktopIcon = {
    id: string;
    icon: string;
    label: string;
    anchor: Anchor;
    /** Names an entry in POPUPS. Icons without one stay inert for now. */
    popup?: string;
    /** Opens this in a new tab instead of a popup. */
    url?: string;
    /**
     * Per-icon optical size tweak, 1 = the shared normalised size. The artwork
     * is normalised so each icon's longest axis matches, which leaves squarer
     * icons reading heavier than flatter ones; this trims the difference by eye.
     * Anything that overflows the cell is clipped.
     */
    scale?: number;
};

const DESKTOP_ICONS: DesktopIcon[] = [
    // Top-left cluster
    {
        id: 'organizers',
        icon: 'meetTheOrganizers',
        label: 'Organizers',
        anchor: { left: 1, top: 1 },
        popup: 'organizers',
        scale: 1.15,
    },
    { id: 'photos', icon: 'pics', label: 'Photos', anchor: { left: 2, top: 1 }, url: PHOTO_ALBUM_URL },
    { id: 'contact', icon: 'contactUs', label: 'Contact Us', anchor: { left: 3, top: 1 }, popup: 'contact', scale: 1.1 },
    { id: 'tracks', icon: 'tracks', label: 'Tracks', anchor: { left: 1, top: 2 }, popup: 'tracks' },
    /* The two forms sit beside Tracks, filling out the top-left cluster into a
       tidy 3x2 block. Both are tall, narrow documents like the Hacker Guide, so
       they take the same 1.15 to read at its weight. */
    {
        id: 'mentorform',
        icon: 'mentorForm',
        label: 'Mentor Form',
        anchor: { left: 2, top: 2 },
        url: MENTOR_FORM_URL,
        scale: 1.15,
    },
    {
        id: 'judgingform',
        icon: 'judgingForm',
        label: 'Judging Form',
        anchor: { left: 3, top: 2 },
        url: JUDGING_FORM_URL,
        scale: 1.15,
    },

    // Bottom-left stack, reading upward.
    { id: 'about', icon: 'about', label: 'About', anchor: { left: 1, bottom: 2 }, popup: 'about' },
    { id: 'rules', icon: 'rules', label: 'Rules', anchor: { left: 1, bottom: 1 }, popup: 'rules' },
    /*
     * Top Secret is held back until nearer the event — see "What still needs
     * doing" in the README. Uncommenting this line is the whole job: the
     * artwork is still in public/icons/topSecret.svg, and bottom 3 is free, so
     * it returns to the top of this stack rather than landing on Rules. With no
     * `popup` or `url` it announces itself as "(not available yet)", which
     * `accessibleName` below derives on its own.
     */
    // { id: 'topsecret', icon: 'topSecret', label: 'Top Secret', anchor: { left: 1, bottom: 3 } },

    // Right-hand stack, pinned to the last column
    {
        id: 'register',
        icon: 'registerHere',
        label: 'Register',
        anchor: { right: 1, top: 1 },
        url: REGISTER_URL,
        scale: 1.15,
    },
    {
        id: 'location',
        icon: 'location',
        label: 'Location',
        anchor: { right: 1, top: 2 },
        url: MAPS_URL,
    },
    {
        id: 'schedule',
        icon: 'schedule',
        label: 'Schedule',
        anchor: { right: 1, top: 3 },
        popup: 'schedule',
        scale: 1.1,
    },
    {
        id: 'guide',
        icon: 'hackerGuide',
        label: 'Hacker Guide',
        anchor: { right: 1, top: 4 },
        popup: 'guide',
        scale: 1.15,
    },

    // Bottom-right corner
    { id: 'faq', icon: 'faq', label: 'FAQ', anchor: { right: 2, bottom: 1 }, popup: 'faq' },
    { id: 'trash', icon: 'trash', label: 'Trash', anchor: { right: 1, bottom: 1 } },
];

/*
 * Anchored icons are placed with CSS grid line numbers, negative ones counting
 * back from the end: `right: 1` becomes line -2, the last track. That keeps the
 * edges correct with no measurement at all, so the layout is right on the very
 * first paint and cannot be thrown off by a resize notification that never
 * arrives (a background tab never fires ResizeObserver, for instance).
 */
const anchorLine = (near: number | undefined, far: number | undefined) =>
    near ?? -(far ?? 1) - 1;

/**
 * What an item announces itself as.
 *
 * There is no visible caption on these icons, so this is the only name they
 * have. It says what activating will do — including when it will do nothing,
 * which is otherwise indistinguishable from the site being broken.
 */
const accessibleName = (item: { id: string; label: string; popup?: string; url?: string }) => {
    if (item.id === TRASH_ID) return 'Trash. Drag an icon onto it to remove that icon.';
    if (item.url) return `${item.label} (opens in a new tab)`;
    if (item.popup) return item.label;
    return `${item.label} (not available yet)`;
};

const clamp = (value: number, max: number) => Math.min(Math.max(value, 1), max);

const countTracks = (value: string) =>
    value.split(' ').filter((part) => Number.parseFloat(part) > 0).length;

/**
 * Absolute cell for every visible icon, used for collision and trash checks.
 *
 * An icon the user has dragged keeps its absolute cell; everything else follows
 * its anchor. Shrinking the grid can push two icons onto the same cell, so
 * anything that collides falls back to the first free cell instead of stacking.
 */
const resolvePositions = (
    cols: number,
    rows: number,
    placed: Positions,
    removed: readonly string[],
): Positions => {
    const taken = new Set<string>();
    const key = (cell: Cell) => `${cell.col},${cell.row}`;

    const firstFree = (): Cell => {
        for (let row = 1; row <= rows; row++) {
            for (let col = 1; col <= cols; col++) {
                if (!taken.has(`${col},${row}`)) return { col, row };
            }
        }
        return { col: 1, row: 1 };
    };

    const out: Positions = {};
    for (const item of DESKTOP_ICONS) {
        if (removed.includes(item.id)) continue;

        const from = placed[item.id] ?? {
            col: item.anchor.left ?? cols - (item.anchor.right ?? 1) + 1,
            row: item.anchor.top ?? rows - (item.anchor.bottom ?? 1) + 1,
        };
        let cell = { col: clamp(from.col, cols), row: clamp(from.row, rows) };
        if (taken.has(key(cell))) cell = firstFree();

        taken.add(key(cell));
        out[item.id] = cell;
    }
    return out;
};

/**
 * `popup` names an entry in POPUPS, `url` opens a new tab. Tray icons with
 * neither stay inert.
 */
type TrayIcon = { id: string; icon: string; label: string; popup?: string; url?: string };

const TRAY_LEFT: TrayIcon[] = [{ id: 'power', icon: 'power', label: 'Power' }];

/* Pinned apps, set apart from the power button by a gap. */
const TRAY_APPS: TrayIcon[] = [
    { id: 'video', icon: 'video', label: 'Video', url: PHOTO_ALBUM_URL },
    { id: 'mail', icon: 'mail', label: 'Mail' },
    { id: 'sponsors', icon: 'diamond', label: 'Sponsors', popup: 'sponsors' },
];

/* Rendered in order, so Settings ends up furthest right. */
const TRAY_RIGHT: TrayIcon[] = [
    { id: 'volume', icon: 'volume', label: 'Volume' },
    { id: 'settings', icon: 'settings', label: 'Settings', popup: 'settings' },
];

/* Taskbar buttons act on a single click on both form factors — that is how a
   taskbar behaves; the double-click rule belongs to desktop icons. */
const TrayButton = ({
    item,
    onActivate,
}: {
    item: TrayIcon;
    onActivate: (item: TrayIcon) => void;
}) => (
    <button
        className="desktop__tray-button"
        type="button"
        title={item.label}
        aria-label={accessibleName(item)}
        aria-disabled={item.popup || item.url ? undefined : true}
        onClick={item.popup || item.url ? () => onActivate(item) : undefined}
    >
        <img src={`/icons/${item.icon}.svg`} alt="" draggable={false} />
    </button>
);

/**
 * The whole desktop scene — wallpaper, icon grid and taskbar.
 *
 * Both form factors render this so the arrangement can't drift between them;
 * `mobile` only scales the chrome down and drops the drag gesture.
 */
const Scene = ({ mobile = false, onPlainText }: { mobile?: boolean; onPlainText: () => void }) => {
    const gridRef = useRef<HTMLUListElement | null>(null);
    const surfaceRef = useRef<HTMLDivElement | null>(null);
    const [placed, setPlaced] = useState<Positions>({});
    const [removed, setRemoved] = useState<string[]>([]);
    const { popups, open, close, focus, move } = usePopups();

    /* Read the live track counts rather than tracking them in state: this runs
       only while dragging, and layout is always current when it does. */
    const getPositions = useCallback((): Positions => {
        const element = gridRef.current;
        const style = element ? getComputedStyle(element) : null;
        const cols = style ? countTracks(style.gridTemplateColumns) : FALLBACK.cols;
        const rows = style ? countTracks(style.gridTemplateRows) : FALLBACK.rows;
        return resolvePositions(cols || FALLBACK.cols, rows || FALLBACK.rows, placed, removed);
    }, [placed, removed]);

    const onMove = useCallback(
        (id: string, cell: Cell) => setPlaced((previous) => ({ ...previous, [id]: cell })),
        [],
    );
    const onDelete = useCallback(
        (id: string) => setRemoved((previous) => (previous.includes(id) ? previous : [...previous, id])),
        [],
    );

    const { drag, onPointerDown, onPointerMove, endDrag } = useIconDrag({
        getPositions,
        gridRef,
        trashId: TRASH_ID,
        onMove,
        onDelete,
    });

    /* Popups that show themselves shortly after load. `open` de-duplicates, so
       StrictMode's double-mount cannot produce two windows. */
    useEffect(() => {
        const timers = Object.values(POPUPS)
            .filter((def) => def.autoOpenDelay !== undefined)
            .map((def) => window.setTimeout(() => open(def.id), def.autoOpenDelay));

        return () => timers.forEach(window.clearTimeout);
    }, [open]);

    /*
     * What activating an icon does. External links open in a new tab rather
     * than a popup — `noopener,noreferrer` so the opened page gets no handle on
     * this window. Fired from a real click, so pop-up blockers leave it alone.
     */
    const activate = useCallback(
        (item: { url?: string; popup?: string }) => {
            if (item.url) {
                window.open(item.url, '_blank', 'noopener,noreferrer');
                return;
            }
            if (item.popup) open(item.popup);
        },
        [open],
    );

    /*
     * Keyboard equivalent of the desktop's double-click.
     *
     * Desktop icons open on `onDoubleClick`, and a double-click is not something
     * a keyboard can produce — a button's Enter/Space fires `click`, never
     * `dblclick`. So every icon was focusable and inert to the keyboard. Only
     * attached on desktop: mobile already has a real `onClick`, and both at once
     * would activate twice.
     */
    const onActivateKey = useCallback(
        (item: DesktopIcon) => {
            if (mobile || (!item.popup && !item.url)) return undefined;
            return (event: ReactKeyboardEvent<HTMLButtonElement>) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                activate(item);
            };
        },
        [activate, mobile],
    );

    // Mobile is read-only: no handlers attached, so nothing can be moved or
    // dropped on the trash.
    /*
     * Mail is dropped on mobile. It is inert — no popup, no link — and the
     * taskbar there has only ~81px between the trays once the plain-text
     * button sits in the middle, so the one item that does nothing is the one
     * to give up. It stays on the desktop, where there is room for it.
     */
    const trayApps = mobile ? TRAY_APPS.filter((item) => item.id !== 'mail') : TRAY_APPS;

    const gridDragProps = mobile
        ? {}
        : { onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag };

    const visibleIcons = DESKTOP_ICONS.filter((item) => !removed.includes(item.id));

    return (
        <div className={mobile ? 'desktop desktop--mobile' : 'desktop'}>
            <main className="desktop__surface" ref={surfaceRef}>
                {/* The page has no visible heading — the wallpaper carries the
                    branding as a picture — so it needs one that is only spoken. */}
                <h1 className="visually-hidden">{EVENT_NAME}</h1>
                {/* Pointer capture is set on the button, so move/up still bubble
                    here even when the pointer outruns the icon. */}
                <ul
                    className="desktop__icons"
                    aria-label="Desktop icons"
                    ref={gridRef}
                    {...gridDragProps}
                >
                    {visibleIcons.map((item) => {
                        const at = placed[item.id];
                        const isDragging = !mobile && drag?.id === item.id && drag.active;
                        const style: CSSProperties = {
                            gridColumn: at ? at.col : anchorLine(item.anchor.left, item.anchor.right),
                            gridRow: at ? at.row : anchorLine(item.anchor.top, item.anchor.bottom),
                            ...(isDragging
                                ? {
                                      transform: `translate(${drag.dx}px, ${drag.dy}px)`,
                                      zIndex: 5,
                                  }
                                : null),
                        };

                        const className = [
                            'desktop__cell',
                            /* Only the true last row hugs the bottom edge; icons
                               anchored 2nd/3rd from the bottom stay centred in
                               their row like everything else. */
                            !at && item.anchor.bottom === 1 ? 'desktop__cell--bottom' : '',
                            isDragging ? 'desktop__cell--dragging' : '',
                        ]
                            .filter(Boolean)
                            .join(' ');

                        return (
                            <li key={item.id} className={className} style={style}>
                                {/* No visible caption, so the label carries the accessible
                                    name and doubles as the hover tooltip. */}
                                <button
                                    className="desktop__icon"
                                    type="button"
                                    title={item.label}
                                    aria-label={accessibleName(item)}
                                    aria-disabled={item.popup || item.url ? undefined : true}
                                    onPointerDown={
                                        mobile ? undefined : (event) => onPointerDown(event, item.id)
                                    }
                                    /* Desktop opens on double-click; the 4px drag
                                       threshold means a double-click never starts
                                       a drag, so the gestures don't collide. */
                                    onDoubleClick={
                                        !mobile && (item.popup || item.url) ? () => activate(item) : undefined
                                    }
                                    onClick={
                                        mobile && (item.popup || item.url) ? () => activate(item) : undefined
                                    }
                                    /* A double-click cannot be typed. Without this the
                                       whole desktop is unreachable by keyboard: every
                                       icon takes focus and then does nothing. */
                                    onKeyDown={onActivateKey(item)}
                                    onDragStart={(event) => event.preventDefault()}
                                >
                                    <img
                                        className="desktop__icon-glyph"
                                        src={`/icons/${item.icon}.svg`}
                                        alt=""
                                        draggable={false}
                                        style={
                                            item.scale ? { transform: `scale(${item.scale})` } : undefined
                                        }
                                    />
                                </button>
                            </li>
                        );
                    })}
                </ul>

                {/* After the grid, so windows paint above the icons. */}
                {popups.map((instance) => {
                    const def = POPUPS[instance.id];
                    if (!def) return null;
                    return (
                        <Popup
                            key={instance.id}
                            def={def}
                            x={instance.x}
                            y={instance.y}
                            offset={instance.offset}
                            z={instance.z}
                            mobile={mobile}
                            boundsRef={surfaceRef}
                            onClose={() => close(instance.id)}
                            onFocus={() => focus(instance.id)}
                            onMove={(x, y) => move(instance.id, x, y)}
                        />
                    );
                })}
            </main>

            <div className="desktop__taskbar" role="toolbar" aria-label="Taskbar">
                <div className="desktop__tray">
                    {TRAY_LEFT.map((item) => (
                        <TrayButton key={item.id} item={item} onActivate={activate} />
                    ))}

                    <div className="desktop__tray desktop__tray--apps">
                        {trayApps.map((item) => (
                            <TrayButton key={item.id} item={item} onActivate={activate} />
                        ))}
                    </div>
                </div>

                {/*
                  * The way out of the simulation, in plain sight. The skip link
                  * above the desktop covers keyboard and screen-reader users,
                  * but it is invisible until focused — anyone who simply finds
                  * the artwork hard to read would never know it exists. This
                  * sits between the two trays, which `space-between` places
                  * within a few pixels of the taskbar's centre at every width
                  * without it ever being able to overlap them.
                  */}
                <button
                    type="button"
                    className="desktop__plaintext"
                    aria-label="Plain text version"
                    onClick={onPlainText}
                >
                    {/* "version" is dropped on mobile, where the gap between
                        the trays is only ~81px. aria-label keeps the spoken
                        name whole, and the visible text stays a subset of it
                        (WCAG 2.5.3). */}
                    Plain text<span className="desktop__plaintext-tail"> version</span>
                </button>

                <div className="desktop__tray">
                    {TRAY_RIGHT.map((item) => (
                        <TrayButton key={item.id} item={item} onActivate={activate} />
                    ))}
                    {/* The digits are a picture of a clock readout; spoken, they
                        are nine separate numbers. Announce the date instead. */}
                    <span className="desktop__date" aria-hidden="true">
                        {EVENT_DATE_SHORT}
                    </span>
                    <span className="visually-hidden">Event date: {EVENT_DATE_LONG}</span>
                </div>
            </div>
        </div>
    );
};

export default Scene;
