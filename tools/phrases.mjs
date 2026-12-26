// Prints every phrase the game can speak, as JSON: [{name, lang, text}].
import {WORDS} from '../dist/words.js';
import {GROUPS} from '../dist/pinyin.js';
import {LINES, HINTS, MEMORY_HINTS, BAO_LINES} from '../dist/lines.js';
import {zh, en, clipName} from '../dist/audio.js';

const parts = [
  ...WORDS.flatMap(w => [zh(w.char), en(w.name), en(w.tip), en(w.gift)]),
  ...GROUPS.flatMap(g => g.sounds).flatMap(([, sound, word, , meaning]) => [zh(sound), zh(word), en(meaning)]),
  ...[LINES, HINTS, MEMORY_HINTS, BAO_LINES].flatMap(Object.values).map(en),
].filter(p => p.text);
const byName = new Map(parts.map(p => [clipName(p), {name: clipName(p), ...p}]));
console.log(JSON.stringify([...byName.values()]));
