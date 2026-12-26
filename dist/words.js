import {DATA} from './characters.js';

// [picture, theme, tip, what the finished word adds to Bao's garden]
const DETAILS = {
  '一': ['1️⃣', 'Numbers', 'One little line, from left to right.', 'One flower grew!'],
  '二': ['2️⃣', 'Numbers', 'Two lines. The bottom one is longer.', 'Two flowers grew!'],
  '三': ['3️⃣', 'Numbers', 'Three lines, like three steps.', 'Three flowers grew!'],
  '十': ['🔟', 'Numbers', 'Go across, then down.', 'Ten flowers grew!'],
  '人': ['🧍', 'People & sizes', 'Two legs, like a person walking.', 'A friend came to play!'],
  '大': ['🐘', 'People & sizes', 'A person with arms stretched out big!', 'A big elephant came!'],
  '小': ['🐥', 'People & sizes', 'One middle line and two little ones.', 'A small chick came!'],
  '口': ['👄', 'People & sizes', 'A mouth, open wide like a box.', 'Bao has bamboo to munch!'],
  '日': ['☀️', 'Nature', 'A window with the sun inside.', 'The sun came out!'],
  '月': ['🌙', 'Nature', 'The moon shines at night.', 'The moon came out!'],
  '山': ['⛰️', 'Nature', 'Three peaks make a mountain.', 'A mountain popped up!'],
  '水': ['💧', 'Nature', 'Water splashes to both sides.', 'Now we have a pond!'],
  '火': ['🔥', 'Everyday words', 'Two sparks and a big flame.', 'A warm campfire!'],
  '木': ['🌳', 'Everyday words', 'A trunk with branches and roots.', 'A tree grew!'],
  '土': ['🌱', 'Everyday words', 'A plant pushing up from the soil.', 'A sprout popped up!'],
  '中': ['🎯', 'Everyday words', 'A line right through the middle.', 'A heart in the middle of Bao!'],
  '上': ['⬆️', 'Directions', 'Everything is up above the line.', 'A balloon went up!'],
  '下': ['⬇️', 'Directions', 'Everything hangs down below the line.', 'A lantern hangs down below!'],
};

export const WORDS = Object.entries(DATA).map(([char, [pinyin, meaning, strokes]]) => {
  const [picture, theme, tip, gift] = DETAILS[char];
  return {char, pinyin, meaning, strokes, picture, theme, tip, gift, name: meaning.split(' / ')[0]};
});
