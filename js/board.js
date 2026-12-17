/* ===== Walk-through pictures =====
   makeStory(key, steps, draw): draw(b) places each piece once and lists where it sits at every step.
   A place is [left, top, width, height] in percent of the board, or 0 when the piece isn't showing. The last one repeats. */
const STORY_META = { probate: 'Will and probate', rlt: 'Living trust avoids probate', ilit: 'ILIT pays the estate bill', dynasty: 'Dynasty trust, three generations' };
const stories = {};
const nth = (list, i) => Array.isArray(list) ? list[Math.min(i, list.length - 1)] : list;
function makeBoard() {
  const el = document.createElement('div'), acts = []; el.className = 'board'; el.setAttribute('role', 'img');
  function put(kind, html, places, cls = '') {
    const e = document.createElement('div'); el.append(e); let last = '', first = places.find(Boolean);
    acts.push(i => { const p = nth(places, i) || 0, h = nth(html, i), c = nth(cls, i) || '', q = p || last || first;
      e.className = `${kind} ${c}${p ? '' : ' off'}`; if (p || !e.style.left) { e.style.left = q[0] + '%'; e.style.top = q[1] + '%'; e.style.width = q[2] + '%'; e.style.height = q[3] ? q[3] + '%' : ''; last = q; }
      if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } });
    return e;
  }
  const join = (name, sub, f) => Array.isArray(name) || Array.isArray(sub) ? [0, 1, 2, 3, 4].map(i => f(nth(name, i), nth(sub, i))) : f(name, sub);
  return { el, set(i) { acts.forEach(a => a(i)); },
    lab: (t, places, cls) => put('lab', t, places, cls),
    slip: (n, s, places, cls) => put('slip', join(n, s, (n, s) => `<b>${n}</b><span>${s}</span>`), places, cls),
    box: (n, s, places, cls) => put('plate', join(n, s, (n, s) => `<h3>${n}</h3><p>${s}</p>`), places, cls),
    tray: (n, s, places, cls, more = '') => put('tray', join(n, s, (n, s) => `<h3>${n}</h3>${s ? `<p>${s}</p>` : ''}${more}`), places, cls),
    bar: (t, places, cls) => put('blk', `<b>${t}</b>`, places, cls),
    arrow(dir, x, y, len, label, from, to, side = '') { const up = dir === 'u' || dir === 'd', top = dir === 'u' ? y - len : y, left = dir === 'l' ? x - len : x;
      return put(`arrow ${dir} ${side}`, `<i></i><span>${label}</span>`, [...Array(from).fill(0), ...Array(to - from + 1).fill(up ? [left, top, 0, len] : [left, top, len, 0]), 0]); } };
}
function makeStory(key, steps, draw) {
  const b = makeBoard(); draw(b); document.getElementById('boards').append(b.el); b.el.dataset.story = key;
  stories[key] = { steps, el: b.el, set(i) { b.set(i); b.el.setAttribute('aria-label', `${STORY_META[key]}, step ${i + 1}: ${steps[i].rail}`); } };
  stories[key].set(0);
}
