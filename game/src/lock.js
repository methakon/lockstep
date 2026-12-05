// The lock's own arithmetic: how one try of five letters reads against the
// target. A cyan tooth is an exact hit. An amber tooth is a letter the lock
// still holds, and it carries the DRIFT: how many chambers away the nearest
// chamber holding that letter sits (a distance, not a direction). A dark tooth
// is a letter the lock has spent. Every amber tooth therefore carries a number,
// which is the twist this game turns on.

export const EXACT = 'cyan';
export const DRIFT = 'amber';
export const ABSENT = 'dark';

/**
 * Read `guess` against `target`, both five lowercase letters.
 * Returns five teeth, left to right, each { letter, mark, drift }.
 * drift is null unless mark is DRIFT, else a whole number 1..4: the distance in
 * chambers to the nearest chamber the lock still has for that letter.
 */
export function readTeeth(guess, target) {
  const g = [...guess];
  const t = [...target];
  const teeth = g.map((letter) => ({ letter, mark: ABSENT, drift: null }));

  // First pass: exact hits claim their chamber and spend it.
  const chambers = t.map((letter, index) => ({ letter, index, claimed: false }));
  for (let i = 0; i < 5; i += 1) {
    if (g[i] === t[i]) {
      teeth[i].mark = EXACT;
      chambers[i].claimed = true;
    }
  }

  // Second pass: an unmatched letter drifts to its nearest unclaimed chamber.
  for (let i = 0; i < 5; i += 1) {
    if (teeth[i].mark === EXACT) continue;
    let best = null;
    for (const chamber of chambers) {
      if (chamber.claimed || chamber.letter !== g[i]) continue;
      const steps = Math.abs(chamber.index - i);
      if (best === null || steps < best.steps || (steps === best.steps && chamber.index < best.index)) {
        best = { steps, index: chamber.index };
      }
    }
    if (best === null) continue; // spent: no chamber left for this letter
    chambers[best.index].claimed = true;
    teeth[i].mark = DRIFT;
    teeth[i].drift = best.steps;
  }

  return teeth;
}

/** True when every tooth of a read row is an exact hit. */
export function isOpen(teeth) {
  return teeth.every((tooth) => tooth.mark === EXACT);
}
