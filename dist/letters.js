import {points} from './strokes.js';

// Letter shapes as schools teach them. y = 0 is the top of a small letter and y = 28 is the
// writing line; tall letters reach -24 and tails reach 52.
const BOWL = [['M', 25, 14], ['C', 25, 6.3, 19.6, 0, 13, 0], ['C', 6.4, 0, 1, 6.3, 1, 14], ['C', 1, 21.7, 6.4, 28, 13, 28], ['C', 19.6, 28, 25, 21.7, 25, 14]];
const RIGHT_BOWL = [['M', 1, 14], ['C', 1, 6.3, 6.4, 0, 13, 0], ['C', 19.6, 0, 25, 6.3, 25, 14], ['C', 25, 21.7, 19.6, 28, 13, 28], ['C', 6.4, 28, 1, 21.7, 1, 14]];
const ARCH = [['M', 1, 10], ['C', 3, 3, 8, 0, 12, 0], ['C', 18, 0, 21, 4, 21, 10], ['L', 21, 28]];
const line = (...xy) => xy.flatMap((v, i) => i % 2 ? [] : [[i ? 'L' : 'M', v, xy[i + 1]]]);
const LETTERS = {
  a: [26, [BOWL, line(25, 0, 25, 28)]],
  b: [26, [line(1, -24, 1, 28), RIGHT_BOWL]],
  c: [23, [[['M', 22, 4], ['C', 19.5, 1.5, 16.5, 0, 13, 0], ['C', 6.4, 0, 1, 6.3, 1, 14], ['C', 1, 21.7, 6.4, 28, 13, 28], ['C', 16.5, 28, 19.5, 26.5, 22, 24]]]],
  d: [26, [BOWL, line(25, -24, 25, 28)]],
  e: [25, [[['M', 2, 13], ['L', 24, 13], ['C', 24, 5, 19, 0, 13, 0], ['C', 6.4, 0, 1, 6.3, 1, 14], ['C', 1, 21.7, 6.4, 28, 13, 28], ['C', 17, 28, 20.5, 26.5, 23, 23]]]],
  f: [18, [[['M', 18, -21], ['C', 14, -25.5, 7, -24, 7, -15], ['L', 7, 28]], line(0, 0, 16, 0)]],
  g: [26, [BOWL, [['M', 25, 0], ['L', 25, 40], ['C', 25, 48, 19, 52, 13, 52], ['C', 8, 52, 4, 50, 2, 46]]]],
  h: [22, [line(1, -24, 1, 28), ARCH]],
  i: [4, [line(2, 0, 2, 28), line(2, -12)]],
  j: [14, [[['M', 12, 0], ['L', 12, 42], ['C', 12, 49, 8, 52, 1, 50]], line(12, -12)]],
  k: [20, [line(1, -24, 1, 28), line(18, 0, 1, 16, 19, 28)]],
  l: [4, [line(2, -24, 2, 28)]],
  m: [34, [line(1, 0, 1, 28), [['M', 1, 9], ['C', 3, 3, 6, 0, 10, 0], ['C', 15, 0, 17, 4, 17, 9], ['L', 17, 28]], [['M', 17, 9], ['C', 19, 3, 22, 0, 26, 0], ['C', 31, 0, 33, 4, 33, 9], ['L', 33, 28]]]],
  n: [22, [line(1, 0, 1, 28), ARCH]],
  o: [26, [[['M', 13, 0], ['C', 6.4, 0, 1, 6.3, 1, 14], ['C', 1, 21.7, 6.4, 28, 13, 28], ['C', 19.6, 28, 25, 21.7, 25, 14], ['C', 25, 6.3, 19.6, 0, 13, 0]]]],
  p: [26, [line(1, 0, 1, 52), RIGHT_BOWL]],
  q: [26, [BOWL, line(25, 0, 25, 52)]],
  r: [16, [line(1, 0, 1, 28), [['M', 1, 11], ['C', 3, 4, 8, -1, 15, 1]]]],
  s: [20, [[['M', 18, 4], ['C', 15, 1, 12, 0, 9.5, 0], ['C', 4, 0, 1, 3, 1, 7], ['C', 1, 12, 5, 13, 10, 14], ['C', 15, 15, 19, 17, 19, 21], ['C', 19, 26, 14, 28, 9.5, 28], ['C', 6, 28, 3, 27, 0, 24]]]],
  t: [17, [[['M', 7, -14], ['L', 7, 20], ['C', 7, 26, 10, 29, 16, 27]], line(0, 0, 15, 0)]],
  u: [22, [[['M', 1, 0], ['L', 1, 18], ['C', 1, 24, 4, 28, 10, 28], ['C', 15, 28, 19, 25, 21, 18]], line(21, 0, 21, 28)]],
  w: [32, [line(0, 0, 8, 28, 16, 0), line(16, 0, 24, 28, 32, 0)]],
  x: [20, [line(0, 0, 19, 28), line(19, 0, 0, 28)]],
  y: [21, [line(0, 0, 10, 26), line(21, 0, 5, 52)]],
  z: [21, [line(1, 0, 19, 0, 1, 28, 20, 28)]],
};
// Marks above a letter, keyed by Unicode combining character: ü and the four tones.
const MARKS = {
  '\u0308': [line(6, -11), line(16, -11)],
  '\u0304': [line(3, -13, 23, -13)],
  '\u0301': [line(6, -7, 20, -19)],
  '\u030c': [line(3, -19, 13, -8, 23, -19)],
  '\u0300': [line(6, -19, 20, -7)],
};
const GAP = 10, MIDDLE = 14, BIGGEST = 1.1;

// Lays out e.g. "zh" on the 100 x 100 board. `rules` are the heights of the four writing lines.
export function writeLetters(text) {
  const placed = [];
  let width = 0;
  for (const c of text.normalize('NFD')) {
    if (MARKS[c]) { placed.push({x: placed.at(-1).x, strokes: MARKS[c]}); continue; }
    const [w, strokes] = LETTERS[c];
    if (placed.length) width += GAP;
    placed.push({x: width, strokes});
    width += w;
  }
  const scale = Math.min(BIGGEST, 86 / width);
  const toX = x => 50 + (x - width / 2) * scale, toY = y => 50 + (y - MIDDLE) * scale;
  return {
    strokes: placed.flatMap(({x: left, strokes}) => strokes.map(path =>
      points(path.map(([op, ...v]) => [op, ...v.map((n, i) => i % 2 ? toY(n) : toX(left + n))])))),
    rules: [-24, 0, 28, 52].map(toY),
  };
}
