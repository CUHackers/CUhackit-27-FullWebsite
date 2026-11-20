import { useCallback, useState } from 'react';

export type OpenPopup = {
    id: string;
    /**
     * Position in px relative to the surface, or null while the window has never
     * been dragged — those are centred by CSS instead, so the JS never has to
     * duplicate the responsive `clamp()` that sizes them.
     */
    x: number | null;
    y: number | null;
    /** Cascade offset applied on top of the centring, in px. */
    offset: number;
    /** Higher paints on top. */
    z: number;
};

/** Offset each new window so it doesn't land exactly on the last one. */
const CASCADE = 28;
/** How many steps before the cascade wraps back to the start. */
const CASCADE_WRAP = 6;

const topZ = (popups: readonly OpenPopup[]) => popups.reduce((max, p) => Math.max(max, p.z), 0);

/**
 * Which popups are open, where they sit and in what order they stack.
 *
 * Positions are stored raw; clamping happens at render time against the measured
 * surface, so nothing depends on a resize notification arriving. (ResizeObserver
 * does not fire at all while the document is hidden.)
 *
 * Every updater derives the next z-index from the state it is handed rather than
 * from a counter, so it stays pure — React invokes updaters twice under
 * StrictMode.
 */
export const usePopups = () => {
    const [popups, setPopups] = useState<OpenPopup[]>([]);

    const focus = useCallback((id: string) => {
        setPopups((previous) => {
            const target = previous.find((p) => p.id === id);
            if (!target || target.z === topZ(previous)) return previous;
            return previous.map((p) => (p.id === id ? { ...p, z: topZ(previous) + 1 } : p));
        });
    }, []);

    const open = useCallback((id: string) => {
        setPopups((previous) => {
            const next = topZ(previous) + 1;
            const existing = previous.find((p) => p.id === id);

            // Opening something already open just raises it — never duplicates.
            if (existing) {
                return existing.z === topZ(previous)
                    ? previous
                    : previous.map((p) => (p.id === id ? { ...p, z: next } : p));
            }

            const step = previous.length % CASCADE_WRAP;
            return [...previous, { id, x: null, y: null, offset: step * CASCADE, z: next }];
        });
    }, []);

    const close = useCallback((id: string) => {
        setPopups((previous) => previous.filter((p) => p.id !== id));
    }, []);

    const move = useCallback((id: string, x: number, y: number) => {
        setPopups((previous) => previous.map((p) => (p.id === id ? { ...p, x, y } : p)));
    }, []);

    return { popups, open, close, focus, move };
};
