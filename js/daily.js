// Daily rewards (asked for by the owner: "a gift each day you come back"). One gift for each real day, for the player, not
// for each restaurant: the money goes to the restaurant that is open. Seven gifts in a row, then they start again. A missed
// day loses nothing, the next gift simply waits. Amounts: TUNING.daily. Pictures: tools/blender/make_gift.py.
import { TUNING as T } from './tuning.js';
import { Store } from './platform.js';
import { Sound } from './sound.js';

const KEY = 'wrt_html5_daily';
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const Daily = {
  test: null,                                   // testing: an object here is used instead of the saved one
  today: () => dateKey(),
  // { last: the day of the last gift, n: how many gifts so far }; null = never opened
  read() {
    const d = this.test ? (this.test.last ? this.test : null) : Store.get(KEY);
    return d && /^\d{4}-\d\d-\d\d$/.test(d.last) ? { last: d.last, n: Math.max(0, Math.floor(+d.n) || 0) } : null;
  },
  write(d) { if (this.test) Object.assign(this.test, d); else Store.set(KEY, d); },
  amount(n, level) { const G = T.daily.gifts; return Math.round(G[n % G.length] * (1 + T.daily.perLevel * (level - 1)) / 5) * 5; },
  // is there a gift to open now? (a brand-new player gets the first one tomorrow: they have only just started)
  check(game) {
    const today = this.today(), d = this.read();
    if (!d) {
      if (dateKey(new Date(game.created)) === today) { this.write({ last: today, n: 0 }); return false; }
      return true;
    }
    if (d.last > today) { this.write({ last: today, n: d.n }); return false; }      // the computer's date was wrong before
    return d.last < today;
  },
  count() { const d = this.read(); return d ? d.n : 0; },
  claim(game) {
    if (!this.check(game)) return 0;
    const n = this.count(), cash = this.amount(n, game.level);
    this.write({ last: this.today(), n: n + 1 });       // first the day, then the money: never twice
    game.cash += cash; game.save();
    game.ui.toast(`Daily gift: +$${cash}! Come back tomorrow for $${this.amount(n + 1, game.level)}.`, 'level'); Sound.play('level');
    return cash;
  },
  html(game) {
    const G = T.daily.gifts, n = this.count(), at = n % G.length;
    const tiles = G.map((_, i) => `<div class="gift${i < at ? ' got' : i === at ? ' now' : ''}${i === G.length - 1 ? ' big' : ''}"><small>${i === at ? 'Today' : 'Gift ' + (i + 1)}</small><img src="assets/ui/${i === G.length - 1 ? 'gift_big' : 'gift'}.png" alt=""><b>${i < at ? '✓' : '$' + this.amount(i, game.level)}</b></div>`).join('');
    return `<p class="gift-hi">Welcome back! Here is today's gift.</p><div class="gifts">${tiles}</div><button class="btn primary wide" id="gift-take">Take $${this.amount(n, game.level)}</button><p class="muted center">One gift for each day you play. If you miss a day, you lose nothing.</p>`;
  },
};