import { useCallback, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { FAQ } from '../data/faq';
import type { Box, PopupFaq } from '../popups/registry';

const pct = (box: Box): CSSProperties => ({
    left: `${box.left}%`,
    top: `${box.top}%`,
    width: `${box.width}%`,
    height: `${box.height}%`,
});

/**
 * The live content of the FAQs window.
 *
 * The artwork draws five buttons and an empty tan panel. Unlike the organizer
 * carousel, the buttons already carry their labels — "QUESTION 1" and so on —
 * so nothing is drawn over them; they get transparent hit areas like the window
 * furniture, and only the panel carries content.
 *
 * Which question is showing is local state, so closing and reopening the window
 * starts back at the first one, matching the rest of the desktop.
 */
const FaqPanel = ({ geometry }: { geometry: PopupFaq }) => {
    const [index, setIndex] = useState(0);
    const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);

    /*
     * The artwork fixes how many buttons exist, so never render more than it
     * draws — and never more than the data fills, which leaves the remaining
     * buttons out entirely rather than wiring them to nothing.
     */
    const count = Math.min(FAQ.length, geometry.questions.length);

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

    const entry = FAQ[Math.min(index, count - 1)];

    return (
        <div className="popup__faq" onKeyDown={onKeyDown}>
            {/* Announced as one unit so a screen reader reads the question and
                its answer together rather than once per element. */}
            <div className="popup__faq-answer" style={pct(geometry.answer)} aria-live="polite">
                <p className="popup__faq-question">{entry.question}</p>
                <p className="popup__faq-text">{entry.answer}</p>
            </div>

            {geometry.questions.slice(0, count).map((box, i) => (
                <button
                    key={FAQ[i].question}
                    type="button"
                    ref={(el) => {
                        buttonsRef.current[i] = el;
                    }}
                    className="popup__faq-button"
                    style={pct(box)}
                    /*
                     * The painted label leads, so the accessible name still
                     * contains the words on screen (WCAG 2.5.3) while also
                     * saying what the question actually is.
                     */
                    aria-label={`Question ${i + 1}: ${FAQ[i].question}`}
                    aria-pressed={i === index}
                    onClick={() => setIndex(i)}
                />
            ))}
        </div>
    );
};

export default FaqPanel;
