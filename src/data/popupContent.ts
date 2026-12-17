/**
 * Text equivalents for the popup artwork.
 *
 * Every popup is a flat SVG with its words baked in as vector paths — there is
 * not a single `<text>` node in `public/popups`. The image is rendered inert
 * (`alt=""`), so without this file the entire contents of the site — what the
 * event is, when it runs, how to reach the organizers — is unreachable to a
 * screen reader, to find-in-page, and to translation.
 *
 * These transcriptions are the accessible equivalent of that artwork. They are
 * read in two places: hidden inside each popup, so the desktop itself is usable,
 * and visibly in the text version (components/TextVersion.tsx).
 *
 * **Keep these in step with the artwork.** If a popup SVG is re-exported with
 * different words, the transcription here has to change with it, or assistive
 * technology will confidently report the old copy.
 */

export type ContentBlock =
    | { kind: 'paragraph'; text: string }
    | { kind: 'list'; items: string[] }
    /** Pairs — a schedule time and what happens, a channel and its address. */
    | { kind: 'pairs'; items: { term: string; detail: string }[] }
    /** Describes a picture baked into the artwork. */
    | { kind: 'image'; describedAs: string };

export type PopupContent = {
    /** A real heading, rather than the artwork's filename-style window title. */
    heading: string;
    blocks: ContentBlock[];
};

/*
 * Keyed by popup id, matching POPUPS in popups/registry.ts.
 *
 * `organizers` and `faq` are deliberately absent: those popups' artwork is a
 * template and their content is already real text in the DOM
 * (components/OrganizerCarousel, components/FaqPanel), so transcribing it here
 * would duplicate it and could drift.
 */
/**
 * The three TBD windows all draw the same artwork, so they all say the same
 * thing. Written once here so the three transcriptions cannot drift apart from
 * each other or from the picture.
 */
const TBD_TEXT =
    'This is still being finalized. Check back later when CUhackit gets closer!';

const pending = (heading: string): PopupContent => ({
    heading,
    blocks: [{ kind: 'paragraph', text: TBD_TEXT }],
});

export const POPUP_CONTENT: Record<string, PopupContent> = {
    tracks: pending('Tracks'),
    guide: pending('Hacker Guide'),
    sponsors: pending('Sponsors'),
    welcome: {
        heading: 'Welcome',
        blocks: [
            { kind: 'paragraph', text: 'An email from the CUhackit team.' },
            {
                kind: 'pairs',
                items: [
                    { term: 'From', detail: 'cuhackit team' },
                    { term: 'Subject', detail: 'welcome to CUhackit 27!' },
                ],
            },
            {
                kind: 'paragraph',
                text: 'Thanks for your interest in CUhackit 27! Click the icons for more info about the event, and dont forget to register!',
            },
            { kind: 'paragraph', text: '— The Team' },
        ],
    },

    about: {
        heading: 'About CUhackit 27',
        blocks: [
            {
                kind: 'paragraph',
                text: "CUhackit 27 is Clemson's flagship hackathon! Bringing together students, industry sponsors, and mentors, CUhackit is a weekend of building, learning, and pushing your ideas further than you thought possible. Whether you're a seasoned hacker or coming off your first event at Hello World, CUhackit 27 is your chance to take on ambitious projects and see them through from idea to demo. Form a team, pick a challenge, and build something that tackles a real-world problem, with workshops and mentors there to support you every step of the way.",
            },
            {
                kind: 'paragraph',
                text: 'CUhackit also puts you face to face with the companies sponsoring the event. Connect with recruiters and engineers, compete in sponsor-specific challenges, and show off your work to people who are excited to see what students can create.',
            },
            {
                kind: 'paragraph',
                text: "And of course, no hackathon is complete without the essentials: enjoy free food throughout the event, grab some swag, and compete for bigger prizes. Whatever you're building, we can't wait to see it at CUhackit 27!",
            },
            {
                kind: 'image',
                describedAs:
                    'A group of students gathered around a laptop together at a previous hackathon.',
            },
        ],
    },

    /*
     * Two days, so the day labels matter: without them "12:00 PM Hacking
     * begins" and "12:00 PM Hacking Ends" read as a contradiction rather than
     * as the start and end of an overnight event. The artwork prints them as
     * "2/20" and "2/21"; spelled out here so a screen reader says a date
     * instead of "two slash twenty".
     */
    schedule: {
        heading: 'Schedule',
        blocks: [
            { kind: 'paragraph', text: 'Saturday 20 February' },
            {
                kind: 'pairs',
                items: [
                    { term: '10:00 AM', detail: 'Check-in' },
                    { term: '11:00 AM', detail: 'Opening Ceremony' },
                    { term: '12:00 PM', detail: 'Hacking begins' },
                ],
            },
            { kind: 'paragraph', text: 'Sunday 21 February' },
            {
                kind: 'pairs',
                items: [
                    { term: '12:00 PM', detail: 'Hacking Ends' },
                    { term: '12:30 PM', detail: 'Judging' },
                    { term: '2:30 PM', detail: 'Closing Ceremony' },
                ],
            },
            {
                kind: 'paragraph',
                text: 'A more detailed schedule will be released with the hacker guide!',
            },
        ],
    },

    contact: {
        heading: 'Contact us',
        blocks: [
            {
                kind: 'pairs',
                items: [
                    { term: 'Instagram', detail: '@cuhackit' },
                    { term: 'Email', detail: 'cuhackers@clemson.edu' },
                ],
            },
        ],
    },

    settings: {
        heading: 'Settings',
        blocks: [{ kind: 'paragraph', text: 'Made with caffeine by Mia & Jack.' }],
    },
};

/**
 * Desktop items that are focusable but have nothing behind them yet.
 *
 * They stay on the desktop because the artwork is part of the design, but a
 * screen reader should say so rather than offering a button that does nothing —
 * and the text version lists them so the absence is explained, not silent.
 */
export const UNAVAILABLE_LABELS: Record<string, string> = {
    rules: 'Rules',
    topsecret: 'Top Secret',
    mail: 'Mail',
};
