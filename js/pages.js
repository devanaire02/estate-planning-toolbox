/* ===== What each page shows ===== */
const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
const WHEN = ['While you’re living', 'If you can’t manage', 'After death'];
let T, DT, PLAIN, WORDS;
const load = () => { T = makeTools(); DT = makeDetails(); PLAIN = makePlain(); WORDS = makeWords(); };
const find = id => T.find(t => t.id === id), nm = t => t.short || t.name, toolHash = t => `#${LEVEL_TAB[t.level]}/${t.id}`;
const works = (t, m) => DT[t.id].stages[m][0] !== '-', say = (t, m) => DT[t.id].stages[m].replace(/^-/, '');
const out = (href, text) => `<a class="out" href="${href}" target="_blank" rel="noopener">${text}</a>`;
const deeper = t => DT[t.id].deep ? out(STRATEGIES + DT[t.id].deep, DT[t.id].deepText || 'See it step by step in Estate Tax Strategies') : '';
const whenList = t => `<ul class="when">${WHEN.map((w, m) => `<li class="${works(t, m) ? 'yes' : ''}"><i></i><span>${w}</span><b>${say(t, m)}</b></li>`).join('')}</ul>`;
const answers = t => `<dl class="ans">${[['Can you change it?', 'change'], ['Does it avoid probate?', 'probate'], ['Does it lower estate tax?', 'tax']].map(([k, f]) => { const v = DT[t.id][f]; return `<div><dt>${k}</dt><dd class="${v[0].length > 9 ? 'long' : ''}"><b>${v[0]}</b>${v[1]}</dd></div>`; }).join('')}</dl>`;

/* ---- the toolbox ---- */
function drawToolbox() {
  q('.moments').innerHTML = WHEN.map((w, m) => `<button data-m="${m}" aria-pressed="false"><span>${w}</span><b>${T.filter(t => works(t, m)).length}</b><small>of 24 at work</small></button>`).join('');
  q('.tiers').innerHTML = [3, 2, 1].map(l => `<section class="tier t${l}" data-l="${l}"><div class="well"></div><div class="files">${T.filter(t => t.level === l).map((t, i) => `<a class="sheet" href="${toolHash(t)}" data-id="${t.id}" style="--i:${i}"><span class="paper"><strong>${nm(t)}</strong><span class="txt"></span>${seal(T.indexOf(t))}</span></a>`).join('')}</div><a class="front" href="#${LEVEL_TAB[l]}"><h3>${LEVEL_TEXT[l][0]}</h3><p></p><output></output></a></section>`).join('');
}
function paintToolbox(moment, focus) {
  const box = q('.tiers'); box.className = `tiers${focus ? ' focus f' + focus : moment >= 0 ? ' picked' : ''}`;
  qa('.moments button').forEach((b, k) => { const on = !focus && k === moment; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  qa('.tiers .tier').forEach(e => { const l = +e.dataset.l, mine = l === focus; e.classList.toggle('open', mine);
    e.querySelector('.front').href = mine ? '#overview' : '#' + LEVEL_TAB[l]; e.querySelector('.front p').textContent = LEVEL_TEXT[l][mine ? 3 : 1];
    e.querySelector('output').textContent = !focus && moment >= 0 ? `${T.filter(t => t.level === l && works(t, moment)).length} of 8 at work` : mine ? 'Close the drawer' : 'Open'; });
  qa('.tiers .sheet').forEach(e => { const t = find(e.dataset.id), up = focus ? t.level === focus : moment >= 0 && works(t, moment);
    e.classList.toggle('yes', up); e.classList.toggle('no', focus ? !up : moment >= 0 && !up); e.querySelector('.txt').textContent = focus ? t.line : moment >= 0 ? say(t, moment) : ''; });
}

/* ---- one tool ---- */
function drawTool(t, back) {
  const d = DT[t.id], same = T.filter(x => x.level === t.level);
  q('#doc').innerHTML = `<div class="hold"><button class="back" data-back><i></i>${back}</button><article class="big"><p class="where">${LEVELS[t.level]}, ${same.indexOf(t) + 1} of 8</p><h2>${t.name}</h2><p class="line">${PLAIN[t.id][0]}</p>${seal(T.indexOf(t))}<dl><div><dt>What it does</dt><dd>${t.line}</dd></div><div><dt>Use it for</dt><dd>${t.uses.join('. ')}.</dd></div></dl></article></div>
    <div class="mid">${whenList(t)}<section><h3>How it works</h3><ol class="steps">${d.steps.map((s, i) => `<li><b>${i + 1}</b>${s}</li>`).join('')}</ol></section><section class="eg"><h3>For example</h3><p>${d.example}</p></section><div class="two"><section><h4>Why it matters</h4><p>${t.why}</p></section><section><h4>The trade-off</h4><p>${t.trade}</p></section></div></div>
    <aside class="side">${answers(t)}<section class="ask"><h3>Ask your estate attorney</h3><ul>${d.ask.map(a => `<li>${a}</li>`).join('')}</ul></section><p class="more">${t.story ? `<a class="gold" href="#how-it-works/${t.story}">Walk through it, step by step</a>` : ''}${deeper(t)}<span>Works alongside ${d.pairs.map(i => `<a href="${toolHash(find(i))}" data-swap>${nm(find(i))}</a>`).join(', ')}</span></p></aside>
    <nav class="strip" aria-label="${LEVELS[t.level]}">${same.map(x => `<a href="${toolHash(x)}" data-swap class="${x === t ? 'on' : ''}"${x === t ? ' aria-current="page"' : ''}>${nm(x)}</a>`).join('')}</nav>`;
}

/* ---- your questions ---- */
function drawQuestions(k) {
  const tools = QUESTIONS[k][2].map(find);
  q('#qlist').innerHTML = QUESTIONS.map(([id, text], i) => `<li><a href="#your-questions/${id}" data-swap class="${i === k ? 'on' : ''}"${i === k ? ' aria-current="true"' : ''}>${text}</a></li>`).join('');
  q('#qfiles').innerHTML = `<div class="well"></div><div class="files" style="--n:${tools.length}">${tools.map((t, i) => `<a class="sheet yes" href="${toolHash(t)}" data-id="${t.id}" style="--i:${i}"><span class="paper"><strong>${nm(t)}</strong><span class="txt">${PLAIN[t.id][0]}</span>${seal(T.indexOf(t))}<small>${LEVELS[t.level]}</small></span></a>`).join('')}</div><div class="front"><h3>${QUESTIONS[k][1]}</h3></div>`;
}

/* ---- who inherits ---- */
function drawInherit() {
  q('#rungs').innerHTML = RUNGS.map(([n, s, w], i) => `<li class="${i > 1 ? 'court' : ''}" data-r="${i}"><b>${i + 1}</b><div><h3>${n}</h3><p>${s}</p></div><span>${w}</span><em></em></li>`).join('') + '<div class="slip drop off"><b></b><span></span></div>';
  q('#drops').innerHTML = DROPS.map(([n, s], i) => `<button data-d="${i}" aria-pressed="false"><b>${n}</b><span>${s}</span></button>`).join('');
}
const SKIP = ['No form on file', 'No joint owner or trust', 'No valid will'];
function paintInherit(k) {
  qa('#drops button').forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k); });
  qa('#rungs li').forEach((e, i) => { e.className = `${i > 1 ? 'court' : ''}${k < 0 ? '' : i < k ? ' past' : i === k ? ' stop' : ' rest'}`; e.querySelector('em').textContent = k >= 0 && i < k ? SKIP[i] : ''; });
  const s = q('.drop'); s.classList.toggle('off', k < 0); s.style.top = k < 0 ? '-12%' : `calc(${k * 25}% + 12.5% - 2.4rem)`;
  if (k >= 0) s.innerHTML = `<b>${DROPS[k][0]}</b><span>${DROPS[k][1]}</span>`;
  q('#verdict').innerHTML = (k < 0 ? '<h2>The will comes <em>third.</em></h2><p>To see who inherits an asset, read down this list. The first line that applies controls it, so a form filled out years ago can override the will.</p>' : `<h2>${DROPS[k][2]}</h2><p>${DROPS[k][3]}</p>`) + '<p class="way"><a href="#how-it-works/probate">Walk through the two paths</a></p>';
}

/* ---- the walk-throughs ---- */
function drawWalkNav(key) { q('#picker').innerHTML = Object.keys(STORY_META).map(k => `<a href="#how-it-works/${k}" data-swap class="${k === key ? 'on' : ''}"${k === key ? ' aria-current="page"' : ''}>${STORY_META[k]}</a>`).join(''); }
function paintWalk(key, n) {
  const st = stories[key], s = st.steps[n], last = st.steps.length - 1;
  qa('#boards .board').forEach(e => e.classList.toggle('on', e === st.el)); st.set(n);
  q('#say').innerHTML = `<button class="back" data-back hidden><i></i><span></span></button><p class="n">${STORY_META[key]}, step ${n + 1} of ${last + 1}</p><h2>${s.h}</h2><p>${s.p}</p>${s.fact ? `<p class="fact">${s.fact[0]}<small>${s.fact[1]}</small></p>` : ''}<p class="note">${s.note}</p>${s.more ? `<p class="note">${s.more}</p>` : ''}<nav><ol>${st.steps.map((x, i) => `<li><button data-step="${i}" class="${i === n ? 'on' : ''}" aria-label="Step ${i + 1}: ${x.rail}">${i + 1}</button></li>`).join('')}</ol><button class="line" data-go="-1"${n ? '' : ' disabled'}>Back</button><button class="solid" data-go="1"${n < last ? '' : ' disabled'}>Next</button></nav>`;
}

/* ---- all 24, and its drawer ---- */
function drawTable() {
  q('#grid').innerHTML = `<colgroup><col style="width:11%"><col style="width:17%"><col style="width:18.5%"><col style="width:18.5%"><col style="width:18.5%"><col><col></colgroup><thead><tr><th></th><th scope="col">Tool</th>${WHEN.map(w => `<th scope="col">${w}</th>`).join('')}<th scope="col">Avoids probate?</th><th scope="col">Lowers estate tax?</th></tr></thead><tbody>${[1, 2, 3].map(l => T.filter(t => t.level === l).map((t, i) => `<tr data-id="${t.id}">${i ? '' : `<th scope="rowgroup" rowspan="8">${LEVELS[l]}</th>`}<td class="name"><a href="#side-by-side/${t.id}" data-peek>${nm(t)}</a></td>${WHEN.map((w, m) => `<td class="m ${works(t, m) ? 'yes' : 'no'}"><span>${say(t, m)}</span></td>`).join('')}<td>${DT[t.id].probate[0]}</td><td>${DT[t.id].tax[0]}</td></tr>`).join('')).join('')}</tbody>`;
}
function paintPeek(t) {
  const p = q('#peek'); p.classList.toggle('open', !!t); p.inert = !t; qa('#grid tr').forEach(r => r.classList.toggle('on', !!t && r.dataset.id === t.id)); if (!t) return;
  const d = DT[t.id], i = T.indexOf(t);
  p.innerHTML = `<header><button class="back" data-close><i></i>Close</button><h2>${t.name}</h2></header><div class="in"><p class="plain">${PLAIN[t.id][0]}</p>${whenList(t)}<section class="eg"><h3>For example</h3><p>${d.example}</p></section>
    <dl class="pairs"><div><dt>Often used by or for</dt><dd>${t.best}</dd></div><div><dt>Keep in mind</dt><dd>${t.caveat}</dd></div></dl>
    <dl class="quick">${[['Can you change it?', 'change'], ['Avoids probate?', 'probate'], ['Lowers estate tax?', 'tax']].map(([k, f]) => `<div><dt>${k}</dt><dd><b>${d[f][0]}</b></dd></div>`).join('')}</dl>
    <section class="words"><h3>${PLAIN[t.id].length > 2 ? 'Words to know' : 'A word to know'}</h3><dl>${PLAIN[t.id].slice(1).map(w => `<div><dt>${WORDS[w][0]}</dt><dd>${WORDS[w][1]}</dd></div>`).join('')}</dl></section></div>
    <footer><a class="solid" href="${toolHash(t)}">Open the full page</a>${t.story ? `<a class="line" href="#how-it-works/${t.story}">Walk through it</a>` : ''}<span><button data-peek-by="-1" aria-label="Previous tool"${i ? '' : ' disabled'}>↑</button><button data-peek-by="1" aria-label="Next tool"${i < 23 ? '' : ' disabled'}>↓</button></span></footer>`;
}

/* ---- figures, used on two pages ---- */
function drawFigures() {
  const text = { fed: M(F.fedExemption), fedCouple: M(2 * F.fedExemption), il: M(F.ilExemption), rate: PCT, year: YEAR, source: `${YEAR} figures, last checked ${CHECKED}.`,
    sourceLong: `${YEAR} figures: federal estate, gift and GST exemption ${D(F.fedExemption)} per person; top rate ${PCT}; annual gift exclusion ${D(F.annualExclusion)} per recipient; Illinois estate tax threshold ${D(F.ilExemption)}. Sources: ${F.source}. Last checked ${CHECKED}.` };
  qa('[data-fig]').forEach(e => { e.textContent = text[e.dataset.fig]; });
}
