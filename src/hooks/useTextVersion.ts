import { useCallback, useEffect, useState } from 'react';

const KEY = 'cuhackit:text-version';

/*
 * Read once, defensively: storage throws in a private window and in embedded
 * contexts with site data blocked, and the site has to render either way.
 */
const readStored = (): boolean => {
    try {
        return window.localStorage.getItem(KEY) === 'on';
    } catch {
        return false;
    }
};

/**
 * Whether the visitor is using the text version instead of the desktop.
 *
 * Remembered per device. Someone who needs the text version needs it on every
 * visit, and making them find the skip link again each time would be its own
 * small barrier — this is the one piece of state on the site that outlives a
 * reload, and it is deliberate.
 */
export const useTextVersion = () => {
    const [on, setOn] = useState(readStored);

    useEffect(() => {
        try {
            if (on) window.localStorage.setItem(KEY, 'on');
            else window.localStorage.removeItem(KEY);
        } catch {
            // Remembering is a convenience; the choice still holds for this visit.
        }
    }, [on]);

    /*
     * The desktop deliberately locks the viewport — no scrolling, no zoom (see
     * index.css and the viewport meta). The text version is an ordinary document
     * and must be allowed to scroll and to be pinched, so the lock is lifted for
     * as long as it is open.
     */
    useEffect(() => {
        const meta = document.querySelector('meta[name="viewport"]');
        const original = meta?.getAttribute('content') ?? null;
        if (on && meta) {
            meta.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');
        }
        document.documentElement.classList.toggle('text-version', on);
        return () => {
            if (meta && original !== null) meta.setAttribute('content', original);
            document.documentElement.classList.remove('text-version');
        };
    }, [on]);

    return { on, enable: useCallback(() => setOn(true), []), disable: useCallback(() => setOn(false), []) };
};
