import {say, play, zh, en} from './audio.js';
import {LINES} from './lines.js';

const ROUNDS = 3, CHOICES = 3;
const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

// Listen-and-find game over words the child has already written. Resolves when it closes.
export function playQuiz({dialog, known, hasStar, onStar}) {
  const $ = name => dialog.querySelector(`[data-quiz=${name}]`);
  const targets = shuffle(known).sort((a, b) => hasStar(a) - hasStar(b)).slice(0, ROUNDS);
  let round = 0, timer;

  function ask() {
    const target = targets[round];
    const choices = shuffle([target, ...shuffle(known.filter(w => w !== target)).slice(0, CHOICES - 1)]);
    let missed = false, answered = false;
    const prompt = () => say(en(LINES.find), zh(target.char), en(target.name));
    $('picture').textContent = target.picture;
    $('question').textContent = `Find “${target.name}”`;
    $('dots').textContent = targets.map((_, i) => i < round ? '⭐' : '⚪').join(' ');
    $('listen').onclick = prompt;
    $('choices').replaceChildren(...choices.map(word => {
      const b = document.createElement('button');
      b.className = 'quiz-choice';
      b.textContent = word.char;
      b.lang = 'zh-CN';
      b.onclick = () => {
        if (answered) return;
        if (word !== target) {
          missed = true;
          b.disabled = true;
          play('oops');
          $('question').textContent = `That one is “${word.name}”. Try another!`;
          say(en(LINES.thatOneIs), zh(word.char), en(word.name), en(LINES.tryAnother));
          return;
        }
        answered = true;
        b.classList.add('right');
        play('win');
        if (!missed) onStar(target);
        $('question').textContent = 'You found it!';
        say(en(LINES.yes), zh(target.char));
        timer = setTimeout(() => { round++; round < targets.length ? ask() : dialog.close(); }, 1900);
      };
      return b;
    }));
    prompt();
  }

  return new Promise(resolve => {
    dialog.addEventListener('close', () => { clearTimeout(timer); resolve(); }, {once: true});
    dialog.showModal();
    ask();
  });
}
