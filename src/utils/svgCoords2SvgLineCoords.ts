type Point = [number, number];

/** Whether the line is flat on either side of `current`. */
function isBesideFlat(previous: Point, current: Point, next: Point) {
  return previous[1] === current[1] || current[1] === next[1];
}

/**
 * The line's slope at `current`, from its two neighbours. Zero beside a flat
 * stretch, so a plateau stays flat, and where the neighbours share an x.
 */
function slopeAt(previous: Point, current: Point, next: Point) {
  const width = next[0] - previous[0];

  if (isBesideFlat(previous, current, next) || width === 0) return 0;

  return (next[1] - previous[1]) / width;
}

/**
 * The share of a segment's width between an end and its control point: half
 * beside a flat stretch, which keeps a step square, a third otherwise.
 */
function handleShare(previous: Point, current: Point, next: Point) {
  return isBesideFlat(previous, current, next) ? 1 / 2 : 1 / 3;
}

export default function svgCoords2SvgLineCoords(
  svgCoords: Point[],
  smooth: boolean = false
) {
  const first = svgCoords[0];

  if (first == null || svgCoords.length < 2) return '';

  let d = `M ${first[0]} ${first[1]}`;

  if (!smooth) {
    for (let i = 1; i < svgCoords.length; i++) {
      const [x, y] = svgCoords[i] as Point;
      d += ` L ${x} ${y}`;
    }

    return d;
  }

  // Each segment's control points stay inside its own x range, along the
  // slope at each end. The step to the neighbours, which Catmull-Rom uses,
  // pulled them past the segment's ends wherever the points were unevenly
  // spaced, and the line ran backwards.
  for (let i = 0; i < svgCoords.length - 1; i++) {
    const p1 = svgCoords[i] as Point;
    const p2 = svgCoords[i + 1] as Point;
    const p0 = svgCoords[i - 1] ?? p1;
    const p3 = svgCoords[i + 2] ?? p2;

    const width = p2[0] - p1[0];
    const outWidth = width * handleShare(p0, p1, p2);
    const inWidth = width * handleShare(p1, p2, p3);

    const cp1: Point = [
      p1[0] + outWidth,
      p1[1] + slopeAt(p0, p1, p2) * outWidth,
    ];
    const cp2: Point = [p2[0] - inWidth, p2[1] - slopeAt(p1, p2, p3) * inWidth];

    d += ` C ${cp1.join(' ')},${cp2.join(' ')},${p2.join(' ')}`;
  }

  return d;
}
