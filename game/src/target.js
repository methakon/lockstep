// Choosing the word in the lock. A round's word is drawn from ANSWER, the short
// everyday list, by a tiny deterministic hash of the day and the round number,
// so the same day and round always set the same lock and a player can walk away
// and come back to the word they left.

import { ANSWER } from '../data/worddata.js';

/** A stable 32-bit hash of a string. */
export function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** The word for a given seed label (defaults to today's date and round). */
export function wordFor(seed) {
  return ANSWER[hash(String(seed)) % ANSWER.length];
}

/** Today's label, so the word turns over at midnight local time. */
export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/**
 * The lock takes any five letters, so a guess always turns. Kept as one named
 * rule so the page can refuse a word the player has already spent, and nothing
 * else: a word need not be in any list.
 */
export function refusable(word, spentRows) {
  if (word.length !== 5) return 'five letters';
  const seen = spentRows.map((teeth) => teeth.map((t) => t.letter).join(''));
  if (seen.includes(word)) return 'already tried';
  return null;
}
