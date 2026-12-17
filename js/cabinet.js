/* ===== The cabinet on the opening page: a solid object with three drawers that slide ===== */
const LEVEL_TAB = { 1: 'foundation', 2: 'core', 3: 'advanced' };
const LEVEL_TEXT = {
  1: ['Foundation', 'For every adult, at any net worth', 'Make your wishes hold', 'For every adult, at any net worth. These decide who inherits, who acts for you and who raises your children. Where one is missing, state law or a court fills the gap.'],
  2: ['Core', 'Control, privacy and protection', 'Add control, privacy and protection', 'For families with a home, young children, a second marriage, a business or an heir who can’t manage money alone. These tools shape how and when people receive.'],
  3: ['Advanced', 'For larger estates, and goals that span generations', 'Move value out of a taxable estate', 'For estates near or above the exemption, or goals that span generations. Each structure gives something up in return: access, control or flexibility.']
};
function buildCabinet(tools) {
  const box = document.getElementById('cabinet');
  box.innerHTML = `<div class="c3"><i class="floor"></i><i class="f back"></i><i class="f left"></i><i class="f right"></i><i class="f lid under"></i><i class="f lid"></i><i class="f base"></i><i class="f rail r0"></i><i class="f rail r1"></i><i class="f rail r2"></i><i class="f rail r3"></i>${[3, 2, 1].map((l, k) => `<a class="dw" data-l="${l}" href="#${LEVEL_TAB[l]}" style="--k:${k}" aria-label="Open the ${LEVEL_TEXT[l][0]} drawer"><i class="f side sl"></i><i class="f side sr"></i><i class="f bed"></i>${tools.filter(t => t.level === l).map((t, i) => `<span class="f file" style="--i:${i};--t:${i % 4}"><b>${t.tab || t.short || t.name}</b></span>`).join('')}<i class="f inner"></i><i class="f topedge"></i><span class="f face"><em>${LEVEL_TEXT[l][0]}</em><u></u></span></a>`).join('')}</div>`;
}
/* which drawer is open: 'rest' leaves all three ajar, 0 shuts them */
function setDrawers(open) { document.querySelectorAll('.dw').forEach(d => { const l = +d.dataset.l; d.style.setProperty('--out', open === 'rest' ? [0, .86, .56, .27][l] : open === l ? .86 : 0); }); }

/* every tool has its own engraved seal, drawn from its place in the set */
function seal(k) { const n = 5 + k % 7, a = .16 + .05 * (k % 4), turns = 9; let o = ''; for (let j = 0; j < turns; j++) { let d = ''; for (let i = 0; i <= 180; i++) { const t = i / 180 * 2 * Math.PI, r = 38 * (1 - a + a * Math.cos(n * t + j / turns * 2 * Math.PI)); d += (i ? 'L' : 'M') + (r * Math.cos(t)).toFixed(1) + ' ' + (r * Math.sin(t)).toFixed(1); } o += `<path d="${d}"/>`; } return `<svg class="seal" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="47"/><circle r="44.5"/>${o}</svg>`; }
