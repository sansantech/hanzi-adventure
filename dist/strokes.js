// Stroke geometry on a 100 x 100 board.
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const length = pts => pts.slice(1).reduce((n, p, i) => n + dist(pts[i], p), 0);

export function points(path) {
  const out = [];
  let last = null;
  for (const [op, ...v] of path) {
    if (op === 'M') { last = {x: v[0], y: v[1]}; out.push(last); continue; }
    const a = last, end = op === 'L' ? {x: v[0], y: v[1]} : {x: v[4], y: v[5]};
    const steps = op === 'L' ? Math.max(2, Math.ceil(dist(a, end) / 2.5)) : 20;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      out.push(op === 'L'
        ? {x: a.x + (end.x - a.x) * t, y: a.y + (end.y - a.y) * t}
        : {x: u*u*u*a.x + 3*u*u*t*v[0] + 3*u*t*t*v[2] + t*t*t*end.x,
           y: u*u*u*a.y + 3*u*u*t*v[1] + 3*u*t*t*v[3] + t*t*t*end.y});
    }
    last = end;
  }
  return out;
}

// Returns 'ok', or the one thing to tell the child: 'tap' | 'backwards' | 'start' | 'short' | 'wobbly' | 'dot'.
export function judge(attempt, target, tolerance) {
  const total = length(attempt), expected = length(target);
  if (target.length === 1) return dist(attempt[0], target[0]) > tolerance ? 'start' : total > tolerance ? 'dot' : 'ok';
  if (total < 4) return 'tap';
  const start = attempt[0], end = attempt.at(-1), from = target[0], to = target.at(-1);
  if (dist(start, from) > tolerance) {
    return dist(start, to) <= tolerance && dist(end, from) <= tolerance ? 'backwards' : 'start';
  }
  if (total < expected * .55) return 'short';
  if (dist(end, to) > tolerance) return total < expected * .9 ? 'short' : 'wobbly';
  if (total > expected * 2.2) return 'wobbly';
  const sample = [];
  for (let i = 0; i < attempt.length - 1; i++) {
    const a = attempt[i], b = attempt[i + 1], steps = Math.max(1, Math.ceil(dist(a, b) / 3));
    for (let j = 0; j < steps; j++) sample.push({x: a.x + (b.x - a.x) * j / steps, y: a.y + (b.y - a.y) * j / steps});
  }
  sample.push(end);
  const covered = target.filter(p => sample.some(q => dist(p, q) < tolerance * .85)).length / target.length;
  const near = sample.filter(p => target.some(q => dist(p, q) < tolerance)).length / sample.length;
  return covered >= .76 && near >= .83 ? 'ok' : 'wobbly';
}
