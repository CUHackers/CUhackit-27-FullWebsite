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
 * The real questions, as the team wrote them, with light edits: "complementary"
 * corrected to "complimentary", a couple of phrasings smoothed, and the longest
 * answer tightened so it fits the panel without scrolling.
 */
export const FAQ: FaqEntry[] = [
    {
        question: 'How much does it cost to attend CUhackit?',
        answer: 'Nothing! CUhackit is completely free, with complimentary meals, swag, and prizes all included!',
    },
    {
        question: 'How many people can be in a team?',
        answer: 'Teams can be two to four people, though we recommend a full team of four!',
    },
    {
        question: "What if I don't have a team?",
        answer: 'Don\'t worry! We run a Team Formation activity so everyone gets the chance to work with a group!',
    },
    {
        question: 'Do I need to stay the entire time?',
        answer: 'You must attend the Opening and Closing Ceremonies and judging. We strongly recommend staying the whole time to make the most of what we have planned!',
    },
    {
        question: 'How will I know what to create?',
        answer: 'We announce tracks to give you a general idea of what to build, plus sponsor challenges to help guide your project!',
    },
];
