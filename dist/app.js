import {WORDS} from './words.js';
import {points} from './strokes.js';
import {createBoard} from './board.js';
import {say, play, unlock, zh, en, REST, setMuted, isMuted, setVoice, getVoice, VOICES} from './audio.js';
import {LINES, HINTS, MEMORY_HINTS, BAO_LINES} from './lines.js';
import {playQuiz} from './quiz.js';
import {setUpPinyin} from './pinyin.js';

const $ = id => document.getElementById(id);
const KEY = 'hanzi-adventure-v1';
const STAR_KINDS = ['trace', 'memory', 'find'];
const WORDS_PER_QUIZ = 3;
const TOLERANCE = {trace: 13, memory: 17};
const tracks = WORDS.map(w => w.strokes.map(points));
const chars = WORDS.map(w => w.char);
const pick = list => list[Math.floor(Math.random() * list.length)];

const PRAISE = ['Great!', 'Yes!', 'Nice line!', 'Super!', 'You got it!'];

// One set of characters per kind of star. Saves from before there were kinds only have `done`.
const stars = Object.fromEntries(STAR_KINDS.map(k => [k, new Set()]));
const lettersWritten = new Set();
let index = 0;
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  const earned = saved.stars || {trace: saved.done};
  for (const k of STAR_KINDS) for (const c of earned[k] || []) if (chars.includes(c)) stars[k].add(c);
  for (const l of saved.letters || []) lettersWritten.add(l);
  index = Math.min(WORDS.length - 1, Math.max(0, Number(saved.index) || 0));
  setMuted(!!saved.muted);
  setVoice(saved.voice);
} catch {}
function save() {
  const lists = Object.fromEntries(STAR_KINDS.map(k => [k, [...stars[k]]]));
  try { localStorage.setItem(KEY, JSON.stringify({stars: lists, letters: [...lettersWritten], index, muted: isMuted(), voice: getVoice()})); } catch {}
}

let mode = 'trace', current = 0, complete = false, quizDue = false;
let garden = null, celebrationTimer;
const word = () => WORDS[index];

// ---- Writing board ----
const board = createBoard($('board'), {
  onStroke(done, total) {
    play('stroke', current);
    current = done;
    if (done === total) return finish();
    feedback(pick(PRAISE));
    garden?.bounce();
    updateStroke();
  },
  onMiss(reason, needsHelp) {
    play('oops');
    if (needsHelp) return showStroke(LINES.watchThenTry);
    const hint = (mode === 'memory' && MEMORY_HINTS[reason]) || HINTS[reason];
    feedback(hint);
    say(en(hint));
  },
});
function showStroke(text) {
  board.showStroke();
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
  index = i; mode = m; current = 0; complete = false;
  board.load({strokes: tracks[index], guided: mode === 'trace', tolerance: TOLERANCE[mode]});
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
  if (mode === 'trace') say(zh(w.char), REST, en(w.name), REST, en(w.tip));
  else say(en(LINES.canYouWrite), zh(w.char), en(LINES.byYourself));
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
  const news = all ? LINES.gardenFull
    : isNew ? w.gift
    : mode === 'memory' ? LINES.remembered : '';
  bao('Wonderful, San San!', news);
  feedback('You did it!');
  say(zh(w.char), REST, en(w.name), REST, en(news));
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
$('demo').onclick = () => showStroke(LINES.watch);
$('pinyinButton').onclick = setUpPinyin($('pinyinPage'), {
  hasWritten: letters => lettersWritten.has(letters),
  onWritten: letters => { lettersWritten.add(letters); save(); },
});
$('pinyin').onclick = () => say(zh(word().char));
$('speak').onclick = () => say(zh(word().char), REST, en(word().name), REST, zh(word().char));

function showMuted() {
  $('mute').textContent = isMuted() ? '🔇' : '🔊';
  $('mute').setAttribute('aria-label', isMuted() ? 'Turn sound on' : 'Turn sound off');
}
$('mute').onclick = () => { setMuted(!isMuted()); showMuted(); save(); play('pop'); };

function showVoices() {
  $('voiceButton').textContent = VOICES.find(v => v.id === getVoice()).picture;
  $('voiceChoices').replaceChildren(...VOICES.map(v => {
    const b = document.createElement('button');
    b.className = 'voice-choice';
    b.setAttribute('aria-pressed', v.id === getVoice());
    for (const [cls, text] of [['voice-picture', v.picture], ['', v.name]]) {
      const s = document.createElement('span');
      s.className = cls;
      s.textContent = text;
      b.append(s);
    }
    b.onclick = () => {
      setVoice(v.id);
      if (isMuted()) { setMuted(false); showMuted(); }
      showVoices();
      save();
      say(en(LINES.greeting), zh(word().char));
    };
    return b;
  }));
}
$('voiceButton').onclick = () => $('voices').showModal();
$('voicesDone').onclick = () => $('voices').close();
$('voices').addEventListener('close', () => say());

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
    lettersWritten.clear();
    quizDue = false;
    garden?.show([]);
    load(0);
  }, 2000);
};
reset.addEventListener('pointerdown', hold);
reset.addEventListener('keydown', e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) hold(); });
for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) reset.addEventListener(type, release);

// Browsers only allow sound after a tap, so the game opens on one big Play button.
$('play').onclick = () => { unlock(); $('start').close(); };
$('start').addEventListener('close', () => { play('win'); introduce(); });

showMuted();
showVoices();
load(index);
$('start').showModal();

import('./scene.js').then(m => {
  garden = m.makeGarden($('scene'), tapped => {
    play('pop');
    const w = WORDS.find(x => x.char === tapped);
    if (w) { bao(`${w.char}  ${w.pinyin}`, w.name); say(zh(w.char), REST, en(w.name)); }
    else { const text = pick(BAO_LINES); garden.bounce(); bao('Bao', text); say(en(text)); }
  });
  garden.show([...stars.trace]);
}).catch(e => console.warn('3D scene unavailable', e));
