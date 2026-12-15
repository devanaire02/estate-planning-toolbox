/* =====================================================================
   STORYBOOK ENGINE
   makeStory(key, steps, renderSVG)
     steps      five of { rail, h, p, note, kind, more }; more is an optional closing line
     renderSVG  draws the scene once; each part says when it shows (.on),
                where it sits (.at) and how it's colored (.tone), step by step
   ===================================================================== */
const STORY_META = {
  probate: ['Will and probate', 'Level 1'],
  rlt: ['Living trust avoids probate', 'Level 2'],
  ilit: ['ILIT pays the estate bill', 'Level 2'],
  dynasty: ['Dynasty trust, three generations', 'Level 3']
};
const stories = {};
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const SETTLE = 1250;   // ms for a step to finish moving before the next can start

function svgEl(tag, attrs, parent) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

function makeScene() {
  const svg = svgEl('svg', { viewBox: '0 0 900 600', role: 'img' });
  const acts = [];
  const pick = (list, i) => list[Math.min(i, list.length - 1)];
  function part(el) {
    const api = {
      el,
      on(from, to = 9) { acts.push(i => el.classList.toggle('off', i < from || i > to)); return api; },
      at(list) { acts.push(i => { const [x, y] = pick(list, i); el.style.transform = `translate(${x}px,${y}px)`; }); return api; },
      tone(...list) { acts.push(i => { el.dataset.tone = pick(list, i); }); return api; },
      late() { el.classList.add('late'); return api; }
    };
    return api;
  }
  const write = (g, x, y, str, cls = '', anchor = 'start') => { svgEl('text', { x, y, class: cls, 'text-anchor': anchor }, g).textContent = str; };
  const s = {
    svg,
    set(i) { acts.forEach(a => a(i)); },
    text(x, y, str, cls, anchor) { const g = svgEl('g', { class: 'item' }, svg); write(g, x, y, str, cls, anchor); return part(g); },
    /* a box with a name and an optional second line */
    box(x, y, w, h, name, sub, o = {}) {
      const g = svgEl('g', { class: 'item' }, svg);
      svgEl('rect', { width: w, height: h, rx: 5, class: 'face' + (o.dash ? ' dash' : '') }, g);
      const tx = o.center ? w / 2 : 15, an = o.center ? 'middle' : 'start', ty = o.ty || (sub ? h / 2 - 5 : h / 2 + 6);
      if (name) write(g, tx, ty, name, o.cls || 'name', an);
      if (sub) write(g, tx, ty + 22, sub, '', an);
      g.style.transform = `translate(${x}px,${y}px)`;
      return part(g);
    },
    /* an arrow along path d, ending at (x, y) and pointing r, l, u or d */
    arrow(d, x, y, dir, o = {}) {
      const g = svgEl('g', { class: 'item arrow' }, svg);
      svgEl('path', o.dash ? { d, class: 'line dash' } : { d, class: 'line', pathLength: 1, 'stroke-dasharray': 1 }, g);
      if (dir) svgEl('path', { d: 'M0,0 L-13,-7.5 L-13,7.5 Z', class: 'tip', transform: `translate(${x},${y}) rotate(${{ r: 0, d: 90, l: 180, u: 270 }[dir]})` }, g);
      if (o.label) write(g, o.lx, o.ly, o.label, o.cls || 'strong', o.anchor || 'middle');
      return part(g);
    },
    rect(x, y, w, h, cls) { return part(svgEl('rect', { x, y, width: w, height: h, class: 'item grow ' + cls }, svg)); },
    path(d, cls) { return part(svgEl('path', { d, class: 'item ' + cls }, svg)); }
  };
  return s;
}

function makeStory(key, steps, renderSVG) {
  const [title, level] = STORY_META[key];
  document.getElementById('picker').insertAdjacentHTML('beforeend', `<a href="#how-it-works/${key}" data-story="${key}"><span>${level}</span>${title}</a>`);
  const root = document.createElement('div');
  root.className = 'story'; root.id = 'story-' + key;
  root.innerHTML = `
    <div class="book">
      <div class="rail">${steps.map((s, i) => `<button type="button" aria-label="Step ${i + 1}: ${s.rail}"><b>${i + 1}</b><span>${s.rail}</span></button>`).join('')}</div>
      <div class="stage">
        <div class="say">
          <div class="words" aria-live="polite"><div class="eyebrow"></div><h3></h3><p class="body"></p><p class="note"></p><p class="more"></p></div>
          <ol class="print-steps">${steps.map((s, i) => `<li><h3>${i + 1}. ${s.h}</h3><p>${s.p}</p></li>`).join('')}</ol>
          <div class="nav"><button type="button" class="btn back">Back</button><button type="button" class="btn go">Next</button><button type="button" class="btn plain full">Full picture</button></div>
        </div>
        <div class="viz"></div>
      </div>
    </div>`;
  document.getElementById('stories').appendChild(root);
  const $ = q => root.querySelector(q), rail = [...root.querySelectorAll('.rail button')], last = steps.length - 1;
  const scene = makeScene();
  renderSVG(scene);
  $('.viz').appendChild(scene.svg);

  let at = stories[key] ? stories[key].step() : 0, busy = false;   // keep the place if the page redraws
  function words() {
    const s = steps[at];
    $('.words .eyebrow').textContent = `Step ${at + 1} of ${steps.length}`;
    $('.words h3').innerHTML = s.h;
    $('.words .body').innerHTML = s.p;
    $('.note').innerHTML = s.note;
    $('.note').className = 'note ' + (s.kind || '');
    $('.more').innerHTML = s.more || '';
  }
  function paint() {
    scene.set(at);
    scene.svg.setAttribute('aria-label', `${title}, step ${at + 1}: ${steps[at].rail}`);
    rail.forEach((b, i) => { b.classList.toggle('done', i < at); i === at ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    $('.back').disabled = at === 0;
    $('.go').textContent = at === last ? 'Start over' : 'Next';
    $('.full').style.visibility = at === last ? 'hidden' : '';
  }
  function go(i) {
    i = Math.max(0, Math.min(last, i));
    if (busy || i === at) return;
    at = i; paint();
    if (calm.matches) { words(); return; }
    busy = true;
    $('.words').classList.add('swap');
    setTimeout(() => { words(); $('.words').classList.remove('swap'); }, 300);
    setTimeout(() => { busy = false; }, SETTLE);
  }
  function inView() {     // bring the diagram back on screen if most of it is scrolled away
    const r = scene.svg.getBoundingClientRect(), top = document.getElementById('top').offsetHeight;
    const seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, top);
    if (seen < Math.min(r.height, innerHeight - top) * .85) scrollTo({ top: root.getBoundingClientRect().top + scrollY - top - 8, behavior: calm.matches ? 'auto' : 'smooth' });
  }
  const move = i => { go(i); inView(); };
  $('.back').onclick = () => move(at - 1);
  $('.go').onclick = () => move(at === last ? 0 : at + 1);
  $('.full').onclick = () => move(last);
  rail.forEach((b, i) => { b.onclick = () => move(i); });
  words(); paint();
  stories[key] = { root, next: () => move(at + 1), back: () => move(at - 1), full: () => move(last), print: () => scene.set(last), restore: () => scene.set(at), step: () => at };
}
