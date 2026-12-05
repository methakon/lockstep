// The round is six chambers and one hidden word. This module owns only the
// state of a round and the rules of trying a word; it touches no DOM, so the
// screenshot scenes can play it forward and the page can draw it.

import { readTeeth, isOpen } from './lock.js';

export const CHAMBERS = 6;
export const WORD_LENGTH = 5;

/** A round over `target`, played in `chambers` tries. */
export class Round {
  constructor(target, chambers = CHAMBERS) {
    this.target = target;
    this.chambers = chambers;
    this.rows = [];          // settled reads, one array of teeth each
    this.draft = '';         // letters typed into the live chamber
    this.state = 'play';     // play | open | shut
    this.notes = [];         // one line of the lock's talk per settle
  }

  get chamber() {
    return this.rows.length; // index of the live chamber
  }

  get triesLeft() {
    return this.chambers - this.rows.length;
  }

  /** Add a letter to the live chamber. Returns true when it took. */
  type(letter) {
    if (this.state !== 'play') return false;
    if (!/^[a-z]$/.test(letter)) return false;
    if (this.draft.length >= WORD_LENGTH) return false;
    this.draft += letter;
    return true;
  }

  /** Take back the last letter. */
  backspace() {
    if (this.state !== 'play' || this.draft.length === 0) return false;
    this.draft = this.draft.slice(0, -1);
    return true;
  }

  canTurn() {
    return this.state === 'play' && this.draft.length === WORD_LENGTH;
  }

  /**
   * Turn the lock with the typed word. Returns the teeth that settled, or null
   * when the word is not five letters or the round is over.
   */
  turn() {
    if (!this.canTurn()) return null;
    const guess = this.draft;
    const teeth = readTeeth(guess, this.target);
    this.rows.push(teeth);
    this.draft = '';
    if (isOpen(teeth)) {
      this.state = 'open';
      this.notes.push(`The lock gives on chamber ${this.rows.length}.`);
    } else if (this.rows.length >= this.chambers) {
      this.state = 'shut';
      this.notes.push('The sixth chamber binds. The lock stays shut.');
    } else {
      this.notes.push(describeRow(teeth, this.rows.length));
    }
    return teeth;
  }
}

/** One readable line about a settled row, used in the status card. */
export function describeRow(teeth, chamberNumber) {
  const exact = teeth.filter((t) => t.mark === 'cyan').length;
  const drift = teeth.map((t, i) => (t.mark === 'amber' ? teeth[i] : null)).filter(Boolean);
  const driftText = drift
    .map((t) => `${t.letter} adrift ${t.drift ?? 0}`)
    .join(', ');
  const head = `Chamber ${chamberNumber}: ${exact} tooth${exact === 1 ? '' : 's'} home`;
  return driftText ? `${head}; ${driftText}.` : `${head}.`;
}

/** Letters the lock has proved present, and those proved absent. */
export function tally(rows) {
  const present = new Set();
  const absent = new Set();
  for (const teeth of rows) {
    for (const tooth of teeth) {
      if (tooth.mark === 'dark') absent.add(tooth.letter);
      else present.add(tooth.letter);
    }
  }
  for (const letter of present) absent.delete(letter);
  return { present, absent };
}
