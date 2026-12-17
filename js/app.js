/* ===== Pages, links, keys and Present ===== */
const TABS = ['overview', 'your-questions', 'who-inherits', 'how-it-works', 'side-by-side'], LEVEL_OF = { foundation: 1, core: 2, advanced: 3 };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let page = '', moment = -1, focus = 0, tool = null, ask = 0, drop = -1, story = 'probate', step = 0, peek = null, openAt = 'rest', depth = 0, came = '', lifted = null;
let showing = false, beat = 0;

const show = id => { page = id; qa('.page').forEach(e => { const on = e.id === id; e.classList.toggle('on', on); e.inert = !on; }); const tab = id === 'doc' ? 'box' : id; qa('.tabs a').forEach(a => a.dataset.p === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); };
const BACK = { opening: 'Back to the opening', box: 'Back to the toolbox', 'your-questions': 'Back to your questions', 'who-inherits': 'Back', 'how-it-works': 'Back to the walk-through', 'side-by-side': 'Back to all 24', doc: 'Back to the tool' };

/* Read the address and show that page. Nothing else changes pages, so Back always works. */
function go(hash) {
  const [a, b] = (hash || '').replace('#', '').split('/'), was = page, l = LEVEL_OF[a], t = l && T.find(x => x.id === b && x.level === l);
  if (t) { const first = was !== 'doc'; tool = t; drawTool(t, showing ? 'Back to presenting' : BACK[came] || BACK.box); show('doc'); if (first) rise(); return; }
  if (l || a === 'overview') { focus = l || 0; paintToolbox(moment, focus); const from = was === 'doc' && tool; show('box'); if (from) settle(from); return; }
  if (a === 'your-questions') { const k = QUESTIONS.findIndex(x => x[0] === b); ask = k < 0 ? ask : k; drawQuestions(ask); return show('your-questions'); }
  if (a === 'who-inherits') { paintInherit(drop); return show('who-inherits'); }
  if (a === 'how-it-works') { if (stories[b] && b !== story) { story = b; step = 0; } drawWalkNav(story); paintWalk(story, step); nameBack(); return show('how-it-works'); }
  if (a === 'side-by-side') { const x = find(b); peek = x || null; paintPeek(peek); return show('side-by-side'); }
  setDrawers(openAt); show('opening');
}
const nameBack = () => { const s = q('#say .back span'); if (s) { const to = came === 'doc' ? `Back to ${nm(tool)}` : ''; s.textContent = to; s.parentNode.hidden = !to || step > 0; } };
function visit(hash, swap) {
  if (!swap) came = page;
  const jump = { n: swap ? depth : ++depth, came };
  try { history[swap ? 'replaceState' : 'pushState'](jump, '', hash); } catch { /* some previews block history */ }
  go(hash);
}
/* one step back, to wherever this page was opened from */
const UP = { doc: '#overview', box: '#opening' };
function back() { if (depth > 0) history.back(); else visit(UP[page] || '#overview', true); }
addEventListener('popstate', e => { depth = e.state?.n || 0; came = e.state?.came || ''; go(location.hash); });

/* a file leaves the drawer and becomes the page; going back, it drops into place again */
function rise() { const r = lifted; lifted = null; if (!r || calm.matches) return; const b = q('.big'), z = b.getBoundingClientRect();
  b.animate([{ transform: `translate(${r.left - z.left}px,${r.top - z.top}px) scale(${r.width / z.width})`, opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 800, easing: 'cubic-bezier(.3,0,.15,1)' });
  for (const s of ['.mid', '.side']) q(s).animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], 1000); }
function settle(t) { if (calm.matches) return; const e = q(`.tiers .sheet[data-id="${t.id}"] .paper`); e.animate([{ transform: 'translateY(-34%)' }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.3,0,.15,1)' }); }

/* ---- Present: its own run of beats, apart from the tabs ---- */
const box = m => () => { moment = m; go('#overview'); }, walk = (k, n) => () => { story = k; step = n; go('#how-it-works/' + k); };
const opening = o => () => { openAt = o; go('#opening'); const t = LEVEL_TEXT[o]; q('#lead').classList.toggle('told', !!t); q('#lead').innerHTML = t ? `<h1>${t[0]}. <br><em>${t[2]}.</em></h1><p class="sub">${t[3]}</p>` : LEAD; };
const PARTS = [['Opening', [opening(0), opening(1), opening(2), opening(3)]], ['When each works', [-1, 0, 1, 2].map(box)], ['Who inherits', [-1, 0, 1, 2, 3].map(d => () => { drop = d; go('#who-inherits'); })],
  ...[['Probate', 'probate'], ['Living trust', 'rlt'], ['Insurance trust', 'ilit'], ['Dynasty trust', 'dynasty']].map(([n, k]) => [n, [0, 1, 2, 3, 4].map(i => walk(k, i))]), ['All 24', [() => go('#side-by-side')]]];
const BEATS = PARTS.flatMap(([, list], p) => list.map(run => ({ p, run })));
const LEAD = q('#lead').innerHTML;
function playBeat(n) { beat = Math.max(0, Math.min(BEATS.length - 1, n)); BEATS[beat].run(); const { p } = BEATS[beat], first = BEATS.findIndex(b => b.p === p), len = PARTS[p][1].length;
  q('#parts').innerHTML = PARTS.map(([name], i) => `<button data-part="${i}" class="${i === p ? 'on' : ''}">${name}${i === p && len > 1 ? `<i>${PARTS[p][1].map((_, j) => `<u class="${j <= beat - first ? 'on' : ''}"></u>`).join('')}</i>` : ''}</button>`).join('');
  q('#p-back').disabled = !beat; q('#p-next').disabled = beat === BEATS.length - 1; q('#p-full').disabled = beat === first + len - 1; }
function present(on) {
  showing = on; document.body.classList.toggle('presenting', on);
  if (on) { came = ''; present.at = location.hash; present.drop = drop; const s = BEATS.findIndex(b => PARTS[b.p][0] === { box: 'When each works', 'who-inherits': 'Who inherits', 'side-by-side': 'All 24' }[page] || (page === 'how-it-works' && STORY_PART[story] === b.p)); playBeat(Math.max(0, s)); }
  else { const p = BEATS[beat].p; q('#lead').classList.remove('told'); q('#lead').innerHTML = LEAD; openAt = 'rest'; moment = -1; drop = -1; visit(['#opening', '#overview', '#who-inherits', '#how-it-works/probate', '#how-it-works/rlt', '#how-it-works/ilit', '#how-it-works/dynasty', '#side-by-side'][p], true); }
}
const STORY_PART = { probate: 3, rlt: 4, ilit: 5, dynasty: 6 };

/* ---- forward and back ---- */
let until = 0;
const ready = (ms = 1000) => { const now = performance.now(); if (now < until) return false; until = calm.matches ? now : now + ms; return true; };
const aside = () => showing && (page === 'doc' || peek);      // presenting, with one tool opened on the side
function peekTo(t) { if (showing) { peek = t; paintPeek(t); } else visit('#side-by-side' + (t ? '/' + t.id : ''), !t ? false : !!peek); }
const closePeek = () => { if (showing) peekTo(null); else if (came === 'side-by-side' && depth > 0) history.back(); else { visit('#side-by-side', true); } };
function stepTo(n) { if (n === step || !stories[story].steps[n] || !ready()) return; step = n; paintWalk(story, step); nameBack(); }
function move(by) {
  if (showing) { if (aside()) { if (peek && page === 'side-by-side') peekTo(null); else playBeat(beat); if (by < 0) return; } if (BEATS[beat + by] && ready()) playBeat(beat + by); return; }
  if (peek && page === 'side-by-side') { if (by < 0) closePeek(); else { const n = T[T.indexOf(peek) + 1]; if (n) peekTo(n); } return; }
  if (page === 'opening') { if (by > 0) visit('#overview'); return; }
  if (page === 'box') { if (focus) { if (by < 0) back(); else if (focus < 3) visit('#' + LEVEL_TAB[focus + 1], true); return; } if (by < 0 && moment < 0) return back(); moment = Math.min(2, moment + by); return paintToolbox(moment, 0); }
  if (page === 'doc') { if (by < 0) return back(); const n = T[T.indexOf(tool) + 1]; if (n) visit(toolHash(n), true); return; }
  if (page === 'your-questions') { const n = QUESTIONS[ask + by]; if (n) visit('#your-questions/' + n[0], true); else if (by < 0) back(); return; }
  if (page === 'who-inherits') { if (by < 0 && drop < 0) return back(); drop = Math.min(3, drop + by); return paintInherit(drop); }
  if (page === 'how-it-works') { if (by < 0 && !step) return back(); return stepTo(step + by); }
  if (by < 0) back();
}

document.addEventListener('click', e => {
  const row = e.target.closest('#grid tr[data-id]'), hit = e.target.closest('a,button');
  if (hit && e.detail) hit.blur();                     // after a mouse click, leave the keys free for stepping
  if (row && !e.metaKey && !e.ctrlKey) { e.preventDefault(); const t = find(row.dataset.id); return t === peek ? closePeek() : peekTo(t); }
  if (!hit) { if (peek && page === 'side-by-side' && !e.target.closest('#peek,.bar')) closePeek(); return; }
  const d = hit.dataset, href = hit.getAttribute('href');
  if (href && href[0] === '#') { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
    if (hit.matches('.sheet')) lifted = hit.querySelector('.paper').getBoundingClientRect(); else lifted = null;
    if (showing) { if (hit.matches('.dw')) return playBeat(+d.l); return go(href); }
    return visit(href, 'swap' in d && page !== '' ); }
  if ('back' in d) showing ? playBeat(beat) : back();
  else if ('close' in d) closePeek();
  else if (d.peekBy) { const n = T[T.indexOf(peek) + +d.peekBy]; if (n) peekTo(n); }
  else if (d.m) { const m = +d.m; if (showing) return playBeat(5 + m); moment = !focus && m === moment ? -1 : m; if (focus) visit('#overview', true); else paintToolbox(moment, 0); }
  else if (d.d) { const k = +d.d; if (showing) return playBeat(9 + k); drop = k === drop ? -1 : k; paintInherit(drop); }
  else if (d.step) showing ? ready() && playBeat(BEATS.findIndex(b => b.p === STORY_PART[story]) + +d.step) : stepTo(+d.step);
  else if (d.go) move(+d.go);
  else if (d.part) playBeat(BEATS.findIndex(b => b.p === +d.part));
  else if (hit.id === 'present') present(true); else if (hit.id === 'p-close') present(false);
  else if (hit.id === 'p-full') full();
  else if (hit.id === 'about') q('#sheet').showModal(); else if (hit.id === 'sheet-x') q('#sheet').close();
});
function full() { if (showing) { const { p } = BEATS[beat]; playBeat(BEATS.findLastIndex(b => b.p === p)); } else if (page === 'how-it-works') stepTo(4); }
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || q('#sheet').open) return;
  if (e.key === ' ' && document.activeElement.closest('button,a')) return;
  const by = { ArrowRight: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (by) { e.preventDefault(); if (!e.repeat) move(by); }
  else if (peek && page === 'side-by-side' && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); const n = T[T.indexOf(peek) + (e.key === 'ArrowDown' ? 1 : -1)]; if (n) peekTo(n); }
  else if (/^f$/i.test(e.key)) full();
  else if (/^p$/i.test(e.key) && !showing) present(true);
  else if (e.key === 'Escape') { if (aside()) page === 'doc' ? playBeat(beat) : peekTo(null); else if (showing) present(false); else if (peek && page === 'side-by-side') closePeek(); else if (page === 'doc' || focus && page === 'box') back(); }
});

function drawAll() { load(); buildCabinet(T); setDrawers(openAt); drawToolbox(); drawInherit(); drawTable(); drawFigures(); q('#boards').innerHTML = ''; drawStories(); }
q('#mark').innerHTML = [[46, 12], [36, 12], [26, 12]].map(([r, n], k) => { let d = ''; for (let i = 0; i <= 720; i++) { const a = i / 720 * 2 * Math.PI, z = r + 5 * Math.cos(n * a + k * Math.PI); d += `${i ? 'L' : 'M'}${(z * Math.cos(a)).toFixed(2)} ${(z * Math.sin(a)).toFixed(2)}`; } return `<path d="${d}"/>`; }).join('');

/* the handout is made when it's asked for */
addEventListener('beforeprint', () => { q('#print').innerHTML = handout(); });
addEventListener('afterprint', () => { q('#print').innerHTML = ''; });

drawAll(); openAt = 0; go(location.hash);
/* the drawers slide open once the page is on screen */
setTimeout(() => { if (showing) return; openAt = 'rest'; setDrawers('rest'); }, calm.matches ? 0 : 500);
pullFigures().then(changed => { if (changed) { useFigures(); drawAll(); showing ? playBeat(beat) : go(location.hash); } });
