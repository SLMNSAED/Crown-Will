// The line to a friend: a room code of five letters, PeerJS to find each other, and then a direct connection between the two browsers (WebRTC).
// Nothing is stored anywhere. Everything that comes in is cleaned first: no HTML signs in texts, no broken numbers.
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
function open(Peer, id) {
  return new Promise((ok, no) => {
    let done = false; const p = new Peer(id, { debug: 0, config: { iceServers: ICE } }), end = (f, v) => { if (done) return; done = true; clearTimeout(T); f(v); }, bad = e => { p.destroy(); end(no, e.type === 'unavailable-id' ? err('taken') : err('network')); }, T = setTimeout(() => bad({}), 15000);
    p.once('open', () => { p.off('error', bad); p.on('error', () => {}); end(ok, p); }); p.once('error', bad);
  });
}
const clean = (k, v) => typeof v === 'string' ? v.replace(/[<>&"]/g, '').slice(0, 80) : typeof v === 'number' && !Number.isFinite(v) ? 0 : v;

export function makeLink({ got, up, down }) {                   // got(message), up() = the friend is here, down(why) = the friend is gone
  let peer = null, conn = null, seen = 0, beat = 0, turn = 0;
  function use(c) {
    conn = c; seen = performance.now(); c.on('data', d => { if (c !== conn || typeof d !== 'string' || d.length > 60000) return; seen = performance.now(); let m; try { m = JSON.parse(d, clean); } catch { return; } if (m && m.t !== 'ping') got(m); });
    c.on('close', () => lost(c)); c.on('error', () => lost(c)); clearInterval(beat); beat = setInterval(() => { send({ t: 'ping' }); if (performance.now() - seen > 25000) lost(conn); }, 2000); up();
  }
  function lost(c) { if (c && c === conn) { shut(); down('gone'); } }
  function send(m) { if (conn?.open) try { conn.send(JSON.stringify(m)); } catch {} }
  function shut() { turn++; const c = conn, p = peer; conn = peer = null; clearInterval(beat); if (c) setTimeout(() => { try { c.close(); } catch {} }, 150); if (p) setTimeout(() => p.destroy(), 300); }
  return {
    send, shut, get on() { return !!conn; }, get late() { return conn ? performance.now() - seen : 0; },
    async host() {                                           // gives the code
      shut(); const me = turn, Peer = await load(); for (let i = 0; i < 5; i++) { const code = Array.from({ length: 5 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join(''); let p; try { p = await open(Peer, PREFIX + code); } catch (e) { if (e.type === 'taken') continue; throw e; } if (me !== turn) { p.destroy(); throw err('stop'); }
        peer = p; p.on('connection', c => c.on('open', () => { if (peer !== p) return c.close(); if (c === conn) return; if (conn && conn.peer !== c.peer) { c.send('{"t":"full"}'); return void setTimeout(() => c.close(), 500); } use(c); })); return code; } throw err('network');
    },
    async join(code) {
      shut(); const me = turn, Peer = await load(), p = await open(Peer, undefined); if (me !== turn) { p.destroy(); throw err('stop'); } peer = p;
      return new Promise((ok, no) => { const c = p.connect(PREFIX + code, { reliable: true, serialization: 'raw' }); let done = false; const end = why => { if (done) return; done = true; clearTimeout(T); if (peer === p) shut(); no(err(why)); }, T = setTimeout(() => end('blocked'), 20000); p.on('error', e => end(e.type === 'peer-unavailable' ? 'code' : 'network')); c.on('open', () => { if (done) return; done = true; clearTimeout(T); if (peer !== p) return no(err('stop')); use(c); ok(); }); c.on('error', () => end('blocked')); });
    },
  };
}