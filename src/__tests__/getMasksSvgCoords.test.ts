import getBounds from '../utils/getBounds';
import getMasksSvgCoords, { LINE_WIDTH } from '../utils/getMasksSvgCoords';
import getTransformer from '../utils/getTransformer';
import getViewBox from '../utils/getViewBox';

const viewBox = getViewBox(400, 200);

/** Whether a line lying on `value` takes its negative colour over its whole width. */
function isWhollyNegative(value: number, values: [number, number][]) {
  const bounds = getBounds(values, true);
  const transformer = getTransformer(values, viewBox, bounds);
  const { negativeLineClip } = getMasksSvgCoords(bounds, transformer);
  const ys = negativeLineClip
    .split(' ')
    .map((point) => Number(point.split(',')[1]));
  const [, y] = transformer([0, value]);

  return (
    Math.min(...ys) <= y - LINE_WIDTH / 2 &&
    Math.max(...ys) >= y + LINE_WIDTH / 2
  );
}

const belowZero: [number, number][] = [
  [0, 6],
  [1, 0],
  [2, -8],
];
const downToZero: [number, number][] = [
  [0, 6],
  [1, 0],
  [2, 0],
];
const onZero: [number, number][] = [
  [0, 0],
  [1, 0],
];

describe('getMasksSvgCoords', () => {
  it('covers a line lying on its lowest value', () => {
    expect(isWhollyNegative(-8, belowZero)).toBe(true);
  });

  it.each([
    ['goes below zero', belowZero],
    ['stops at zero', downToZero],
    ['never leaves zero', onZero],
  ])('covers a line lying on zero in a series that %s', (_, values) => {
    expect(isWhollyNegative(0, values)).toBe(true);
  });

  it('leaves a line above zero its positive colour', () => {
    expect(isWhollyNegative(1, belowZero)).toBe(false);
  });
});
