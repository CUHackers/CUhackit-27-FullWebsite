/**
 * The organizers shown in the "Meet the Organizers" popup.
 *
 * Editing this array is the whole job — the popup reads its length for the
 * cycling and nothing else knows how many there are. Order here is the order the
 * arrows step through, and it wraps at both ends.
 *
 * `photo` is an absolute path under /public, like every other static asset in
 * this project. The artwork's frame is **square**, and the image is drawn with
 * `object-fit: cover`, so an off-square photo is cropped rather than squashed —
 * supply roughly 400x400 and nothing has to be reasoned about.
 */
export type Organizer = {
    name: string;
    /** Role, shown between the arrows. */
    title: string;
    /** e.g. '/organizers/jane-doe.jpg' */
    photo: string;
};

/*
 * Placeholders, so the cycling is testable before the real list lands. Each one
 * is a flat colour tile with its number on it, which makes it obvious at a
 * glance that the photo changed with the text. Replace the whole array.
 */
export const ORGANIZERS: Organizer[] = [
    { name: 'Placeholder One', title: 'Director', photo: '/organizers/placeholder-1.svg' },
    { name: 'Placeholder Two', title: 'Logistics Lead', photo: '/organizers/placeholder-2.svg' },
    { name: 'Placeholder Three', title: 'Design Lead', photo: '/organizers/placeholder-3.svg' },
    { name: 'Placeholder Four', title: 'Sponsorship Lead', photo: '/organizers/placeholder-4.svg' },
];
