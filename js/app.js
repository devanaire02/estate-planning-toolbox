/* =====================================================================
   DRAW THE PAGE (again, if newer yearly figures arrive)
   ===================================================================== */
const shortName = t => t.short || t.name;

function drawPage() {
  const words = {
    fed: M(F.fedExemption), fedCouple: M(2 * F.fedExemption), il: M(F.ilExemption), rate: PCT, year: YEAR,
    source: `${YEAR} figures, last checked ${CHECKED}.`,
    sourceLong: `${YEAR} figures: federal estate, gift and GST exemption ${D(F.fedExemption)} per person; top rate ${PCT}; annual gift exclusion ${D(F.annualExclusion)} per recipient; Illinois estate tax threshold ${D(F.ilExemption)}. Sources: ${F.source}. Last checked ${CHECKED}.`
  };
  document.querySelectorAll('[data-fig]').forEach(el => { el.textContent = words[el.dataset.fig]; });

  const tools = makeTools();
  for (const n of [1, 2, 3]) {
    const set = tools.filter(t => t.level === n);
    document.querySelector(`[data-tools="${n}"]`).textContent = set.map(t => shortName(t).replace(/ /g, '\u00a0')).join(', ');
    document.querySelector(`[data-cards="${n}"]`).innerHTML = set.map(t => `
      <article class="card">
        <div class="card-top"><h3>${t.name}</h3><p>${t.line}</p></div>
        <div class="card-uses"><span class="label">Use it for</span><ul>${t.uses.map(u => `<li>${u}</li>`).join('')}</ul>${t.story ? `<a class="textlink" href="#how-it-works/${t.story}">See how it works</a>` : ''}</div>
        <div class="card-why"><span class="label">Why it matters</span>${t.why}</div>
        <div class="card-trade"><span class="label">Trade-off</span>${t.trade}</div>
      </article>`).join('');
  }
  document.getElementById('compare').innerHTML = tools.map((t, i) => `
    <tr${i && tools[i - 1].level !== t.level ? ' class="first"' : ''}><td>${shortName(t)}</td><td><span class="lvl l${t.level}">${LEVELS[t.level]}</span></td><td>${t.does}</td><td>${t.best}</td><td>${t.caveat}</td></tr>`).join('');

  document.getElementById('picker').innerHTML = document.getElementById('stories').innerHTML = '';
  drawStories();
}

/* =====================================================================
   TABS, LINKS AND KEYS
   ===================================================================== */
const topBar = document.getElementById('top');
const measure = () => document.documentElement.style.setProperty('--top', topBar.offsetHeight + 'px');
new ResizeObserver(measure).observe(topBar); measure();

let tab = '', story = 'probate';
function go(hash) {
  const [t, sub] = (hash || '').replace('#', '').split('/');
  const next = document.getElementById('panel-' + t) ? t : 'overview';
  if (stories[sub]) story = sub;
  const changed = next !== tab;
  tab = next;
  show();
  if (changed) scrollTo(0, 0);
}
function show() {
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + tab));
  document.querySelectorAll('.tabs a').forEach(a => a.getAttribute('href') === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.querySelectorAll('#picker a').forEach(a => a.dataset.story === story ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  for (const k in stories) stories[k].root.classList.toggle('active', k === story);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault();
    go(a.getAttribute('href'));
    try { history.pushState(null, '', a.getAttribute('href')); } catch (err) { /* some previews block history */ }
  }
  const hit = e.target.closest('a,button');
  if (hit && e.detail > 0) hit.blur();      // after a mouse click, leave the keys free for stepping
});
addEventListener('popstate', () => go(location.hash));
addEventListener('hashchange', () => go(location.hash));

/* Presenter keys, only while a walk-through is open: → Space PageDown / ← PageUp / F for the full picture */
addEventListener('keydown', e => {
  if (tab !== 'how-it-works' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ' && document.activeElement.closest('button')) return;
  const act = { ArrowRight: 'next', PageDown: 'next', ' ': 'next', ArrowLeft: 'back', PageUp: 'back', f: 'full', F: 'full' }[e.key];
  if (act) { e.preventDefault(); if (!e.repeat) stories[story][act](); }
});

/* Print every walk-through fully drawn, then put the screen back */
addEventListener('beforeprint', () => { for (const k in stories) stories[k].print(); });
addEventListener('afterprint', () => { for (const k in stories) stories[k].restore(); });

drawPage();
go(location.hash);
pullFigures().then(changed => { if (changed) { useFigures(); drawPage(); show(); } });
