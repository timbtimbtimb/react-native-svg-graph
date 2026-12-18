import svgCoords2SvgLineCoords from '../utils/svgCoords2SvgLineCoords';

/** Every x the path passes through or pulls towards, in order: ends and control points. */
function pathXs(path: string) {
  return [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((match) =>
    Number(match[1])
  );
}

describe('svgCoords2SvgLineCoords', () => {
  it('never runs backwards across unevenly spaced points', () => {
    // Readings every 3 hours, a week missing, then readings again.
    const points: [number, number][] = [
      [0, 50],
      [1, 52],
      [2, 51],
      [3, 53],
      [60, 40],
      [61, 38],
      [62, 39],
    ];

    const xs = pathXs(svgCoords2SvgLineCoords(points, true));
    const backwards = xs.filter((x, i) => i > 0 && x < (xs[i - 1] ?? x));

    expect(backwards).toEqual([]);
  });

  it('keeps a flat stretch flat', () => {
    const path = svgCoords2SvgLineCoords(
      [
        [0, 10],
        [1, 10],
        [2, 20],
      ],
      true
    );

    expect(path).toBe('M 0 10 C 0.5 10,0.5 10,1 10 C 1.5 10,1.5 20,2 20');
  });

  it('draws straight segments when not smooth', () => {
    const path = svgCoords2SvgLineCoords([
      [0, 10],
      [1, 20],
    ]);

    expect(path).toBe('M 0 10 L 1 20');
  });
});
