import { useCallback, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { Box, PopupPicker } from '../popups/registry';

const pct = (box: Box): CSSProperties => ({
    left: `${box.left}%`,
    top: `${box.top}%`,
    width: `${box.width}%`,
    height: `${box.height}%`,
});

/**
 * The live content of a *picker* window — the FAQs and the Rules.
 *
 * The artwork draws a column of buttons and an empty panel. Unlike the
 * organizer carousel, the buttons already carry their labels ("QUESTION 1",
 * "Rule 1"), so nothing is drawn over them; they get transparent hit areas like
 * the window furniture, and only the panel carries content.
 *
 * Which entry is showing is local state, so closing and reopening the window
 * starts back at the first one, matching the rest of the desktop.
 */
const PickerPanel = ({ geometry }: { geometry: PopupPicker }) => {
    const [index, setIndex] = useState(0);
    const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);

    /*
     * The artwork fixes how many buttons exist, so never render more than it
     * draws — and never more than the data fills, which leaves the remaining
     * buttons out entirely rather than wiring them to nothing.
     */
    const count = Math.min(geometry.entries.length, geometry.buttons.length);

    /* Up/Down move through the list and take focus with them, which is what a
       grouped set of buttons is expected to do. Wraps at both ends. */
    const onKeyDown = useCallback(
        (event: ReactKeyboardEvent<HTMLDivElement>) => {
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
            event.preventDefault();
            const delta = event.key === 'ArrowUp' ? -1 : 1;
            setIndex((previous) => {
                const next = (previous + delta + count) % count;
                buttonsRef.current[next]?.focus();
                return next;
            });
        },
        [count],
    );

    if (count === 0) return null;

    const current = Math.min(index, count - 1);
    const entry = geometry.entries[current];
    /* A numbered list labels itself by position; everything else uses whatever
       title the entry carries. */
    const heading = geometry.numbered ? `${geometry.label} ${current + 1}:` : entry.heading;

    const panelStyle = {
        ...pct(geometry.panel),
        ...(geometry.headingColor ? { '--popup-picker-heading': geometry.headingColor } : {}),
    } as CSSProperties;

    return (
        <div className="popup__picker" onKeyDown={onKeyDown}>
            {/* Announced as one unit so a screen reader reads the heading and
                its body together rather than once per element. */}
            <div className="popup__picker-panel" style={panelStyle} aria-live="polite">
                {heading ? <p className="popup__picker-heading">{heading}</p> : null}
                <p className="popup__picker-text">{entry.body}</p>
            </div>

            {geometry.buttons.slice(0, count).map((box, i) => (
                <button
                    /* Keyed by position, not by text: these slots are fixed by
                       the artwork, and two entries can legitimately read the
                       same (five identical FAQ placeholders did). */
                    key={`${geometry.label}-${i}`}
                    type="button"
                    ref={(el) => {
                        buttonsRef.current[i] = el;
                    }}
                    className="popup__picker-button"
                    style={pct(box)}
                    /*
                     * The painted label leads, so the accessible name still
                     * contains the words on screen (WCAG 2.5.3) while also
                     * saying what the entry actually is.
                     */
                    aria-label={`${geometry.label} ${i + 1}: ${
                        geometry.entries[i].heading ?? geometry.entries[i].body
                    }`}
                    aria-pressed={i === index}
                    onClick={() => setIndex(i)}
                />
            ))}
        </div>
    );
};

export default PickerPanel;
