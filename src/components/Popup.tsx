import { useEffect, useRef } from 'react';
import type {
    CSSProperties,
    KeyboardEvent as ReactKeyboardEvent,
    PointerEvent as ReactPointerEvent,
    RefObject,
} from 'react';
import { chromeFor } from '../popups/registry';
import type { Box, PopupDef } from '../popups/registry';
import { useWindowDrag } from '../hooks/useWindowDrag';
import { POPUP_CONTENT } from '../data/popupContent';
import ContentBlocks from './ContentBlocks';
import PickerPanel from './PickerPanel';
import OrganizerCarousel from './OrganizerCarousel';
import './Popup.css';

const pct = (box: Box) => ({
    left: `${box.left}%`,
    top: `${box.top}%`,
    width: `${box.width}%`,
    height: `${box.height}%`,
});

type Props = {
    def: PopupDef;
    /** null until the window has been dragged; CSS centres it in the meantime. */
    x: number | null;
    y: number | null;
    offset: number;
    z: number;
    mobile: boolean;
    /** Surface the window lives in, used as the drag bounds. */
    boundsRef: RefObject<HTMLElement | null>;
    onClose: () => void;
    onFocus: () => void;
    onMove: (x: number, y: number) => void;
};

/**
 * One popup window.
 *
 * The SVG is a flat picture, so every interactive part is a transparent hit area
 * laid over it at percentage coordinates taken from the artwork (see
 * `popups/registry.ts`). The image itself is inert.
 */
const Popup = ({ def, x, y, offset, z, mobile, boundsRef, onClose, onFocus, onMove }: Props) => {
    const chrome = chromeFor(def);
    const drag = useWindowDrag({ boundsRef, onMove });
    const rootRef = useRef<HTMLDivElement | null>(null);
    const content = POPUP_CONTENT[def.id];

    /*
     * Move focus into the window when it opens and hand it back when it closes.
     *
     * Without this a keyboard user activates an icon and nothing appears to
     * happen: focus stays on the icon behind, several tab stops away from a
     * window that is now covering the screen.
     */
    useEffect(() => {
        const opener = document.activeElement as HTMLElement | null;
        rootRef.current?.focus();
        return () => {
            // Only if the opener is still in the document — crossing the mobile
            // breakpoint remounts the whole scene and discards it.
            if (opener?.isConnected) opener.focus();
        };
    }, []);

    /* Escape closes the focused window, as it would in a real desktop. */
    const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        onClose();
    };

    /*
     * Three positioning modes:
     *   dragged  — absolute px, set by the drag
     *   placed   — the def's own corner offsets (desktop only)
     *   centred  — the default, and always on mobile
     * The first two are plain CSS, so the responsive width stays the single
     * source of truth for where "centred" or "6% from the left" actually is.
     */
    const undragged = x === null || y === null;
    const placement = mobile ? undefined : def.placement;
    const centred = undragged && !placement;

    const cascade = {
        '--popup-dx': `${mobile ? 0 : offset}px`,
        '--popup-dy': `${mobile ? 0 : offset}px`,
    } as CSSProperties;

    let position: CSSProperties;
    if (!undragged) {
        position = { left: `${x}px`, top: `${y}px` };
    } else if (placement) {
        position = {
            ...cascade,
            ...(placement.left !== undefined ? { left: `${placement.left}%` } : null),
            ...(placement.right !== undefined ? { right: `${placement.right}%` } : null),
            ...(placement.top !== undefined ? { top: `${placement.top}%` } : null),
            ...(placement.bottom !== undefined ? { bottom: `${placement.bottom}%` } : null),
        };
    } else {
        position = cascade;
    }

    const stop = (event: ReactPointerEvent<HTMLElement>) => event.stopPropagation();

    /* Take the origin from the rendered box rather than from x/y, so a window
       that is still CSS-centred picks up its drag exactly where it sits. */
    const startDrag = (event: ReactPointerEvent<HTMLElement>) => {
        const self = event.currentTarget.closest('.popup')?.getBoundingClientRect();
        const bounds = boundsRef.current?.getBoundingClientRect();
        if (!self || !bounds) return;
        drag.onPointerDown(event, self.left - bounds.left, self.top - bounds.top);
    };

    return (
        <div
            className={
                centred ? 'popup popup--centred' : undragged ? 'popup popup--placed' : 'popup'
            }
            style={{ ...position, zIndex: z + 10, aspectRatio: String(def.aspect) }}
            role="dialog"
            aria-label={def.title}
            tabIndex={-1}
            ref={rootRef}
            onPointerDown={onFocus}
            onKeyDown={onKeyDown}
        >
            <img className="popup__art" src={def.src} alt="" draggable={false} />

            {/*
             * The artwork's words are vector paths inside that inert image, so
             * this transcription is the only readable copy of them. First in the
             * window, so it is what a screen reader reads on opening, before the
             * minimize and close buttons.
             */}
            {content ? (
                <div className="visually-hidden">
                    <h2>{content.heading}</h2>
                    <ContentBlocks blocks={content.blocks} />
                </div>
            ) : null}

            {/* Only for artwork that is a template — see PopupCarousel. Rendered
                before the title bar and buttons so those keep their precedence. */}
            {def.carousel ? <OrganizerCarousel geometry={def.carousel} /> : null}
            {def.picker ? <PickerPanel geometry={def.picker} /> : null}

            {/* Drag handle. Desktop only — omitted entirely on mobile so there is
                nothing to grab. */}
            {!mobile ? (
                <div
                    className="popup__titlebar"
                    style={{
                        left: `${chrome.titleBar.left ?? 0}%`,
                        width: `${chrome.titleBar.width ?? 100}%`,
                        top: `${chrome.titleBar.top}%`,
                        height: `${chrome.titleBar.height}%`,
                    }}
                    onPointerDown={startDrag}
                    onPointerMove={drag.onPointerMove}
                    onPointerUp={drag.endDrag}
                    onPointerCancel={drag.endDrag}
                />
            ) : null}

            {/* Rendered after the title bar so a press here never starts a drag. */}
            <button
                type="button"
                className="popup__button"
                style={pct(chrome.minimize)}
                aria-label={`Minimize ${def.title}`}
                onPointerDown={stop}
                onClick={onClose}
            />
            <button
                type="button"
                className="popup__button"
                style={pct(chrome.close)}
                aria-label={`Close ${def.title}`}
                onPointerDown={stop}
                onClick={onClose}
            />
        </div>
    );
};

export default Popup;
