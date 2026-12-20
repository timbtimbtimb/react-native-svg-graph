import type { Bounds } from './getBounds';
import type { Transformer } from './getTransformer';

/** The width of a series' line, in pixels. */
export const LINE_WIDTH = 3;

/** Half of the line's width, and a pixel for its smoothed edge. */
const OVERHANG = LINE_WIDTH / 2 + 1;

export default function getMasksSvgCoords(
  bounds: Bounds,
  transformer: Transformer
) {
  const [left, zeroY] = transformer([bounds.minValueX, 0]);
  const [right, bottom] = transformer([
    bounds.maxValueX,
    bounds.zeroVisibleMinValueY,
  ]);
  const [, top] = transformer([bounds.minValueX, bounds.zeroVisibleMaxValueY]);

  const negativeMask = rectangle(left, right, zeroY, bottom);
  const positiveMask = rectangle(left, right, zeroY, top);

  // Where the line takes its negative colour: zero and below, over its whole
  // width. A line lying on zero or on the plot's bottom edge has half of its
  // width past it, which would otherwise keep the positive colour.
  const negativeLineClip = rectangle(
    left - OVERHANG,
    right + OVERHANG,
    zeroY - OVERHANG,
    Math.max(zeroY, bottom) + OVERHANG
  );

  return { negativeMask, positiveMask, negativeLineClip };
}

/** An SVG polygon's points, for a rectangle between two edges each way. */
function rectangle(left: number, right: number, startY: number, endY: number) {
  return `${left},${startY} ${right},${startY} ${right},${endY} ${left},${endY}`;
}
