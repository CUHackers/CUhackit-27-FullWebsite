import Scene from './Scene';

/*
 * Same scene as desktop, scaled down and read-only: icons keep their relative
 * positions and the taskbar keeps its order, but nothing can be dragged.
 */
const MobileView = ({ onPlainText }: { onPlainText: () => void }) => (
    <Scene mobile onPlainText={onPlainText} />
);

export default MobileView;
