// All drawing lives here: the lock face, its six chambers of teeth, the status
// card, the keyboard and the end card. The renderer takes a round and a little
// view state and writes the DOM; it never decides a rule.

import { tally } from './round.js';

const LETTER_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

export class LockView {
  constructor(doc) {
    this.doc = doc;
    this.dials = doc.getElementById('dials');
    this.statusLine = doc.getElementById('status-line');
    this.statusDetail = doc.getElementById('status-detail');
    this.statusCard = doc.getElementById('status-card');
    this.keypad = doc.getElementById('keypad');
    this.overlay = doc.getElementById('overlay');
    this.howto = doc.getElementById('howto');
    this.chambers = [];
  }

  /** Build the six chamber rows once, then only rewrite their teeth. */
  buildChambers(count) {
    this.dials.textContent = '';
    this.chambers = [];
    for (let i = 0; i < count; i += 1) {
      const row = this.doc.createElement('div');
      row.className = 'chamber';
      row.dataset.chamber = String(i);

      const index = this.doc.createElement('div');
      index.className = 'chamber-index';
      index.textContent = String(i + 1).padStart(2, '0');
      row.appendChild(index);

      const teeth = [];
      for (let t = 0; t < 5; t += 1) {
        const cell = this.doc.createElement('div');
        cell.className = 'tooth empty';
        cell.dataset.tooth = String(t);
        row.appendChild(cell);
        teeth.push(cell);
      }

      const lamp = this.doc.createElement('div');
      lamp.className = 'verdict-lamp';
      row.appendChild(lamp);

      this.dials.appendChild(row);
      this.chambers.push({ row, teeth, lamp });
    }
  }

  /** Build the on-screen keyboard once; call paintKeys to colour it. */
  buildKeypad(onKey) {
    this.keypad.textContent = '';
    this.keys = new Map();
    const make = (label, value, wide = false) => {
      const button = this.doc.createElement('button');
      button.type = 'button';
      button.className = wide ? 'key wide' : 'key';
      button.textContent = label;
      button.addEventListener('click', () => onKey(value));
      this.keypad.appendChild(button);
      return button;
    };
    for (const letters of LETTER_ROWS) {
      const line = this.doc.createElement('div');
      line.className = 'key-row';
      this.keypad.appendChild(line);
      for (const letter of letters) {
        const button = make(letter, letter);
        line.appendChild(button);
        this.keys.set(letter, button);
      }
    }
    const last = this.doc.createElement('div');
    last.className = 'key-row';
    this.keypad.appendChild(last);
    last.appendChild(make('enter', 'enter', true));
    last.appendChild(make('back', 'back', true));
  }

  /**
   * Draw a round. `fresh` is the index of a chamber that just settled, so only
   * that row gets the snap animation; pass null for a quiet redraw.
   */
  draw(round, fresh = null) {
    for (let i = 0; i < this.chambers.length; i += 1) {
      const chamber = this.chambers[i];
      const teeth = round.rows[i];
      const live = i === round.chamber && round.state === 'play';
      chamber.row.classList.toggle('live', live);
      chamber.row.classList.toggle('just-settled', i === fresh);

      for (let t = 0; t < 5; t += 1) {
        const cell = chamber.teeth[t];
        cell.className = 'tooth';
        cell.textContent = '';
        const drift = this.doc.createElement('span');
        drift.className = 'drift';

        if (teeth) {
          const tooth = teeth[t];
          cell.classList.add(tooth.mark);
          cell.appendChild(this.doc.createTextNode(tooth.letter));
          if (tooth.mark === 'amber') {
            drift.textContent = String(tooth.drift ?? 0);
            cell.appendChild(drift);
          }
        } else if (live) {
          const letter = round.draft[t] ?? '';
          if (letter) cell.appendChild(this.doc.createTextNode(letter));
          else {
            const caret = this.doc.createElement('span');
            caret.className = 'caret';
            caret.textContent = t === round.draft.length ? '_' : '';
            cell.appendChild(caret);
          }
        } else {
          cell.classList.add('empty');
        }
      }

      chamber.lamp.className = 'verdict-lamp';
      if (teeth) chamber.lamp.classList.add(teeth.every((t) => t.mark === 'cyan') ? 'open' : 'shut');
    }

    this.paintKeys(round);
    this.paintStatus(round);
  }

  paintKeys(round) {
    const { present, absent } = tally(round.rows);
    for (const [letter, button] of this.keys) {
      button.className = 'key';
      if (present.has(letter)) button.classList.add('amber');
      if (absent.has(letter)) button.classList.add('dark');
    }
  }

  paintStatus(round) {
    const n = round.rows.length;
    if (round.state === 'open') {
      this.statusLine.textContent = 'LOCK OPEN';
      this.statusDetail.textContent = `Five teeth home in ${n} of ${round.chambers} chambers. The word was a key.`;
      return;
    }
    if (round.state === 'shut') {
      this.statusLine.textContent = 'BOUND SHUT';
      this.statusDetail.textContent = 'Six chambers turned and the bolt never moved. The word stays in the lock.';
      return;
    }
    this.statusLine.textContent = n === 0 ? 'SIX CHAMBERS OF LUCK' : `CHAMBER ${n + 1} OF ${round.chambers}`;
    const last = round.notes[round.notes.length - 1];
    this.statusDetail.textContent = last ?? 'Type a five-letter word and turn the dial. Cyan opens a chamber, amber drifts, dark is spent.';
  }

  showEnd(round, onAgain) {
    this.overlay.textContent = '';
    this.overlay.hidden = false;
    const card = this.doc.createElement('div');
    card.className = 'overlay-card';

    const kicker = this.doc.createElement('p');
    kicker.className = 'overlay-kicker';
    kicker.textContent = round.state === 'open' ? 'the bolt moved' : 'the bolt held';

    const title = this.doc.createElement('h2');
    title.className = 'overlay-title';
    title.textContent = round.state === 'open' ? 'Lock opened' : 'Lock bound shut';

    const body = this.doc.createElement('p');
    body.className = 'overlay-body';
    if (round.state === 'open') {
      body.append(`You found it in ${round.rows.length} of ${round.chambers} chambers. The word was `);
    } else {
      body.append('Six tries, no bolt. The word was ');
    }
    const answer = this.doc.createElement('span');
    answer.className = 'answer';
    answer.textContent = round.target.toUpperCase();
    body.appendChild(answer);
    body.append('.');

    const actions = this.doc.createElement('div');
    actions.className = 'overlay-actions';
    const again = this.doc.createElement('button');
    again.type = 'button';
    again.className = 'solid-button';
    again.textContent = 'New round';
    again.addEventListener('click', onAgain);
    actions.appendChild(again);

    card.append(kicker, title, body, actions);
    this.overlay.appendChild(card);
  }

  hideEnd() {
    this.overlay.hidden = true;
    this.overlay.textContent = '';
  }

  showHowTo(show) {
    this.howto.hidden = !show;
  }
}
