import { useIsMobile } from '../hooks/useIsMobile';
import DesktopView from '../views/DesktopView';
import MobileView from '../views/MobileView';

const HomePage = () => {
    const isMobile = useIsMobile();

    return isMobile ? <MobileView /> : <DesktopView />;
};

export default HomePage;
