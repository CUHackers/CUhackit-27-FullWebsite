import { useCallback, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';

/** How much of a window must stay inside the surface, in px. */
const KEEP_VISIBLE = 48;

type Options = {
    /** Surface the window is positioned within; also the drag bounds. */
    boundsRef: RefObject<HTMLElement | null>;
    onMove: (x: number, y: number) => void;
};

/**
 * Free-form pointer dragging for a popup window.
 *
 * Separate from `useIconDrag`, which snaps to grid cells — a window moves by the
 * pixel. The pointer plumbing follows the same pattern that hook settled on:
 *
 *  - `setPointerCapture` in a try/catch, since it is spec'd to throw
 *    NotFoundError for a pointer that is no longer active, which would otherwise
 *    kill the gesture mid-drag;
 *  - live state kept in a ref rather than React state, so moves don't queue a
 *    render per pointer event and nothing is resolved inside a state updater.
 */
export const useWindowDrag = ({ boundsRef, onMove }: Options) => {
    const origin = useRef<{ pointerX: number; pointerY: number; x: number; y: number } | null>(null);

    const onPointerDown = useCallback(
        (event: ReactPointerEvent<HTMLElement>, x: number, y: number) => {
            if (event.button !== 0) return;
            try {
                event.currentTarget.setPointerCapture(event.pointerId);
            } catch {
                // Capture is an optimisation; the drag still works without it.
            }
            origin.current = { pointerX: event.clientX, pointerY: event.clientY, x, y };
        },
        [],
    );

    const onPointerMove = useCallback(
        (event: ReactPointerEvent<HTMLElement>) => {
            const start = origin.current;
            if (!start) return;

            const bounds = boundsRef.current?.getBoundingClientRect();
            const self = event.currentTarget.closest('.popup')?.getBoundingClientRect();

            let x = start.x + (event.clientX - start.pointerX);
            let y = start.y + (event.clientY - start.pointerY);

            // Never let a window be dragged fully out of reach: keep a strip of
            // it — including the title bar it is dragged by — inside the surface.
            if (bounds && self) {
                x = Math.min(Math.max(x, KEEP_VISIBLE - self.width), bounds.width - KEEP_VISIBLE);
                y = Math.min(Math.max(y, 0), bounds.height - KEEP_VISIBLE);
            }

            onMove(x, y);
        },
        [boundsRef, onMove],
    );

    const endDrag = useCallback(() => {
        origin.current = null;
    }, []);

    return { onPointerDown, onPointerMove, endDrag, isDragging: () => origin.current !== null };
};
