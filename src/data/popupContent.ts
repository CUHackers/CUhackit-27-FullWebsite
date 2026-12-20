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
 *
 * One deliberate exception: the event is written "CUhackit ’27" here, with
 * an apostrophe, while the artwork paints it without one. That is a
 * chosen inconsistency — the spoken and written name should match the rest of
 * the site rather than the lettering in a picture nobody reading this can see.
 * Everything else must still follow the artwork word for word.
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
 * `organizers`, `faq` and `rules` are deliberately absent: those popups'
 * artwork is a template and their content is already real text in the DOM
 * (components/OrganizerCarousel, components/PickerPanel), so transcribing it
 * here would duplicate it and could drift.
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
                    { term: 'From', detail: 'CUhackit team' },
                    { term: 'Subject', detail: 'welcome to CUhackit ’27!' },
                ],
            },
            {
                kind: 'paragraph',
                text: 'Thanks for your interest in CUhackit ’27! Click the icons for more info about the event, and don’t forget to register!',
            },
            { kind: 'paragraph', text: '— The Team' },
        ],
    },

    about: {
        heading: 'About CUhackit ’27',
        blocks: [
            {
                kind: 'paragraph',
                text: "CUhackit ’27 is Clemson's flagship hackathon. It's a weekend where students, industry sponsors, and mentors come together to build and learn. Whether you're a seasoned hacker or fresh off your first event at Hello World, you can form a team, pick a challenge, and take an ambitious project from idea to demo. Workshops and mentors will support you along the way.",
            },
            {
                kind: 'paragraph',
                text: "You'll also get to meet recruiters and engineers from our sponsors, compete in sponsor-specific challenges, and show them your work. There'll be free food all weekend, plus swag and bigger prizes. We can't wait to see what you build!",
            },
            {
                kind: 'image',
                describedAs:
                    'Four students gathered around a sticker-covered laptop at a table in a bright room.',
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
