/* ===== The printed guide ===== */
function handout() {
  const one = t => `<article><h3>${t.name}</h3><p class="pl">${PLAIN[t.id][0]}</p><table>${WHEN.map((w, m) => `<tr class="${works(t, m) ? 'yes' : ''}"><th>${w}</th><td>${say(t, m)}</td></tr>`).join('')}</table><p><b>Use it for</b> ${t.uses.join('; ')}.</p><p><b>Why it matters</b> ${t.why}</p><p><b>The trade-off</b> ${t.trade}</p><p class="yn">${[['Can you change it?', 'change'], ['Avoids probate?', 'probate'], ['Lowers estate tax?', 'tax']].map(([k, f]) => `<span>${k} <b>${DT[t.id][f][0]}</b></span>`).join('')}</p></article>`;
  const board = k => { const c = stories[k].el.cloneNode(true), was = k === story ? step : 0; stories[k].set(4); c.innerHTML = stories[k].el.innerHTML; stories[k].set(was); c.className = 'board on'; return c.outerHTML; };
  return `<header><p>A.A.I. Research Intelligence</p><h1>The Estate Planning Toolbox</h1><p>Twenty-four tools. Each has its moment.</p></header>${[1, 2, 3].map(l => `<section class="lv"><h2>${LEVEL_TEXT[l][0]}. <em>${LEVEL_TEXT[l][2]}.</em></h2><p class="ld">${LEVEL_TEXT[l][3]}</p><div class="g">${T.filter(t => t.level === l).map(one).join('')}</div></section>`).join('')}
  <section class="lv"><h2>The will comes <em>third.</em></h2><p class="ld">To see who inherits an asset, read down this list. The first line that applies controls it.</p><ol class="r">${RUNGS.map(([n, s, w]) => `<li><b>${n}</b> ${s}. <i>${w}</i></li>`).join('')}</ol></section>
  ${Object.keys(STORY_META).map(k => `<section class="st"><h2>${STORY_META[k]}</h2>${board(k)}<ol>${stories[k].steps.map(s => `<li><h3>${s.h}</h3><p>${s.p}</p></li>`).join('')}</ol></section>`).join('')}
  <section class="end">${q('#legal').innerHTML}</section>`;
}
