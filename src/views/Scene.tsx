import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useIconDrag } from '../hooks/useIconDrag';
import type { Cell, Positions } from '../hooks/useIconDrag';
import { usePopups } from '../hooks/usePopups';
import { POPUPS } from '../popups/registry';
import Popup from '../components/Popup';
import './Scene.css';

/** Dropping an icon onto this one removes it from the desktop. */
const TRASH_ID = 'trash';

/** Shared Box folder — reached from both the Photos icon and the Video app. */
const PHOTO_ALBUM_URL = 'https://clemson.box.com/s/5dy8u36ady26zpg9qi8mqufesdlb0wfc';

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
    { id: 'tracks', icon: 'tracks', label: 'Tracks', anchor: { left: 1, top: 2 } },

    // Bottom-left stack, reading upward: Top Secret sits lowest.
    { id: 'about', icon: 'about', label: 'About', anchor: { left: 1, bottom: 3 }, popup: 'about' },
    { id: 'rules', icon: 'rules', label: 'Rules', anchor: { left: 1, bottom: 2 } },
    { id: 'topsecret', icon: 'topSecret', label: 'Top Secret', anchor: { left: 1, bottom: 1 } },

    // Right-hand stack, pinned to the last column
    {
        id: 'register',
        icon: 'registerHere',
        label: 'Register',
        anchor: { right: 1, top: 1 },
        // TODO(CUhackit 27): this is still the Hello World 2026 MLH event.
        // Replace with the CUhackit 27 event page once it is live.
        url: 'https://events.mlh.com/events/14558-hello-world',
        scale: 1.15,
    },
    {
        id: 'location',
        icon: 'location',
        label: 'Location',
        anchor: { right: 1, top: 2 },
        // Maps' documented search endpoint, so the address resolves the same way
        // it would if it were typed into Google Maps directly.
        url: 'https://www.google.com/maps/search/?api=1&query=Humanities%20Hall%2C%20Strode%20Tower%2C%20Delta%20Epsilon%20Ct%2C%20Clemson%2C%20SC%2029634',
    },
    {
        id: 'schedule',
        icon: 'schedule',
        label: 'Schedule',
        anchor: { right: 1, top: 3 },
        popup: 'schedule',
        scale: 1.1,
    },
    { id: 'guide', icon: 'hackerGuide', label: 'Hacker Guide', anchor: { right: 1, top: 4 }, scale: 1.15 },

    // Bottom-right corner
    { id: 'faq', icon: 'faq', label: 'FAQ', anchor: { right: 2, bottom: 1 } },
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
    { id: 'sponsors', icon: 'diamond', label: 'Sponsors' },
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
        aria-label={item.url ? `${item.label} (opens in a new tab)` : item.label}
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
const Scene = ({ mobile = false }: { mobile?: boolean }) => {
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

    // Mobile is read-only: no handlers attached, so nothing can be moved or
    // dropped on the trash.
    const gridDragProps = mobile
        ? {}
        : { onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag };

    const visibleIcons = DESKTOP_ICONS.filter((item) => !removed.includes(item.id));

    return (
        <div className={mobile ? 'desktop desktop--mobile' : 'desktop'}>
            <div className="desktop__surface" ref={surfaceRef}>
                {/* Pointer capture is set on the button, so move/up still bubble
                    here even when the pointer outruns the icon. */}
                <ul className="desktop__icons" ref={gridRef} {...gridDragProps}>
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
                                    aria-label={
                                        item.url ? `${item.label} (opens in a new tab)` : item.label
                                    }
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
            </div>

            <div className="desktop__taskbar">
                <div className="desktop__tray">
                    {TRAY_LEFT.map((item) => (
                        <TrayButton key={item.id} item={item} onActivate={activate} />
                    ))}

                    <div className="desktop__tray desktop__tray--apps">
                        {TRAY_APPS.map((item) => (
                            <TrayButton key={item.id} item={item} onActivate={activate} />
                        ))}
                    </div>
                </div>

                <div className="desktop__tray">
                    {TRAY_RIGHT.map((item) => (
                        <TrayButton key={item.id} item={item} onActivate={activate} />
                    ))}
                    <span className="desktop__date">02/20/2027</span>
                </div>
            </div>
        </div>
    );
};

export default Scene;
