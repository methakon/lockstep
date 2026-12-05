# Lockstep

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/methakon/lockstep/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/methakon/lockstep/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**A word is the key — every try turns the lock.**

Six chambers, one hidden five-letter word. Each turn you type a five-letter
word into the live chamber; when it settles, every letter comes back as a
**tooth** with a colour, and the lock tells you more than whether the letter is
there:

- **cyan** — the letter is home: the right letter in the right chamber.
- **amber** — the letter is in the lock but adrift. The digit under it is **how
  many chambers away its home sits**, so `a 3` means the *a* you tried is three
  chambers from where the lock wants it. That number is the twist: most word
  games tell you *that* a letter is misplaced; Lockstep tells you *how far*.
- **dark** — the letter is spent. The lock holds none of it.

A letter is never counted twice: an exact hit spends one copy in the target, and
an amber tooth spends another, so the counts stay honest and a player can work
out the word from the numbers alone.

## Play

Open `game/index.html` in a desktop browser: no build, no install, no network.
Keyboard (`a`–`z`, `Enter`, `Backspace`) or the on-screen keypad both play it.
Six chambers, any five letters may be tried, and a fresh word is set each day
and after every round. `?` opens the rules; the same rules sit beside the lock,
so a screenshot carries them without any setup.

`node serve.ts` serves `game/` on <http://localhost:8080> for convenience.

## Layout

```
game/index.html        the page: masthead, lock well, status card, keypad
game/src/lock.js       the read: how one word reads against the target
game/src/round.js      a round: six chambers, typed draft, turn, win or shut
game/src/target.js     which word is in the lock, and why a turn is refused
game/src/bot.js        a small solver the screenshot scenes steer with
game/src/view.js       every pixel: chambers, teeth, lamps, keypad, end card
game/src/main.js       the conductor: keys, turns, screenshot scenes
game/data/worddata.js  the everyday words a target is drawn from
game/src/lockstep.css  the brass-and-lamp look
screenshots/           three renders of the game's own code
main.ts                the hand-in: copies game/ and screenshots/, writes dossier.json
vendor/makefun-game.ts the dossier library, byte for byte from the kit
shoot.sh               how the three screenshots are made (headless Chromium)
```

## Screenshots

`shoot.sh` renders `?shot=start|play|end`, three scenes the page plays forward
from the real rules with a small solver, so each picture is the game as it is
actually played and the same seed always draws the same frame:

```
node serve.ts --port 8123 &
sh shoot.sh
```

## Hand-in

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```

writes `out/game/`, `out/screenshots/` and the `dossier.json` the judge reads.

## License

MIT — see `LICENSE`.


Entered in [make.fun](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)'s *Build a Word Game People Want to Play* bounty, $100 in USDC.
