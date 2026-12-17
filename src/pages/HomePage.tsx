import { useIsMobile } from '../hooks/useIsMobile';
import { useTextVersion } from '../hooks/useTextVersion';
import DesktopView from '../views/DesktopView';
import MobileView from '../views/MobileView';
import TextVersion from '../components/TextVersion';

const HomePage = () => {
    const isMobile = useIsMobile();
    const textVersion = useTextVersion();

    if (textVersion.on) return <TextVersion onExit={textVersion.disable} />;

    return (
        <>
            {/*
             * The first focusable thing on the page, and hidden until it is
             * focused. The desktop below is a simulation — its words are baked
             * into artwork and its icons want a double-click — so the way out of
             * it has to be the very first thing a keyboard or screen reader user
             * meets, before any of it.
             */}
            <button
                type="button"
                className="visually-hidden visually-hidden--focusable"
                onClick={textVersion.enable}
            >
                Switch to the text version of this site
            </button>

            {isMobile ? (
                <MobileView onPlainText={textVersion.enable} />
            ) : (
                <DesktopView onPlainText={textVersion.enable} />
            )}
        </>
    );
};

export default HomePage;
