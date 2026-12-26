import {say, play, zh, en, REST} from './audio.js';
import {LINES, HINTS} from './lines.js';
import {writeLetters} from './letters.js';
import {createBoard} from './board.js';

// [letters, character that makes the chant sound, example word, its pinyin, meaning, picture]
// Speech engines read a bare "b" as English, so each sound is spoken through a character.
// eng and ong have no character of their own and are heard only inside the example word.
export const GROUPS = [
  {name: 'Starting sounds', color: 'start', sounds: [
    ['b', '玻', '爸爸', 'bàba', 'dad', '👨'], ['p', '坡', '苹果', 'píngguǒ', 'apple', '🍎'],
    ['m', '摸', '猫', 'māo', 'cat', '🐱'], ['f', '佛', '飞机', 'fēijī', 'airplane', '✈️'],
    ['d', '德', '蛋', 'dàn', 'egg', '🥚'], ['t', '特', '兔子', 'tùzi', 'rabbit', '🐰'],
    ['n', '讷', '牛', 'niú', 'cow', '🐮'], ['l', '勒', '老虎', 'lǎohǔ', 'tiger', '🐯'],
    ['g', '哥', '狗', 'gǒu', 'dog', '🐶'], ['k', '科', '恐龙', 'kǒnglóng', 'dinosaur', '🦖'],
    ['h', '喝', '花', 'huā', 'flower', '🌸'], ['j', '基', '鸡', 'jī', 'chicken', '🐔'],
    ['q', '欺', '球', 'qiú', 'ball', '⚽'], ['x', '希', '熊猫', 'xióngmāo', 'panda', '🐼'],
    ['zh', '知', '猪', 'zhū', 'pig', '🐷'], ['ch', '吃', '车', 'chē', 'car', '🚗'],
    ['sh', '诗', '山', 'shān', 'mountain', '⛰️'], ['r', '日', '日', 'rì', 'sun', '☀️'],
    ['z', '资', '走', 'zǒu', 'walk', '🚶'], ['c', '疵', '草', 'cǎo', 'grass', '🌿'],
    ['s', '思', '三', 'sān', 'three', '3️⃣'], ['y', '衣', '羊', 'yáng', 'sheep', '🐑'],
    ['w', '屋', '袜子', 'wàzi', 'socks', '🧦'],
  ]},
  {name: 'Vowels', color: 'vowel', sounds: [
    ['a', '啊', '马', 'mǎ', 'horse', '🐴'], ['o', '喔', '菠萝', 'bōluó', 'pineapple', '🍍'],
    ['e', '鹅', '蛇', 'shé', 'snake', '🐍'], ['i', '衣', '鼻子', 'bízi', 'nose', '👃'],
    ['u', '屋', '书', 'shū', 'book', '📖'], ['ü', '迂', '鱼', 'yú', 'fish', '🐟'],
  ]},
  {name: 'Vowel teams', color: 'team', sounds: [
    ['ai', '哀', '爱', 'ài', 'love', '❤️'], ['ei', '诶', '杯子', 'bēizi', 'cup', '🥤'],
    ['ui', '威', '水', 'shuǐ', 'water', '💧'], ['ao', '凹', '帽子', 'màozi', 'hat', '🧢'],
    ['ou', '欧', '手', 'shǒu', 'hand', '✋'], ['iu', '优', '六', 'liù', 'six', '6️⃣'],
    ['ie', '椰', '鞋', 'xié', 'shoe', '👟'], ['üe', '约', '月', 'yuè', 'moon', '🌙'],
    ['er', '儿', '耳朵', 'ěrduo', 'ear', '👂'], ['an', '安', '饭', 'fàn', 'rice', '🍚'],
    ['en', '恩', '门', 'mén', 'door', '🚪'], ['in', '音', '音乐', 'yīnyuè', 'music', '🎵'],
    ['un', '温', '春天', 'chūntiān', 'spring', '🌷'], ['ün', '晕', '云', 'yún', 'cloud', '☁️'],
    ['ang', '昂', '糖', 'táng', 'candy', '🍬'], ['eng', '', '灯', 'dēng', 'light', '💡'],
    ['ing', '英', '星星', 'xīngxing', 'star', '⭐'], ['ong', '', '龙', 'lóng', 'dragon', '🐉'],
  ]},
  {name: '4 tones: your voice moves!', color: 'tone', sounds: [
    ['ā', '', '妈', 'mā', 'mum: stay high', '👩'], ['á', '', '麻', 'má', 'hemp plant: go up', '🌿'],
    ['ǎ', '', '马', 'mǎ', 'horse: dip down, then up', '🐴'], ['à', '', '骂', 'mà', 'scold: drop down', '😠'],
  ]},
];

const el = (tag, className, text = '') => Object.assign(document.createElement(tag), {className, textContent: text});
const plain = text => [...text].map(c => c.normalize('NFD')[0]).join('');

// The example's pinyin with the tapped letters picked out.
function marked(letters, pinyin) {
  const at = plain(pinyin).indexOf(plain(letters)), end = at + letters.length;
  const mark = el('mark', '', pinyin.slice(at, end));
  return [pinyin.slice(0, at), mark, pinyin.slice(end)];
}

const LETTER_TOLERANCE = 10;

export function setUpPinyin(dialog, {hasWritten, onWritten}) {
  const $ = name => dialog.querySelector(`[data-abc=${name}]`);
  const tiles = [];  // {sound, tile, color} in chart order
  let shown, shownTile;

  function speak() {
    const [, sound, word, , meaning] = shown;
    say(...(sound ? [zh(sound), REST] : []), zh(word), REST, en(meaning));
  }
  function show(sound, tile, color) {
    shownTile?.removeAttribute('aria-current');
    shown = sound;
    shownTile = tile;
    tile.setAttribute('aria-current', 'true');
    const [letters, , word, pinyin, meaning, picture] = sound;
    $('card').className = `abc-card ${color}`;
    $('letters').textContent = letters;
    $('picture').textContent = picture;
    $('pinyin').replaceChildren(...marked(letters, pinyin));
    $('word').textContent = word;
    $('meaning').textContent = meaning;
  }

  $('chart').replaceChildren(...GROUPS.map(({name, color, sounds}) => {
    const section = el('section', `abc-group ${color}`), grid = el('div', 'abc-tiles');
    grid.append(...sounds.map(sound => {
      const tile = el('button', 'abc-tile' + (hasWritten(sound[0]) ? ' written' : ''));
      tiles.push({sound, tile, color});
      tile.append(el('span', 'abc-letters', sound[0]), el('span', 'abc-picture', sound[5]));
      tile.setAttribute('aria-label', `${sound[0]}, as in ${sound[3]}, ${sound[4]}`);
      tile.onclick = () => { play('pop'); show(sound, tile, color); speak(); };
      return tile;
    }));
    section.append(el('h3', '', name), grid);
    return section;
  }));
  show(tiles[0].sound, tiles[0].tile, tiles[0].color);

  const feedback = text => { $('feedback').textContent = text; };
  const board = createBoard($('board'), {
    onStroke(done, total) {
      play('stroke', done - 1);
      if (done < total) return;
      play('win');
      onWritten(shown[0]);
      shownTile.classList.add('written');
      feedback('You did it!');
      $('next').disabled = false;
      $('demo').disabled = true;
      speak();
    },
    onMiss(reason, needsHelp) {
      play('oops');
      if (needsHelp) return showStroke(LINES.watchThenTry);
      feedback(HINTS[reason]);
      say(en(HINTS[reason]));
    },
  });
  function showStroke(text) {
    board.showStroke();
    feedback(text);
    say(en(text));
  }
  function setWriting(on) {
    $('writing').hidden = $('back').hidden = !on;
    $('chart').hidden = $('write').hidden = on;
  }
  function startWriting() {
    setWriting(true);
    board.load({...writeLetters(shown[0]), tolerance: LETTER_TOLERANCE});
    feedback(HINTS.start);
    $('next').disabled = true;
    $('demo').disabled = false;
  }
  $('write').onclick = () => { startWriting(); say(en(LINES.nowWrite)); };
  $('again').onclick = startWriting;
  $('demo').onclick = () => showStroke(LINES.watch);
  $('next').onclick = () => {
    const {sound, tile, color} = tiles[(tiles.findIndex(t => t.tile === shownTile) + 1) % tiles.length];
    show(sound, tile, color);
    startWriting();
    speak();
  };
  $('back').onclick = () => { say(); setWriting(false); shownTile.scrollIntoView({block: 'center'}); };

  $('card').onclick = speak;
  $('close').onclick = () => dialog.close();
  dialog.addEventListener('close', () => say());
  return () => { setWriting(false); dialog.showModal(); speak(); };
}
