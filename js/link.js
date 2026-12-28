// The line to your friends: a room code of five letters, PeerJS to find each other, and then direct connections between the browsers (WebRTC).
// Everybody is connected to the one who opened the room (the host); the host passes messages on, see coop.js.
// Nothing is stored anywhere. Everything that comes in is cleaned first: no HTML signs in texts, no broken numbers.
import { relayServers } from './relay.js';
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PREFIX = 'crowntide1-', ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];      // no 0/O and 1/I: easy to read out loud
const err = type => Object.assign(new Error(type), { type });
export const WHY = {
  load: 'The friend part could not be loaded. Check the internet connection.', network: 'No connection to the meeting place. Check the internet. Inside claude.ai this can not work: open the game on its own web page.',
  code: 'There is no room with this code. Check the letters, and that your friend still has the room open.', blocked: 'The code is right, but your two connections can not reach each other. Try the same Wi-Fi or a phone hotspot. School networks often block this.', full: 'This room is already full.', old: 'One of you has an older version of the game. Both of you: load the page again.', gone: 'The connection to your friend was lost.',
};
let lib = null;
function load() {
  if (window.Peer) return Promise.resolve(window.Peer);
  return lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('./vendor/peerjs.min.js', import.meta.url).href; s.onload = () => window.Peer ? ok(window.Peer) : no(err('load')); s.onerror = () => { lib = null; s.remove(); no(err('load')); }; document.head.append(s); });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
function open(Peer, id, way = 'all') {                          // way 'relay' = only through the relay server (js/relay.js)
  return new Promise((ok, no) => {
    let done = false; const p = new Peer(id, { debug: 0, config: { iceServers: [...ICE, ...relayServers()], iceTransportPolicy: way } }), end = (f, v) => { if (done) return; done = true; clearTimeout(T); f(v); }, bad = e => { p.destroy(); end(no, e.type === 'unavailable-id' ? err('taken') : err('network')); }, T = setTimeout(() => bad({}), 15000);
    p.once('open', () => { p.off('error', bad); p.on('error', () => {}); end(ok, p); }); p.once('error', bad);
  });
}
const clean = (k, v) => typeof v === 'string' ? v.replace(/[<>&"]/g, '').slice(0, 80) : typeof v === 'number' && !Number.isFinite(v) ? 0 : v;

export const SEATS = 8;                                       // players in one room, with the host
export function makeLink({ got, up, down }) {                   // got(message, id), up(id) = somebody is here, down(why, id) = somebody is gone. id: 'h' = the host, 'p1', 'p2', ... = the guests
  let peer = null, hosting = false, beat = 0, turn = 0, count = 0; const conns = new Map();
  function use(c, id) {
    const L = { c, seen: performance.now() }; conns.set(id, L); c.on('data', d => { if (conns.get(id) !== L || typeof d !== 'string' || d.length > 60000) return; L.seen = performance.now(); let m; try { m = JSON.parse(d, clean); } catch { return; } if (m && m.t !== 'ping') got(m, id); });
    c.on('close', () => lost(id, L)); c.on('error', () => lost(id, L)); clearInterval(beat); let last = performance.now(); beat = setInterval(() => { const now = performance.now(); if (now - last > 6000) for (const l of conns.values()) l.seen = now;      /* this phone was asleep (another app was open): that is not the fault of the friends */ last = now; send({ t: 'ping' }); for (const [k, l] of [...conns]) if (now - l.seen > 60000) lost(k, l); }, 2000); up(id);
  }
  function lost(id, L) { if (conns.get(id) !== L) return; if (hosting) drop(id); else shut(); down('gone', id); }
  function drop(id) { const l = conns.get(id); if (!l) return; conns.delete(id); setTimeout(() => { try { l.c.close(); } catch {} }, 150); }
  function send(m, id) { const s = JSON.stringify(m); for (const l of id ? [conns.get(id)] : conns.values()) if (l?.c.open) try { l.c.send(s); } catch {} }
  function shut() { turn++; const p = peer; peer = null; clearInterval(beat); for (const id of [...conns.keys()]) drop(id); hosting = false; if (p) setTimeout(() => p.destroy(), 300); }
  return {
    send, shut, drop, get on() { return conns.size > 0; }, get size() { return conns.size; }, get open() { return hosting && !!peer; }, get peer() { return peer; },
    async host() {                                           // gives the code
      shut(); const me = turn, Peer = await load(); for (let i = 0; i < 5; i++) { const code = Array.from({ length: 5 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join(''); let p; try { p = await open(Peer, PREFIX + code); } catch (e) { if (e.type === 'taken') continue; throw e; } if (me !== turn) { p.destroy(); throw err('stop'); }
        peer = p; hosting = true; count = 0; const keep = setInterval(() => { if (peer !== p) return clearInterval(keep); if (p.disconnected && !p.destroyed) try { p.reconnect(); } catch {} }, 2500);      // back to the meeting place, with the same code, when the phone was asleep or the internet was away
        p.on('connection', c => c.on('open', () => { if (peer !== p) return c.close(); if ([...conns.values()].some(l => l.c === c)) return; if (conns.size >= SEATS - 1) { c.send('{"t":"full"}'); return void setTimeout(() => c.close(), 500); } use(c, 'p' + ++count); })); return code; } throw err('network');
    },
    // first the direct way (the browser may already take the relay by itself), then only through the relay. A room that is not found is looked for twice: the host may just be coming back
    async join(code, say) {
      shut(); const me = turn, Peer = await load(), ways = relayServers().length ? ['all', 'relay'] : ['all']; let again = 1;
      for (let i = 0; ;) try { return await this.knock(Peer, code, ways[i], me); } catch (e) {
        if (me !== turn) throw err('stop'); if ((e.type === 'code' || e.type === 'network') && again-- > 0) { say?.('Not found yet. Trying once more...'); await sleep(3000); if (me !== turn) throw err('stop'); continue; }
        if (e.type === 'blocked' && ++i < ways.length) { say?.('The direct way is blocked. Trying the relay...'); continue; } throw e;
      }
    },
    async knock(Peer, code, way, me) {
      const p = await open(Peer, undefined, way); if (me !== turn) { p.destroy(); throw err('stop'); } peer = p;
      return new Promise((ok, no) => { const c = p.connect(PREFIX + code, { reliable: true, serialization: 'raw' }); let done = false; const end = why => { if (done) return; done = true; clearTimeout(T); if (peer === p) peer = null; p.destroy(); no(err(why)); }, T = setTimeout(() => end('blocked'), 18000); p.on('error', e => end(e.type === 'peer-unavailable' ? 'code' : 'network')); c.on('open', () => { if (done) return; done = true; clearTimeout(T); if (peer !== p) return no(err('stop')); use(c, 'h'); ok(); }); c.on('error', () => end('blocked')); });
    },
  };
}