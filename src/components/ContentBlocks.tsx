import type { ContentBlock } from '../data/popupContent';

/**
 * Renders transcribed artwork as ordinary semantic HTML.
 *
 * Shared by the two places the transcriptions surface: visibly in the text
 * version, and hidden inside each popup so the desktop itself is readable. One
 * renderer so the two can never describe the same artwork differently — the
 * only thing that differs is whether image descriptions come along.
 */
const ContentBlocks = ({
    blocks,
    omitImages = false,
}: {
    blocks: readonly ContentBlock[];
    /**
     * Drop `image` blocks. They describe a picture inside the artwork, which is
     * useful where the artwork is on screen — hidden inside a popup — and odd
     * where it is not, as in the text version, which would announce an image
     * that isn't there.
     */
    omitImages?: boolean;
}) => (
    <>
        {blocks.map((block, index) => {
            if (block.kind === 'image' && omitImages) return null;

            if (block.kind === 'paragraph') return <p key={index}>{block.text}</p>;

            if (block.kind === 'list')
                return (
                    <ul key={index}>
                        {block.items.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                );

            if (block.kind === 'image')
                return (
                    <p className="textv__note" key={index}>
                        Image: {block.describedAs}
                    </p>
                );

            return (
                <dl className="textv__pairs" key={index}>
                    {block.items.map((pair, i) => (
                        <div className="textv__pair" key={`${pair.term}-${i}`}>
                            <dt>{pair.term}</dt>
                            <dd>{pair.detail}</dd>
                        </div>
                    ))}
                </dl>
            );
        })}
    </>
);

export default ContentBlocks;
