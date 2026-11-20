/**
 * These SVGs come out of a vector exporter that emits one path per pixel, so
 * they are enormous relative to what they draw. SVGO cuts that down losslessly.
 *
 * The viewBox must survive: it is load-bearing here. Icon framing was
 * normalised by rewriting each viewBox, and every popup's title bar and buttons
 * are positioned as percentages of it. Strip it and the icons lose their
 * framing and the popup hit areas detach from the artwork — invisibly, since
 * the overlays are transparent.
 *
 * SVGO 4 dropped `removeViewBox` from `preset-default`, so it is safe by
 * default. If this is ever upgraded or the preset is swapped out, re-check that
 * `viewBox` is still present on every file in public/.
 */
export default {
  multipass: true,
  plugins: ['preset-default'],
};
