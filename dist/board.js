import {judge, dist} from './strokes.js';

const MISSES_BEFORE_HELP = 2;
const upTo = (pts, t) => pts.slice(0, Math.max(1, Math.ceil(Math.min(1, t) * pts.length)));

// A square canvas for writing strokes in order. Strokes are point lists on a 100 x 100 board.
// Callbacks: onStroke(done, total) after each good stroke, onMiss(reason, needsHelp) after a poor one.
export function createBoard(canvas, {onStroke, onMiss}) {
  const ctx = canvas.getContext('2d'), reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dim = 0;
  let strokes = [], guided = true, tolerance = 13, rules = null;
  let accepted = [], misses = 0;
  let drawing = null;  // {id, pts} while a finger or pen is down
  let demo = null;     // {start} while a stroke is being shown

  function line(pts, color, width) {
    const s = dim / 100;
    ctx.beginPath();
    ctx.lineWidth = width * s;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.moveTo(pts[0].x * s, pts[0].y * s);
    for (const p of pts) ctx.lineTo(p.x * s, p.y * s);
    ctx.stroke();
  }
  function dot(p, r, color) {
    const s = dim / 100;
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(p.x * s, p.y * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  function paper() {
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(0, 0, dim, dim);
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = '#dce5d6';
    ctx.beginPath();
    if (rules) for (const y of rules) { ctx.moveTo(0, y * dim / 100); ctx.lineTo(dim, y * dim / 100); }
    else {
      ctx.setLineDash([5, 5]);
      ctx.moveTo(dim / 2, 0); ctx.lineTo(dim / 2, dim);
      ctx.moveTo(0, dim / 2); ctx.lineTo(dim, dim / 2);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function render(now) {
    paper();
    const current = accepted.length, target = strokes[current];
    if (guided) for (let i = strokes.length - 1; i >= current; i--) line(strokes[i], i === current ? '#a9d3a5' : '#e6ebe2', i === current ? 8 : 6);
    accepted.forEach(p => line(p, '#386b53', 5));
    if (demo) {
      const t = (now - demo.start) / 1300;
      if (t > 1.3) demo = null;
      else {
        const part = upTo(target, t);
        line(part, '#397f60', 5);
        dot(part.at(-1), 4, '#f5ba42');
      }
    } else if (target && !drawing && guided) {
      const pulse = reducedMotion ? 0 : Math.sin(now / 220) * .7;
      dot(target[0], 5.6 + pulse, '#fff');
      dot(target[0], 4.2 + pulse, '#36a35c');
      // A travelling dot shows which way to go without any reading.
      const t = (now % 2400) / 1500;
      if (!reducedMotion && t < 1 && target.length > 1) dot(upTo(target, t).at(-1), 2.6, '#f5ba42');
    }
    if (drawing) line(drawing.pts, '#386b53', 5);
  }
  new ResizeObserver(() => {
    dim = canvas.getBoundingClientRect().width;
    if (!dim) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(dim * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render(performance.now());
  }).observe(canvas);
  requestAnimationFrame(function frame(now) { if (dim) render(now); requestAnimationFrame(frame); });

  const complete = () => accepted.length === strokes.length;
  const position = e => {
    const r = canvas.getBoundingClientRect();
    return {x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100};
  };
  canvas.addEventListener('pointerdown', e => {
    if (complete()) return;
    // One pointer draws at a time so a resting palm cannot join in; a pen takes over from a palm.
    if (drawing && e.pointerType !== 'pen') return;
    e.preventDefault();
    demo = null;
    canvas.setPointerCapture(e.pointerId);
    drawing = {id: e.pointerId, pts: [position(e)]};
  });
  canvas.addEventListener('pointermove', e => {
    if (drawing?.id !== e.pointerId) return;
    const p = position(e);
    if (dist(p, drawing.pts.at(-1)) > .4) drawing.pts.push(p);
  });
  canvas.addEventListener('pointerup', e => {
    if (drawing?.id !== e.pointerId) return;
    const attempt = [...drawing.pts, position(e)];
    drawing = null;
    const result = judge(attempt, strokes[accepted.length], tolerance);
    if (result === 'ok') {
      accepted.push(attempt);
      misses = 0;
      onStroke(accepted.length, strokes.length);
      return;
    }
    if (result !== 'tap') misses++;
    const needsHelp = misses >= MISSES_BEFORE_HELP;
    if (needsHelp) misses = 0;
    onMiss(result, needsHelp);
  });
  canvas.addEventListener('pointercancel', e => { if (drawing?.id === e.pointerId) drawing = null; });

  return {
    load(next) {
      ({strokes, guided = true, tolerance = 13, rules = null} = next);
      accepted = [];
      misses = 0;
      drawing = demo = null;
    },
    showStroke() { if (!complete()) demo = {start: performance.now()}; },
  };
}
