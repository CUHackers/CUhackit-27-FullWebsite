import { useSyncExternalStore } from 'react';

/** Below this width the desktop simulation is replaced by the mobile view. */
export const MOBILE_BREAKPOINT = 820;

const QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

/*
 * One MediaQueryList for the app's lifetime. Creating a fresh one on every
 * snapshot read is wasteful, and holding the reference keeps its listener from
 * being collected.
 */
const mql = window.matchMedia(QUERY);

const subscribe = (onStoreChange: () => void) => {
    mql.addEventListener('change', onStoreChange);
    /*
     * `resize` is a second trigger on purpose: some embedded and device-emulated
     * viewports change the page width without dispatching a MediaQueryList
     * `change` event, which would otherwise leave the view stuck on whichever
     * layout was picked at mount. Re-reading a cached boolean is cheap, and
     * React bails out of the render when the snapshot is unchanged.
     */
    window.addEventListener('resize', onStoreChange);

    return () => {
        mql.removeEventListener('change', onStoreChange);
        window.removeEventListener('resize', onStoreChange);
    };
};

const getSnapshot = () => mql.matches;

export const useIsMobile = () => useSyncExternalStore(subscribe, getSnapshot);
