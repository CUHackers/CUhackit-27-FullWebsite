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
 * The team, in the order the carousel steps through them.
 *
 * Portraits are cropped square and centred on the face before they land here —
 * the frame is 1:1 and `object-fit: cover` would otherwise centre-crop a
 * rectangular photo and cut the head. 512px is about 2.5x the frame's rendered
 * size, so they stay sharp on a dense screen without carrying the originals.
 */
export const ORGANIZERS: Organizer[] = [
    { name: 'Hazel Torek', title: 'Co-Director', photo: '/organizers/hazel-torek.jpg' },
    { name: 'Keely Hong', title: 'Co-Director', photo: '/organizers/keely-hong.jpg' },
    { name: 'Jack Stinson', title: 'Logistics Lead', photo: '/organizers/jack-stinson.jpg' },
    { name: 'Rohit Vummadi', title: 'Hacker Exp Co-Lead', photo: '/organizers/rohit-vummadi.jpg' },
    {
        name: 'Shatakshi Dixit',
        title: 'Hacker Exp Co-Lead',
        photo: '/organizers/shatakshi-dixit.jpg',
    },
    { name: 'Varun Sethi', title: 'Partnerships Lead', photo: '/organizers/varun-sethi.jpg' },
    { name: 'Mia Yancey', title: 'Design Lead', photo: '/organizers/mia-yancey.jpg' },
    { name: 'Rishi Patel', title: 'Finance Lead', photo: '/organizers/rishi-patel.jpg' },
    /*
     * Cropped from an Instagram screenshot rather than a shot from the photo
     * session, so this one is 384px and softer than its neighbours. Replace it
     * if a full-resolution portrait turns up.
     */
    { name: 'Maya Mack', title: 'Public Relations Lead', photo: '/organizers/maya-mack.jpg' },
];
