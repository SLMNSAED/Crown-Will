// The tournament between friends: who fights whom. Only the host of the room keeps this list. One fight at a time, the loser is out.
export function makeBracket(ids, mix = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1])) {
  let left = mix([...ids]), won = [], now = null; const log = [];      // left = still have to fight in this round, won = are already in the next one
  const B = {
    log, get now() { return now; }, get champion() { return !now && !left.length && won.length === 1 ? won[0] : null; },
    next() {                                                 // the next fight { a, b, final }, or null when somebody has won everything
      if (now) return now; if (!left.length) { if (won.length < 2) return null; left = won; won = []; if (left.length % 2) left.unshift(left.pop()); }      // whoever had a free round comes first now
      if (left.length === 1) { won.push(left.pop()); return B.next(); } now = { a: left.shift(), b: left.shift() }; now.final = !left.length && !won.length; return now;
    },
    win(id) { if (!now || (id !== now.a && id !== now.b)) return false; log.push([now.a, now.b, id, now.final ? 1 : 0]); won.push(id); now = null; return true; },
    drop(id) {                                               // somebody has left; true = the fight that is going on is over, the other one wins
      left = left.filter(v => v !== id); won = won.filter(v => v !== id); if (!now || (id !== now.a && id !== now.b)) return false; B.win(id === now.a ? now.b : now.a); return true;
    },
  };
  return B;
}
