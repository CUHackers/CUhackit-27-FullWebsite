import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ORGANIZERS } from '../data/organizers';
import type { Box, PopupCarousel } from '../popups/registry';

const pct = (box: Box): CSSProperties => ({
    left: `${box.left}%`,
    top: `${box.top}%`,
    width: `${box.width}%`,
    height: `${box.height}%`,
});

/** VT323 is monospace and advances exactly 0.4em per character. */
const ADVANCE = 0.4;

/**
 * A box plus the largest font that still fits `text` inside it.
 *
 * Because the font is monospace, the fitting size is arithmetic — n characters
 * need `n * 0.4em`, so the band's own width divided by that is the cap. The CSS
 * takes the smaller of this and the design size, which means ordinary names and
 * roles render at the size the mockup specifies and only unusually long ones are
 * scaled back. Worth doing in numbers rather than by measuring the rendered text:
 * nothing then depends on layout, fonts or a resize notification having happened.
 */
const fitted = (box: Box, text: string): CSSProperties =>
    ({
        ...pct(box),
        '--popup-fit-font': `${(box.width / (ADVANCE * Math.max(text.length, 1))).toFixed(2)}cqw`,
    }) as CSSProperties;

/**
 * The live content of the "Meet the Organizers" window.
 *
 * Its artwork is a template rather than a finished picture: the SVG paints the
 * frame, the arrows and an empty portrait box, and everything that changes is an
 * overlay positioned from `PopupCarousel` — the same percentages-of-the-viewBox
 * trick the window buttons already use, just opaque and carrying content.
 *
 * The index is local state, so closing and reopening the window starts back at
 * the first organizer. That matches the rest of the desktop, where nothing
 * survives a reload either.
 */
const OrganizerCarousel = ({ geometry }: { geometry: PopupCarousel }) => {
    const [index, setIndex] = useState(0);
    const count = ORGANIZERS.length;

    /*
     * Warm every portrait once. Stepping to an undecoded image would blank the
     * frame for a moment, and the artwork underneath is an opaque checkerboard
     * rather than empty space, so the flash would be very visible.
     */
    useEffect(() => {
        ORGANIZERS.forEach((organizer) => {
            const image = new Image();
            image.src = organizer.photo;
        });
    }, []);

    /* Wraps at both ends: the list is a ring, so there is no dead arrow. */
    const step = useCallback(
        (delta: number) => setIndex((previous) => (previous + delta + count) % count),
        [count],
    );

    const onKeyDown = useCallback(
        (event: ReactKeyboardEvent<HTMLDivElement>) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            step(event.key === 'ArrowLeft' ? -1 : 1);
        },
        [step],
    );

    if (count === 0) return null;

    // Guarded rather than indexed straight: an edit to the list while the window
    // is open (HMR, or a shorter array later) would otherwise read past the end.
    const organizer = ORGANIZERS[Math.min(index, count - 1)];

    return (
        /* Arrow keys work whenever one of the arrows has focus. */
        <div className="popup__carousel" onKeyDown={onKeyDown}>
            <img
                className="popup__carousel-photo"
                style={pct(geometry.photo)}
                src={organizer.photo}
                alt={organizer.name}
                draggable={false}
            />

            {/* Announced as one unit, so a screen reader reads the new name and
                role together rather than twice per step. */}
            <div aria-live="polite">
                <div
                    className="popup__carousel-name"
                    style={fitted(geometry.name, organizer.name)}
                >
                    {organizer.name}
                </div>
                <div
                    className="popup__carousel-title"
                    style={fitted(geometry.title, organizer.title)}
                >
                    {organizer.title}
                </div>
            </div>

            {/* No stopPropagation here, unlike the window buttons: these sit well
                clear of the title bar, so letting the press bubble costs nothing
                and lets it raise the window like a press anywhere else. */}
            <button
                type="button"
                className="popup__carousel-arrow"
                style={pct(geometry.prev)}
                aria-label="Previous organizer"
                onClick={() => step(-1)}
            />
            <button
                type="button"
                className="popup__carousel-arrow"
                style={pct(geometry.next)}
                aria-label="Next organizer"
                onClick={() => step(1)}
            />
        </div>
    );
};

export default OrganizerCarousel;
