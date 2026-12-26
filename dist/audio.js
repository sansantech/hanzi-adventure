// 'device' uses the voices built into the computer or tablet; the others are recordings in voices/<id>/.
export const VOICES = [
  {id: 'panda', name: 'Panda', picture: '🐼'},
  {id: 'teacher', name: 'Teacher', picture: '👩‍🏫'},
  {id: 'storyteller', name: 'Storyteller', picture: '📖'},
  {id: 'device', name: 'Computer', picture: '💻'},
];
let muted = false, audio = null, voice = VOICES[0].id;
export const isMuted = () => muted;
export function setMuted(value) {
  muted = value;
  if (muted) hush();
}
export const getVoice = () => voice;
export function setVoice(id) {
  if (VOICES.some(v => v.id === id)) voice = id;
}
// Browsers only allow sound once this has run inside a tap.
export function unlock() {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
}

function note(freq, at = 0, seconds = .18, type = 'sine', volume = .16) {
  const t = audio.currentTime + at, osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + .012);
  gain.gain.exponentialRampToValueAtTime(.001, t + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + seconds + .02);
}
const SCALE = [523, 587, 659, 784, 880, 1047];
const SOUNDS = {
  stroke: step => note(SCALE[step % SCALE.length], 0, .3, 'triangle'),
  oops: () => { note(294, 0, .16); note(247, .12, .22); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * .09, .4, 'triangle')),
  pop: () => note(700, 0, .1),
};
export function play(name, arg = 0) {
  if (muted) return;
  try {
    unlock();
    SOUNDS[name](arg);
  } catch (e) { console.warn('Sound unavailable', e); }
}

// The first zh-CN voice on macOS is a novelty one, so ask for the natural voices by name.
const PREFERRED = {zh: /Tingting|Ting-Ting|Xiaoxiao|Google/i, en: /Samantha|Ava|Aria|Google US/i};
function voiceFor(lang) {
  const all = speechSynthesis.getVoices().filter(v => v.lang.replace('_', '-').startsWith(lang));
  return all.find(v => PREFERRED[lang.slice(0, 2)].test(v.name)) || all[0];
}
export const zh = text => ({text, lang: 'zh-CN'});
export const en = text => ({text, lang: 'en-US'});
// Put between parts to leave time to hear a word and say it back.
export const REST = {rest: 800};
const wait = ms => new Promise(done => setTimeout(done, ms));

// File name of a recorded phrase: "en-try-another" or "zh-5c71".
export function clipName({text, lang}) {
  return lang === 'zh-CN'
    ? 'zh-' + [...text].filter(c => /\p{L}/u.test(c)).map(c => c.codePointAt(0).toString(16)).join('-')
    : 'en-' + text.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
const clips = new Map();
function loadClip(part) {
  const url = `voices/${voice}/${clipName(part)}.mp3`;
  if (!clips.has(url)) {
    clips.set(url, fetch(url)
      .then(r => { if (!r.ok) throw new Error(`${r.status}`); return r.arrayBuffer(); })
      .then(data => audio.decodeAudioData(data))
      .catch(e => { console.warn(`No recording, using the device voice: ${url}`, e); clips.delete(url); return null; }));
  }
  return clips.get(url);
}

let turn = 0, source = null;
function hush() {
  turn++;
  source?.stop();
  source = null;
  globalThis.speechSynthesis?.cancel();
}
const playClip = buffer => new Promise(done => {
  source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.onended = done;
  source.start();
});
const speakOnDevice = ({text, lang}) => new Promise(done => {
  if (!('speechSynthesis' in window)) return done();
  const u = new SpeechSynthesisUtterance(text), v = voiceFor(lang);
  u.lang = lang;
  if (v) u.voice = v;
  u.rate = lang === 'zh-CN' ? .7 : .92;
  u.pitch = 1.1;
  u.onend = u.onerror = done;
  speechSynthesis.speak(u);
});

// Speaks the parts in order and replaces whatever was being said.
export async function say(...parts) {
  hush();
  if (muted) return;
  const mine = turn;
  parts = parts.filter(p => p.text || p.rest);
  if (voice !== 'device') { unlock(); parts.filter(p => p.text).forEach(loadClip); }
  for (const part of parts) {
    if (part.rest) { await wait(part.rest); if (mine !== turn) return; continue; }
    const clip = voice === 'device' ? null : await loadClip(part);
    if (mine !== turn) return;
    await (clip ? playClip(clip) : speakOnDevice(part));
    if (mine !== turn) return;
  }
}
// Voices load late in some browsers; asking early has them ready for the first word.
globalThis.speechSynthesis?.getVoices();
