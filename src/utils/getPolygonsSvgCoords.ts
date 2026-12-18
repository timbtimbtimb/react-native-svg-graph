import type { Bounds } from './getBounds';
import type { Transformer } from './getTransformer';
import svgCoords2SvgLineCoords from './svgCoords2SvgLineCoords';

export default function getPolygonsSvgCoords(
  bounds: Bounds,
  transformer: Transformer,
  values: [number, number][],
  smooth: boolean
) {
  // The fill's edge is the line's own path, closed in straight segments.
  const line = svgCoords2SvgLineCoords(values.map(transformer), smooth);

  const positivePolygon = closeOn(
    line,
    bounds,
    transformer,
    bounds.zeroVisibleMinValueY
  );
  const negativePolygon = closeOn(
    line,
    bounds,
    transformer,
    bounds.zeroVisibleMaxValueY
  );

  return { positivePolygon, negativePolygon };
}

/** The line, then down to `y` at the right edge, across, and back to its start. */
function closeOn(
  line: string,
  bounds: Bounds,
  transformer: Transformer,
  y: number
) {
  if (line === '') return '';

  const [rightX, rightY] = transformer([bounds.maxValueX, y]);
  const [leftX, leftY] = transformer([bounds.minValueX, y]);

  return `${line} L ${rightX} ${rightY} L ${leftX} ${leftY} Z`;
}
