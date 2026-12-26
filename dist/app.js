import {WORDS} from './words.js';
import {points, judge, dist} from './strokes.js';
import {say, play, zh, en, setMuted, isMuted} from './audio.js';
import {playQuiz} from './quiz.js';
import {setUpPinyin} from './pinyin.js';

const $ = id => document.getElementById(id);
const KEY = 'hanzi-adventure-v1';
const STAR_KINDS = ['trace', 'memory', 'find'];
const WORDS_PER_QUIZ = 3;
const MISSES_BEFORE_HELP = 2;
const TOLERANCE = {trace: 13, memory: 17};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tracks = WORDS.map(w => w.strokes.map(points));
const chars = WORDS.map(w => w.char);
const pick = list => list[Math.floor(Math.random() * list.length)];

const HINTS = {
  tap: 'Press and slide your finger!',
  start: 'Start at the green dot!',
  backwards: 'Other way! Start at the green dot.',
  short: 'Good start! Go all the way to the end.',
  wobbly: 'So close! Stay on the line.',
};
const MEMORY_HINTS = {
  start: 'Hmm, this line starts somewhere else.',
  backwards: 'Right line! Now go the other way.',
  wobbly: 'So close! Try that line again.',
};
const PRAISE = ['Great!', 'Yes!', 'Nice line!', 'Super!', 'You got it!'];

// One set of characters per kind of star. Saves from before there were kinds only have `done`.
const stars = Object.fromEntries(STAR_KINDS.map(k => [k, new Set()]));
let index = 0;
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  const earned = saved.stars || {trace: saved.done};
  for (const k of STAR_KINDS) for (const c of earned[k] || []) if (chars.includes(c)) stars[k].add(c);
  index = Math.min(WORDS.length - 1, Math.max(0, Number(saved.index) || 0));
  setMuted(!!saved.muted);
} catch {}
function save() {
  const lists = Object.fromEntries(STAR_KINDS.map(k => [k, [...stars[k]]]));
  try { localStorage.setItem(KEY, JSON.stringify({stars: lists, index, muted: isMuted()})); } catch {}
}

let mode = 'trace', current = 0, accepted = [], misses = 0, complete = false, quizDue = false;
let drawing = null;  // {id, pts} while a finger or pen is down
let demo = null;     // {start} while Bao shows a stroke
let garden = null, celebrationTimer;
const word = () => WORDS[index];

// ---- Writing board ----
const board = $('board'), ctx = board.getContext('2d');
let dim = 430;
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
const upTo = (pts, t) => pts.slice(0, Math.max(1, Math.ceil(Math.min(1, t) * pts.length)));

function render(now) {
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, dim, dim);
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = '#dce5d6';
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(dim / 2, 0); ctx.lineTo(dim / 2, dim);
  ctx.moveTo(0, dim / 2); ctx.lineTo(dim, dim / 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const strokes = tracks[index], target = strokes[current];
  if (mode === 'trace') for (let i = strokes.length - 1; i >= current; i--) line(strokes[i], i === current ? '#a9d3a5' : '#e6ebe2', i === current ? 8 : 6);
  accepted.forEach(p => line(p, '#386b53', 5));
  if (demo) {
    const t = (now - demo.start) / 1300;
    if (t > 1.3) demo = null;
    else {
      const part = upTo(target, t);
      line(part, '#397f60', 5);
      dot(part.at(-1), 4, '#f5ba42');
    }
  } else if (target && !drawing && mode === 'trace') {
    const pulse = reducedMotion ? 0 : Math.sin(now / 220) * .7;
    dot(target[0], 5.6 + pulse, '#fff');
    dot(target[0], 4.2 + pulse, '#36a35c');
    // A travelling dot shows which way to go without any reading.
    const t = (now % 2400) / 1500;
    if (!reducedMotion && t < 1) dot(upTo(target, t).at(-1), 2.6, '#f5ba42');
  }
  if (drawing) line(drawing.pts, '#386b53', 5);
}
new ResizeObserver(() => {
  dim = board.getBoundingClientRect().width;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  board.width = board.height = Math.round(dim * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  render(performance.now());
}).observe(board);
requestAnimationFrame(function frame(now) { render(now); requestAnimationFrame(frame); });

const position = e => {
  const r = board.getBoundingClientRect();
  return {x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100};
};
board.addEventListener('pointerdown', e => {
  if (complete) return;
  // One pointer draws at a time so a resting palm cannot join in; a pen takes over from a palm.
  if (drawing && e.pointerType !== 'pen') return;
  e.preventDefault();
  demo = null;
  board.setPointerCapture(e.pointerId);
  drawing = {id: e.pointerId, pts: [position(e)]};
});
board.addEventListener('pointermove', e => {
  if (drawing?.id !== e.pointerId) return;
  const p = position(e);
  if (dist(p, drawing.pts.at(-1)) > .4) drawing.pts.push(p);
});
board.addEventListener('pointerup', e => {
  if (drawing?.id !== e.pointerId) return;
  const attempt = [...drawing.pts, position(e)];
  drawing = null;
  const result = judge(attempt, tracks[index][current], TOLERANCE[mode]);
  result === 'ok' ? strokeDone(attempt) : strokeMissed(result);
});
board.addEventListener('pointercancel', e => { if (drawing?.id === e.pointerId) drawing = null; });

function strokeDone(attempt) {
  accepted.push(attempt);
  misses = 0;
  play('stroke', current);
  current++;
  if (current === tracks[index].length) return finish();
  feedback(pick(PRAISE));
  garden?.bounce();
  updateStroke();
}
function strokeMissed(reason) {
  play('oops');
  if (reason !== 'tap') misses++;
  if (misses >= MISSES_BEFORE_HELP) { misses = 0; showStroke('Watch Bao, then you try!'); return; }
  const hint = (mode === 'memory' && MEMORY_HINTS[reason]) || HINTS[reason];
  feedback(hint);
  say(en(hint));
}
function showStroke(text) {
  if (complete) return;
  demo = {start: performance.now()};
  feedback(text);
  say(en(text));
}

// ---- Screen ----
const feedback = text => { $('feedback').textContent = text; };
function bao(title, words) { $('baoTitle').textContent = title; $('baoWords').textContent = words; }
function updateStroke() {
  $('strokeMeter').replaceChildren(...tracks[index].map((_, i) => {
    const s = document.createElement('span');
    s.className = 'step ' + (i < current ? 'done' : i === current ? 'active' : '');
    return s;
  }));
  $('strokeCounter').textContent = complete ? 'Finished!' : `Line ${current + 1} of ${tracks[index].length}`;
  $('next').disabled = !complete;
  $('demo').disabled = complete;
}
function updateProgress() {
  const learned = stars.trace.size;
  $('starCount').textContent = STAR_KINDS.reduce((n, k) => n + stars[k].size, 0);
  $('progressText').textContent = `${learned} / ${WORDS.length}`;
  $('progressFill').style.width = learned / WORDS.length * 100 + '%';
  $('quizButton').hidden = learned < WORDS_PER_QUIZ;
  $('wordTrail').replaceChildren(...WORDS.map((w, i) => {
    const b = document.createElement('button'), count = STAR_KINDS.filter(k => stars[k].has(w.char)).length;
    b.className = 'word-tile' + (i === index ? ' active' : '') + (count ? ' finished' : '');
    for (const [cls, text] of [['hanzi', w.char], ['tile-picture', w.picture], ['tile-stars', '★'.repeat(count) + '☆'.repeat(3 - count)]]) {
      const s = document.createElement('span');
      s.className = cls;
      s.textContent = text;
      b.append(s);
    }
    b.setAttribute('aria-label', `${w.name}, ${count} of 3 stars`);
    if (i === index) b.setAttribute('aria-current', 'true');
    b.onclick = () => { load(i); introduce(); };
    return b;
  }));
}
function load(i, m = 'trace') {
  index = i; mode = m; current = 0; accepted = []; misses = 0; complete = false; drawing = null; demo = null;
  clearTimeout(celebrationTimer);
  $('celebration').hidden = true;
  const w = word();
  $('chapter').textContent = `${w.theme.toUpperCase()} · ${index + 1} OF ${WORDS.length}`;
  $('symbol').textContent = w.char;
  $('symbol').classList.toggle('secret', mode === 'memory');
  $('picture').textContent = w.picture;
  $('pinyin').textContent = w.pinyin;
  $('pinyin').setAttribute('aria-label', `Hear ${w.pinyin}`);
  $('meaning').textContent = w.meaning;
  $('memory').textContent = mode === 'trace' ? '⭐ Write it by myself' : '✎ Show the lines';
  bao(mode === 'trace' ? `This is “${w.name}”` : 'Can you remember?', w.tip);
  feedback(mode === 'trace' ? 'Start at the green dot!' : 'No lines this time. You can do it!');
  updateStroke();
  updateProgress();
  save();
  const trail = $('wordTrail'), tile = trail.children[index];
  trail.scrollTo({left: tile.offsetLeft - trail.offsetLeft - trail.clientWidth / 2 + tile.offsetWidth / 2, behavior: 'smooth'});
}
function introduce() {
  const w = word();
  if (mode === 'trace') say(zh(w.char), en(`${w.name}. ${w.tip}`));
  else say(en('Can you write'), zh(w.char), en('all by yourself?'));
}
function finish() {
  complete = true;
  const w = word(), isNew = !stars.trace.has(w.char);
  stars.trace.add(w.char);
  if (mode === 'memory') stars.memory.add(w.char);
  if (isNew && stars.trace.size % WORDS_PER_QUIZ === 0) quizDue = true;
  save();
  updateProgress();
  updateStroke();
  play('win');
  garden?.show([...stars.trace]);
  garden?.bounce();
  const all = isNew && stars.trace.size === WORDS.length;
  const news = all ? 'The whole garden is full! You wrote every word!'
    : isNew ? w.gift
    : mode === 'memory' ? 'You remembered it all by yourself!' : '';
  bao('Wonderful, San San!', news);
  feedback('You did it!');
  say(zh(w.char), en(`${w.name}! ${news}`));
  celebrate(w);
}
function celebrate(w) {
  $('celebrationPicture').textContent = w.picture;
  $('celebrationChar').textContent = w.char;
  $('confetti').replaceChildren(...Array.from({length: 22}, (_, i) => {
    const s = document.createElement('i');
    s.textContent = pick(['⭐', '🌸', '🎉', w.picture]);
    s.style.left = `${i / 22 * 100}%`;
    s.style.animationDelay = `${Math.random() * .5}s`;
    return s;
  }));
  $('celebration').hidden = false;
  celebrationTimer = setTimeout(() => { $('celebration').hidden = true; }, 2600);
}

// ---- Buttons ----
async function quiz() {
  quizDue = false;
  await playQuiz({
    dialog: $('quiz'),
    known: WORDS.filter(w => stars.trace.has(w.char)),
    hasStar: w => stars.find.has(w.char),
    onStar: w => { stars.find.add(w.char); save(); updateProgress(); },
  });
}
$('next').onclick = async () => {
  if (quizDue) await quiz();
  const unwritten = WORDS.findIndex(w => !stars.trace.has(w.char));
  load(index + 1 < WORDS.length ? index + 1 : Math.max(0, unwritten));
  introduce();
};
$('quizButton').onclick = async () => { await quiz(); introduce(); };
$('clear').onclick = () => { play('pop'); load(index, mode); };
$('memory').onclick = () => { load(index, mode === 'trace' ? 'memory' : 'trace'); introduce(); };
$('demo').onclick = () => showStroke('Watch Bao!');
$('pinyinButton').onclick = setUpPinyin($('pinyinPage'));
$('pinyin').onclick = () => say(zh(word().char));
$('speak').onclick = () => say(zh(word().char), en(word().name), zh(word().char));

function showMuted() {
  $('mute').textContent = isMuted() ? '🔇' : '🔊';
  $('mute').setAttribute('aria-label', isMuted() ? 'Turn sound on' : 'Turn sound off');
}
$('mute').onclick = () => { setMuted(!isMuted()); showMuted(); save(); play('pop'); };

// Erasing needs a long press and then a confirmation, so a child cannot do it by accident.
let holdTimer;
const reset = $('resetProgress');
const release = () => { clearTimeout(holdTimer); reset.classList.remove('holding'); };
const hold = () => {
  release();
  reset.classList.add('holding');
  holdTimer = setTimeout(() => {
    release();
    if (!confirm('Grown-ups: erase all stars and start a new garden?')) return;
    for (const k of STAR_KINDS) stars[k].clear();
    quizDue = false;
    garden?.show([]);
    load(0);
  }, 2000);
};
reset.addEventListener('pointerdown', hold);
reset.addEventListener('keydown', e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) hold(); });
for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) reset.addEventListener(type, release);

// Browsers only allow sound after a tap, so the game opens on one big Play button.
$('play').onclick = () => $('start').close();
$('start').addEventListener('close', () => { play('win'); introduce(); });

showMuted();
load(index);
$('start').showModal();

const BAO_LINES = ['Hee hee! That tickles!', 'I love bamboo!', 'You are a great writer!', 'What shall we grow next?'];
import('./scene.js').then(m => {
  garden = m.makeGarden($('scene'), tapped => {
    play('pop');
    const w = WORDS.find(x => x.char === tapped);
    if (w) { bao(`${w.char}  ${w.pinyin}`, w.name); say(zh(w.char), en(w.name)); }
    else { const text = pick(BAO_LINES); garden.bounce(); bao('Bao', text); say(en(text)); }
  });
  garden.show([...stars.trace]);
}).catch(e => console.warn('3D scene unavailable', e));
