// The page's conductor: it makes a round, hands the rules to round.js, the
// drawing to view.js and the keystrokes to the browser, and it keeps the two
// screenshot-only scenes (?shot=start|play|end) playable from the same code.

import { Round, CHAMBERS, WORD_LENGTH } from './round.js';
import { LockView } from './view.js';
import { wordFor, todayKey, refusable } from './target.js';
import { playRound, pickWord } from './bot.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = params.get('seed') ?? 'demo';

const view = new LockView(document);
let round = null;

function seedLabel(n) {
  return `${todayKey()}#${seed}#${n}`;
}

function newRound(n = 0) {
  round = new Round(wordFor(seedLabel(n)), CHAMBERS);
  view.hideEnd();
  view.draw(round);
  return round;
}

function onKey(value) {
  if (!round) return;
  if (value === 'enter') return turn();
  if (value === 'back') {
    if (round.backspace()) view.draw(round);
    return;
  }
  if (round.type(value)) view.draw(round);
}

function turn() {
  if (!round.canTurn()) {
    if (round.state === 'play' && round.draft.length === WORD_LENGTH) {
      const word = round.draft;
      const why = refusable(word, round.rows);
      if (why) view.statusDetail.textContent = `That word is ${why}. The dial waits for a new one.`;
    }
    return;
  }
  const row = round.rows.length;
  round.turn();
  view.draw(round, row);
  if (round.state !== 'play') {
    setTimeout(() => view.showEnd(round, () => startFresh()), 420);
  }
}

let roundNumber = 0;
function startFresh() {
  roundNumber += 1;
  newRound(roundNumber);
}

function bindKeyboard() {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'enter') {
      event.preventDefault();
      onKey('enter');
    } else if (key === 'backspace') {
      event.preventDefault();
      onKey('back');
    } else if (/^[a-z]$/.test(key)) {
      onKey(key);
    }
  });
}

/** Play the bot forward a few chambers, so a screenshot shows a round in progress. */
function playTo(chambers, pool) {
  const spent = new Set();
  while (round.state === 'play' && round.rows.length < chambers) {
    const word = pickWord(round.rows, pool, spent);
    for (const letter of word) {
      round.type(letter);
      spent.add(letter);
    }
    round.turn();
  }
  view.draw(round);
}

async function boot() {
  view.buildChambers(CHAMBERS);
  view.buildKeypad(onKey);
  bindKeyboard();

  document.getElementById('help-button').addEventListener('click', () => view.showHowTo(true));
  document.getElementById('howto-close').addEventListener('click', () => view.showHowTo(false));
  document.getElementById('restart-button').addEventListener('click', () => startFresh());

  // Screenshot scenes play the real rules forward from a fresh round, so each
  // picture is a render of the game as it is actually played and the same seed
  // always gives the same frame.
  if (shot) {
    const words = await import('../data/worddata.js');
    const pick = (salt) => words.ANSWER[(seed.length * 7 + salt) % words.ANSWER.length];
    if (shot === 'start') {
      round = new Round(pick(13), CHAMBERS);
      view.draw(round);
      view.showHowTo(true);
      return;
    }
    if (shot === 'play') {
      round = new Round(pick(97), CHAMBERS);
      playTo(4, words.ANSWER);
      const next = pickWord(round.rows, words.ANSWER, new Set(round.rows.flat().map((t) => t.letter)));
      for (const letter of next.slice(0, 2)) round.type(letter);
      view.draw(round);
      return;
    }
    if (shot === 'end') {
      round = new Round(pick(13), CHAMBERS);
      playRound(round, words.ANSWER);
      view.draw(round);
      view.showEnd(round, () => startFresh());
      return;
    }
  }

  newRound(0);
}

boot();
