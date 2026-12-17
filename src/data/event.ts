/**
 * The event's own facts, in one place.
 *
 * These used to live inline in views/Scene.tsx. They are shared now because the
 * text version (components/TextVersion.tsx) states the same things in words, and
 * two copies of a date or a registration link would eventually disagree — with
 * the accessible copy being the one nobody notices has gone stale.
 */

export const EVENT_NAME = 'CUhackit ’27';

/** As the taskbar prints it. */
export const EVENT_DATE_SHORT = '02/20/2027';

/**
 * Spelled out, so a screen reader reads a date rather than nine digits — and
 * as a range, because hacking runs overnight into Sunday (see the schedule).
 * EVENT_DATE_SHORT above stays the start date: it is the taskbar's clock
 * readout, which has room for one date, not two.
 */
export const EVENT_DATE_LONG = 'Saturday 20 to Sunday 21 February 2027';

export const VENUE = '225 Walter T Cox Blvd, Clemson, SC 29634';

/*
 * Maps' documented search endpoint, so the address resolves the same way it
 * would if it were typed into Google Maps directly. Keep it in step with VENUE
 * above — the Location icon opens this, and the text version prints that.
 */
export const MAPS_URL =
    'https://www.google.com/maps/search/?api=1&query=225%20Walter%20T%20Cox%20Blvd%2C%20Clemson%2C%20SC%2029634';

/*
 * The three Google Forms, as bare /viewform links. The links as handed over
 * carried a `?usp=` parameter (`publish-editor`, `header`) that Forms adds to
 * whichever copy button you press; it is source tracking, not part of the
 * address, so it is dropped here.
 *
 * NOTE: as of 17 December 2026 all three send a signed-out visitor to a Google
 * sign-in page rather than to the form, so anyone without a Google account (or
 * outside the organization the form is restricted to) cannot respond. If that
 * is not intended, change it in Forms — nothing in this repo can.
 */
export const REGISTER_URL =
    'https://docs.google.com/forms/d/e/1FAIpQLSfbyfq798UCj2iCsQSOULtbQD2AYAM6d8rAyoN8_TXb6CPUYQ/viewform';

export const MENTOR_FORM_URL =
    'https://docs.google.com/forms/d/e/1FAIpQLSeIyqkeoJUXayjBiKCre17bYfext3NpgYZTW8VM0Pek85Dwwg/viewform';

export const JUDGING_FORM_URL =
    'https://docs.google.com/forms/d/e/1FAIpQLSevhB9rSTEOHBBscQuRAqlV43_mNXyYbbYl9xnL0UidEE1L_A/viewform';

/** Shared Box folder — reached from both the Photos icon and the Video app. */
export const PHOTO_ALBUM_URL = 'https://clemson.box.com/s/5dy8u36ady26zpg9qi8mqufesdlb0wfc';

export const CONTACT_EMAIL = 'cuhackers@clemson.edu';
export const INSTAGRAM_HANDLE = 'cuhackit';
export const INSTAGRAM_URL = 'https://instagram.com/cuhackit';
