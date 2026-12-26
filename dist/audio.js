let muted = false, audio = null;
export const isMuted = () => muted;
export function setMuted(value) {
  muted = value;
  if (muted) globalThis.speechSynthesis?.cancel();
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
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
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

// Speaks the parts in order and replaces whatever was being said.
export function say(...parts) {
  if (muted || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  for (const {text, lang} of parts) {
    const u = new SpeechSynthesisUtterance(text), voice = voiceFor(lang);
    u.lang = lang;
    if (voice) u.voice = voice;
    u.rate = lang === 'zh-CN' ? .7 : .92;
    u.pitch = 1.1;
    speechSynthesis.speak(u);
  }
}
// Voices load late in some browsers; asking early has them ready for the first word.
globalThis.speechSynthesis?.getVoices();
