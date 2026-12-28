// The goals list with clear next steps (asked for by the owner: "so new players always know what to do"): for each goal how
// to reach it, what it costs, and which window it is done in. The goals themselves: TUNING.goals; done or not: game.js.
import { TUNING as T } from './tuning.js';

const usd = n => '$' + n.toLocaleString('en-US');
const cheapest = list => list.reduce((a, b) => (!a || b.cost < a.cost ? b : a), null);

// -> { how, panel, cost, ready }: ready = it can be bought right now
export function goalHelp(g, goal) {
  const buy = (panel, item, cost) => ({ panel, cost, ready: g.cash >= cost, how: g.cash >= cost ? `You have enough! ${item} costs ${usd(cost)}.` : `${item} costs ${usd(cost)}. You need ${usd(cost - g.cash)} more.` });
  const say = (how, panel = null) => ({ how, panel, cost: null, ready: false });
  const alone = !g.staff.length;
  const reno = kitchen => T.reno.items.filter(r => /^kitchen/.test(r.id) === kitchen && !g.renoOwned(r.id) && [].concat(r.needs || []).every(n => g.renoOwned(n)));
  switch (goal.kind) {
    case 'served': return say(alone ? 'Give the menu, take the order, cook it, then bring it to the table.' : 'Keep the sign on OPEN. More tables and staff serve more guests.');
    case 'revenue': return say('Guests pay for every dish. Do not burn the food: burnt dishes pay half.');
    case 'level': return say('Every guest who pays gives you XP. Watch the bar under your money.');
    case 'day': return say('The day ends after closing time. Then press Start day.');
    case 'play': return say('Just keep playing!');
    case 'five': return say('Be quick with the menu, the order and the food.', 'reviews');
    case 'rating': return say('Quick service and no burnt food bring more stars.', 'reviews');
    case 'special': return say('Look for the name over their head and serve them first.');
    case 'tables': case 'seats': {
      const c = g.tableCost(); if (c != null) return buy('shop', 'A table', c);
      const r = cheapest(reno(false)); return r ? buy('shop', r.name, r.cost) : say('Build more rooms in the Shop.', 'shop');
    }
    case 'waiters': case 'chefs': {
      const role = goal.kind === 'waiters' ? 'waiter' : 'chef', c = g.hireCost(role);
      return c != null ? buy('staff', `A ${role}`, c) : say(`First build more room in the Shop (${g.capHint(role)}).`, 'shop');
    }
    case 'foreign': {
      const F = T.foreignChefs, i = (g.foreign || []).length;
      if (i >= F.levels.length) return say('You have them all.', 'staff');
      return g.level < F.levels[i] ? say(`First reach level ${F.levels[i]}.`, 'staff') : buy('staff', 'A chef from abroad', F.costs[i]);
    }
    case 'decor': { const d = cheapest(T.decor.items.filter(x => !g.decorOwned.includes(x.id))); return d ? buy('shop', g.decorName(d), d.cost) : say('You have them all.', 'shop'); }
    case 'equip': { const e = cheapest(T.equipment.filter(x => !g.equipOwned.includes(x.id))); return e ? buy('shop', e.name, e.cost) : say('You have them all.', 'shop'); }
    case 'reno': case 'kitchen': { const r = cheapest(reno(goal.kind === 'kitchen')); return r ? buy('shop', r.name, r.cost) : say('See the Shop.', 'shop'); }
    case 'tier': { const t = T.shop.tableTiers[g.tableTier]; return t ? buy('shop', t.name, t.cost) : say('See the Shop.', 'shop'); }
    case 'patio': return buy('shop', T.shop.patio.name, T.shop.patio.cost);
    case 'services': {
      const s = cheapest(T.services.items.filter(x => !(g.services && g.services[x.id])));
      if (!s) return say('See the Shop.', 'shop');
      return s.id === 'drive' && !g.renoOwned('groundL') ? say('The drive-thru needs the left room first.', 'shop') : buy('shop', s.name, s.cost);
    }
  }
  return say('');
}

// the goals on screen, the one to do next marked: something you can buy right now, else the first one
export function goalSteps(g) {
  const list = g.activeGoals().map(goal => ({ goal, v: Math.min(goal.n, g.goalValue(goal)), help: goalHelp(g, goal) }));
  const next = list.find(x => x.help.ready && x.v < x.goal.n) || list.find(x => x.v < x.goal.n) || list[0];
  if (next) { next.next = true; list.sort((a, b) => !!b.next - !!a.next); }       // (it comes first)
  return list;
}