// The heavy letters of the game are Impact, which phones do not have. There a narrow, heavy Noto Sans (free, OFL) takes its place.
// It is one variable font: the weight and the width must be set on every rule that uses the title letters.
const wide = f => { const c = document.createElement('canvas').getContext('2d'); c.font = `40px ${f}`; return c.measureText('Sail on WIMwi 123').width; };
export function letters() {
  // phones: the whole screen, sideways. Only offered where the page is allowed to do it (not inside every app)
  const b = document.getElementById('bFull'); b.hidden = !document.fullscreenEnabled;
  b.onclick = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } } catch {} };
  document.addEventListener('fullscreenchange', () => b.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen');
  if (wide('Impact, monospace') !== wide('monospace') && !/nofont/.test(location.search)) return;
  const heavy = "'wght' 850, 'wdth' 62.5";
  import('./titlefont.js').then(m => new FontFace('TitleHeavy', Uint8Array.from(atob(m.default), c => c.charCodeAt(0)).buffer, { weight: '100 900', stretch: '62.5% 100%' }).load()).then(f => document.fonts.add(f)).catch(() => {});
  const go = list => { for (const r of list) { if (r.cssRules?.length && !r.selectorText) go(r.cssRules); else if (r.style) { const t = r.cssText; if (t.includes('var(--f)') || (r.style.fontWeight === '400' && !t.includes('var(--t)'))) r.style.fontVariationSettings = heavy; else if (t.includes('var(--t)')) r.style.fontVariationSettings = 'normal'; } } };
  for (const s of document.styleSheets) try { go(s.cssRules); } catch {}
  document.documentElement.style.setProperty('--f', 'TitleHeavy, sans-serif'); document.body.classList.add('heavy');
}