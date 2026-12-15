/* ===== The tool drawer: opens from a tile, steps through the level with ← and → ===== */
const LEVEL_TAB = { 1: 'foundation', 2: 'core', 3: 'advanced' };
const toolHash = t => `#${LEVEL_TAB[t.level]}/${t.id}`;
const drawer = document.getElementById('drawer'), veil = document.getElementById('veil');
let shown = null;      // id of the tool on show, or null

function drawerHTML(t, tools) {
  const d = makeDetails()[t.id], set = tools.filter(x => x.level === t.level), i = set.indexOf(t), prev = set[i - 1], next = set[i + 1];
  const name = x => x.short || x.name;
  const fact = (q, [a, more]) => `<div><dt>${q}</dt><dd>${a}</dd><p>${more}</p></div>`;
  const deeper = t.story ? `<a class="btn go" href="#how-it-works/${t.story}">Walk through it, step by step</a>`
    : d.deep ? `<a class="out" href="${STRATEGIES}${d.deep}" target="_blank" rel="noopener">${d.deepText || 'See it step by step in Estate Tax Strategies'}</a>` : '';
  return `
    <div class="dr-bar"><span>Level ${t.level} · ${LEVELS[t.level]}</span><span>${i + 1} of ${set.length}</span><a href="#${LEVEL_TAB[t.level]}" class="dr-close" aria-label="Close">Close</a></div>
    <div class="dr-body" tabindex="-1">
      <h2 id="drawer-title">${t.name}</h2>
      <p class="lead">${t.line}</p>
      <ol class="stages">${['While you’re living', 'If you can’t manage', 'After death'].map((label, k) => {
        const off = d.stages[k][0] === '-';
        return `<li class="${off ? 'idle' : 'on'}"><span>${label}</span><b>${off ? d.stages[k].slice(1) : d.stages[k]}</b></li>`; }).join('')}</ol>
      <dl class="facts">${fact('Can you change it?', d.change)}${fact('Does it avoid probate?', d.probate)}${fact('Does it lower estate tax?', d.tax)}</dl>
      <div class="dr-two">
        <section><h3>How it works</h3><ol class="dr-steps">${d.steps.map(s => `<li>${s}</li>`).join('')}</ol></section>
        <section><h3>Ask your estate attorney</h3><ul class="dr-ask">${d.ask.map(s => `<li>${s}</li>`).join('')}</ul></section>
      </div>
      <section class="dr-ex"><h3>For example</h3><p>${d.example}</p></section>
      <section class="dr-pairs"><h3>Works alongside</h3><div>${d.pairs.map(id => { const x = tools.find(y => y.id === id); return `<a href="${toolHash(x)}">${name(x)}</a>`; }).join('')}</div></section>
    </div>
    <div class="dr-nav">
      ${prev ? `<a class="btn" href="${toolHash(prev)}">Back</a>` : ''}${next ? `<a class="btn" href="${toolHash(next)}">Next: ${name(next)}</a>` : ''}
      ${deeper}
    </div>`;
}

/* Show the tool with this id, or close the drawer when there is none */
function syncDrawer(id) {
  const tools = makeTools(), t = tools.find(x => x.id === id), was = shown;
  shown = t ? id : null;
  drawer.classList.toggle('open', !!t); veil.classList.toggle('open', !!t);
  drawer.inert = !t;
  document.querySelector('main').inert = !!t;
  document.querySelectorAll('.card').forEach(c => c.classList.toggle('picked', c.dataset.tool === shown));
  if (t) {
    drawer.innerHTML = drawerHTML(t, tools);
    if (was && was !== id) { const b = drawer.querySelector('.dr-body'); b.classList.add('swap'); b.offsetWidth; b.classList.remove('swap'); }
    if (was !== id) drawer.querySelector('.dr-body').focus({ preventScroll: true });
  } else if (was) {
    const card = document.querySelector(`.card[data-tool="${was}"] h3 a`);
    if (card) card.focus({ preventScroll: true });
  }
}
function stepTool(by) {
  const tools = makeTools(), t = tools.find(x => x.id === shown), set = tools.filter(x => x.level === t.level), n = set[set.indexOf(t) + by];
  if (n) visit(toolHash(n));
}
