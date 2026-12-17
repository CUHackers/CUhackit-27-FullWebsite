/**
 * The FAQ window's questions and answers.
 *
 * The artwork paints five buttons reading "QUESTION 1" through "QUESTION 5",
 * so the real wording cannot appear on the buttons themselves. It lives here
 * instead, and is used twice: as each button's accessible name (prefixed with
 * the painted label, so what a speech-input user says still matches what they
 * see) and as the content of the tan panel on the right.
 *
 * Five is the number of buttons the artwork draws. Extra entries are ignored
 * and missing ones leave their button inert, so the list can be filled in a
 * few at a time without anything breaking — but keep it at five to match the
 * picture.
 */

export type FaqEntry = {
    /** Shown at the top of the answer panel, and in the button's label. */
    question: string;
    /** The panel's body. Long answers scroll inside the panel. */
    answer: string;
};

/**
 * Placeholders. Replacing them is this file only — nothing else needs to
 * change, because the geometry is keyed by position rather than by content.
 */
export const FAQ: FaqEntry[] = [
    {
        question: 'Placeholder question one',
        answer: 'This answer has not been written yet. Replace it in src/data/faq.ts.',
    },
    {
        question: 'Placeholder question two',
        answer: 'This answer has not been written yet. Replace it in src/data/faq.ts.',
    },
    {
        question: 'Placeholder question three',
        answer: 'This answer has not been written yet. Replace it in src/data/faq.ts.',
    },
    {
        question: 'Placeholder question four',
        answer: 'This answer has not been written yet. Replace it in src/data/faq.ts.',
    },
    {
        question: 'Placeholder question five',
        answer: 'This answer has not been written yet. Replace it in src/data/faq.ts.',
    },
];
