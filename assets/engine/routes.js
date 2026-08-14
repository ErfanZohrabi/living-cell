// Cubic bézier evaluation for the pathway routes.
//
// Paths are deliberately restricted to a single cubic segment in the exact form
// "M x y C x1 y1 x2 y2 x3 y3". Supporting the full SVG path grammar would mean
// writing a parser; one segment per edge is enough to draw every route in the
// scene and keeps this module small enough to reason about and test.

const NUMBER = /-?\d*\.?\d+/g;

export function parsePath(d) {
  const nums = String(d).match(NUMBER)?.map(Number) ?? [];
  if (nums.length !== 8) {
    throw new Error(`route path must be one cubic segment (8 numbers), got ${nums.length}: ${d}`);
  }
  const [x0, y0, x1, y1, x2, y2, x3, y3] = nums;
  return { p0: { x: x0, y: y0 }, p1: { x: x1, y: y1 }, p2: { x: x2, y: y2 }, p3: { x: x3, y: y3 } };
}

export function pointAt(curve, t) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return {
    x: a * curve.p0.x + b * curve.p1.x + c * curve.p2.x + d * curve.p3.x,
    y: a * curve.p0.y + b * curve.p1.y + c * curve.p2.y + d * curve.p3.y
  };
}

// Sampled arc length. Used only to keep motion visually even between routes of
// very different lengths, so 24 samples is ample.
export function lengthOf(curve, samples = 24) {
  let total = 0;
  let prev = pointAt(curve, 0);
  for (let i = 1; i <= samples; i++) {
    const next = pointAt(curve, i / samples);
    total += Math.hypot(next.x - prev.x, next.y - prev.y);
    prev = next;
  }
  return total;
}

// The cell outline, copied from #membraneShape in index.html. Routes are tested
// against this so a hand-authored bézier cannot silently wander outside the cell.
const SHELL = [
  [139, 330], [130, 174], [269, 72], [460, 66],
  [460, 66], [674, 59], [863, 143], [878, 311],
  [878, 311], [894, 487], [741, 599], [523, 609],
  [523, 609], [305, 619], [149, 518], [139, 330]
];

// Even-odd point-in-polygon against a flattened version of the shell.
export function insideCell(x, y, inset = 0) {
  const poly = [];
  for (let s = 0; s < SHELL.length; s += 4) {
    const curve = {
      p0: { x: SHELL[s][0], y: SHELL[s][1] }, p1: { x: SHELL[s + 1][0], y: SHELL[s + 1][1] },
      p2: { x: SHELL[s + 2][0], y: SHELL[s + 2][1] }, p3: { x: SHELL[s + 3][0], y: SHELL[s + 3][1] }
    };
    for (let i = 0; i < 16; i++) poly.push(pointAt(curve, i / 16));
  }
  const cx = poly.reduce((sum, p) => sum + p.x, 0) / poly.length;
  const cy = poly.reduce((sum, p) => sum + p.y, 0) / poly.length;
  // Shrinking toward the centroid gives a margin, so a route grazing the
  // membrane still counts as outside.
  const shrunk = poly.map(p => ({
    x: p.x + (cx - p.x) * inset,
    y: p.y + (cy - p.y) * inset
  }));

  let hit = false;
  for (let i = 0, j = shrunk.length - 1; i < shrunk.length; j = i++) {
    const a = shrunk[i], b = shrunk[j];
    if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
}
