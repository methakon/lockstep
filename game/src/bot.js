// A small bot that plays Lockstep the way a curious person would: it keeps the
// letters it has proved present and the ones it has proved absent, and it
// prefers a word built from letters it has not spent yet. The screenshot
// scenes and the "watch the lock" demo both steer with it, so the pictures show
// a real game rather than a mock-up.

import { isOpen } from './lock.js';

/** Words that fit everything the settled rows prove. */
export function fit(rows, pool) {
  const present = new Set();
  const absent = new Set();
  const exact = new Map();  // chamber index -> letter
  for (const teeth of rows) {
    teeth.forEach((tooth, i) => {
      if (tooth.mark === 'cyan') {
        present.add(tooth.letter);
        exact.set(i, tooth.letter);
      } else if (tooth.mark === 'amber') present.add(tooth.letter);
      else absent.add(tooth.letter);
    });
  }
  for (const letter of present) absent.delete(letter);
  return pool.filter((word) => {
    for (const [i, letter] of exact) if (word[i] !== letter) return false;
    for (const letter of present) if (!word.includes(letter)) return false;
    for (const letter of absent) if (word.includes(letter)) return false;
    return true;
  });
}

/**
 * Pick the next word. `spent` is the set of letters already tried, so the bot
 * spreads its tries over new letters before it starts sorting candidates.
 */
export function pickWord(rows, pool, spent) {
  const candidates = fit(rows, pool);
  if (candidates.length === 0) return pool[0];
  // Among candidates, prefer the word with the most letters never tried yet, so
  // a round shows a spread of colours rather than five grey teeth in a row.
  let best = candidates[0];
  let bestScore = -1;
  for (const word of candidates) {
    const fresh = new Set([...word].filter((letter) => !spent.has(letter))).size;
    if (fresh > bestScore) {
      bestScore = fresh;
      best = word;
    }
  }
  return best;
}

/** Play a whole round out, returning every settled row. Stops at `limit`. */
export function playRound(round, pool, limit = 99) {
  const spent = new Set();
  while (round.state === 'play' && round.rows.length < limit) {
    const word = pickWord(round.rows, pool, spent);
    for (const letter of word) {
      round.type(letter);
      spent.add(letter);
    }
    if (round.turn() === null) break;
    if (isOpen(round.rows[round.rows.length - 1])) break;
  }
  return round.rows;
}
