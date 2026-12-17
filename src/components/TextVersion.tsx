import { useEffect, useRef } from 'react';
import { POPUP_CONTENT, UNAVAILABLE_LABELS } from '../data/popupContent';
import type { PopupContent } from '../data/popupContent';
import ContentBlocks from './ContentBlocks';
import { ORGANIZERS } from '../data/organizers';
import { FAQ } from '../data/faq';
import { RULES } from '../data/rules';
import {
    CONTACT_EMAIL,
    EVENT_DATE_LONG,
    EVENT_NAME,
    INSTAGRAM_HANDLE,
    INSTAGRAM_URL,
    JUDGING_FORM_URL,
    MAPS_URL,
    MENTOR_FORM_URL,
    PHOTO_ALBUM_URL,
    REGISTER_URL,
    VENUE,
} from '../data/event';
import './TextVersion.css';

const Section = ({ id, content }: { id: string; content: PopupContent }) => (
    <section aria-labelledby={`textv-${id}`}>
        <h2 id={`textv-${id}`}>{content.heading}</h2>
        <ContentBlocks blocks={content.blocks} />
    </section>
);

/**
 * The text version of the site.
 *
 * The desktop is a simulation built out of flat artwork and pointer gestures:
 * every popup's words are vector paths inside an inert `<img>`, icons open on a
 * double-click, and the windows are dragged. That is the point of it visually,
 * and it is also why it cannot be the only way in.
 *
 * This is the same information as an ordinary document — real headings, real
 * links, one reading order, no gestures. It is not a cut-down version: anything
 * the desktop can tell you, this tells you, including the things that are not
 * published yet, so their absence is explained rather than silent.
 */
const TextVersion = ({ onExit }: { onExit: () => void }) => {
    const headingRef = useRef<HTMLHeadingElement | null>(null);

    /* Move the reading position into the document, so a screen reader starts
       here rather than wherever focus happened to be on the desktop. */
    useEffect(() => {
        headingRef.current?.focus();
    }, []);

    const unavailable = Object.values(UNAVAILABLE_LABELS);

    return (
        <div className="textv">
            <a className="textv__skip" href="#textv-main">
                Skip to content
            </a>

            <header className="textv__bar">
                <p className="textv__badge">Text version</p>
                <button type="button" className="textv__exit" onClick={onExit}>
                    Return to the desktop
                </button>
            </header>

            <main className="textv__main" id="textv-main">
                <h1 tabIndex={-1} ref={headingRef}>
                    {EVENT_NAME}
                </h1>

                <p className="textv__lead">
                    {EVENT_NAME} is Clemson&rsquo;s flagship hackathon, taking place on{' '}
                    {EVENT_DATE_LONG}.
                </p>

                <section aria-labelledby="textv-essentials">
                    <h2 id="textv-essentials">The essentials</h2>
                    <dl className="textv__pairs">
                        <div className="textv__pair">
                            <dt>Date</dt>
                            <dd>{EVENT_DATE_LONG}</dd>
                        </div>
                        <div className="textv__pair">
                            <dt>Location</dt>
                            <dd>
                                {VENUE}{' '}
                                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
                                    Open in Google Maps (opens in a new tab)
                                </a>
                            </dd>
                        </div>
                        <div className="textv__pair">
                            <dt>Register</dt>
                            <dd>
                                <a href={REGISTER_URL} target="_blank" rel="noopener noreferrer">
                                    Register for {EVENT_NAME} (opens in a new tab)
                                </a>
                            </dd>
                        </div>
                    </dl>
                </section>

                <Section id="about" content={POPUP_CONTENT.about} />
                <Section id="schedule" content={POPUP_CONTENT.schedule} />
                <Section id="tracks" content={POPUP_CONTENT.tracks} />
                <Section id="guide" content={POPUP_CONTENT.guide} />

                <section aria-labelledby="textv-organizers">
                    <h2 id="textv-organizers">Meet the organizers</h2>
                    {ORGANIZERS.length === 0 ? (
                        <p className="textv__note">The organizer list has not been published yet.</p>
                    ) : (
                        <ul className="textv__people">
                            {ORGANIZERS.map((organizer) => (
                                <li key={organizer.name}>
                                    <strong>{organizer.name}</strong>
                                    {' — '}
                                    {organizer.title}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/*
                  * The Mentor Form and Judging Form desktop icons are links, so
                  * they need an equivalent here — otherwise the two ways in for
                  * volunteers exist only as artwork.
                  */}
                <section aria-labelledby="textv-volunteer">
                    <h2 id="textv-volunteer">Volunteer as a mentor or judge</h2>
                    <ul>
                        <li>
                            <a href={MENTOR_FORM_URL} target="_blank" rel="noopener noreferrer">
                                Mentor interest form (opens in a new tab)
                            </a>
                        </li>
                        <li>
                            <a href={JUDGING_FORM_URL} target="_blank" rel="noopener noreferrer">
                                Judge interest form (opens in a new tab)
                            </a>
                        </li>
                    </ul>
                </section>

                {/*
                  * Rules, like the FAQ, keeps its wording in data rather than
                  * artwork — the desktop hides four of the five behind buttons,
                  * and this version shows them all at once.
                  */}
                <section aria-labelledby="textv-rules">
                    <h2 id="textv-rules">Rules</h2>
                    <ol>
                        {RULES.map((rule) => (
                            <li key={rule}>{rule}</li>
                        ))}
                    </ol>
                </section>

                {/*
                  * The FAQ window's content is real DOM text rather than
                  * artwork, so it is listed straight from the data here — the
                  * desktop hides four of the five answers behind buttons, and
                  * this version simply shows them all.
                  */}
                <section aria-labelledby="textv-faq">
                    <h2 id="textv-faq">Questions and answers</h2>
                    <dl className="textv__pairs">
                        {FAQ.map((entry) => (
                            <div className="textv__pair" key={entry.question}>
                                <dt>{entry.question}</dt>
                                <dd>{entry.answer}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <Section id="sponsors" content={POPUP_CONTENT.sponsors} />

                <section aria-labelledby="textv-contact">
                    <h2 id="textv-contact">Contact us</h2>
                    <dl className="textv__pairs">
                        <div className="textv__pair">
                            <dt>Email</dt>
                            <dd>
                                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                            </dd>
                        </div>
                        <div className="textv__pair">
                            <dt>Instagram</dt>
                            <dd>
                                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                                    @{INSTAGRAM_HANDLE} on Instagram (opens in a new tab)
                                </a>
                            </dd>
                        </div>
                    </dl>
                </section>

                <section aria-labelledby="textv-media">
                    <h2 id="textv-media">Photos and video</h2>
                    <p>
                        <a href={PHOTO_ALBUM_URL} target="_blank" rel="noopener noreferrer">
                            Photos and video from previous events (opens in a new tab)
                        </a>
                    </p>
                </section>

                {unavailable.length > 0 ? (
                    <section aria-labelledby="textv-soon">
                        <h2 id="textv-soon">Not published yet</h2>
                        <p>
                            These appear on the desktop but have no content behind them yet. They
                            are listed here so you know nothing is being withheld from this version.
                        </p>
                        <ul>
                            {unavailable.map((label) => (
                                <li key={label}>{label}</li>
                            ))}
                        </ul>
                    </section>
                ) : null}

                <Section id="credits" content={POPUP_CONTENT.settings} />

                <footer className="textv__foot">
                    <button type="button" className="textv__exit" onClick={onExit}>
                        Return to the desktop
                    </button>
                    <p className="textv__note">
                        The desktop presents this same information as a simulated retro operating
                        system, with draggable icons and windows. Your choice is remembered on this
                        device.
                    </p>
                </footer>
            </main>
        </div>
    );
};

export default TextVersion;
