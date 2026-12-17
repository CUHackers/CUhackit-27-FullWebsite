import Scene from './Scene';

const DesktopView = ({ onPlainText }: { onPlainText: () => void }) => (
    <Scene onPlainText={onPlainText} />
);

export default DesktopView;
