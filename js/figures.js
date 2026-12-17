/* =====================================================================
   YEARLY FIGURES: one block, keyed by year.
   This built-in copy always works. When the page opens it also asks the
   shared figures file for anything newer, and redraws if something changed.
   That file is reviewed and updated each December.
   ===================================================================== */
const FIGURES_URL = 'https://devanaire02.github.io/figures/figures.json';
const FIGURES = {
  2026: {
    fedExemption: 15000000, gstExemption: 15000000, annualExclusion: 19000, ilExemption: 4000000, ilSmallEstate: 150000, topRate: 0.40,
    source: 'IRS Rev. Proc. 2025-32; IRS Form 706 instructions; IRC §2631(c); Illinois Attorney General; 755 ILCS 5/25-1', lastVerified: '2026-12-14'
  },
  2027: {
    fedExemption: 15480000, gstExemption: 15480000, annualExclusion: 20000, ilExemption: 4000000, ilSmallEstate: 150000, topRate: 0.40,
    source: 'IRS Rev. Proc. 2026-35; IRS Form 706 instructions; IRC §2631(c); Illinois Attorney General; 755 ILCS 5/25-1', lastVerified: '2026-12-14'
  }
};
/* ===================== end of yearly figures ========================= */

/* The page uses the current year, or the latest earlier year on file. */
let YEAR, F, PCT, CHECKED;
function useFigures() {
  const now = new Date().getFullYear(), years = Object.keys(FIGURES).map(Number).sort((a, b) => a - b);
  YEAR = years.filter(y => y <= now).pop() || years[0];
  F = FIGURES[YEAR];
  PCT = Math.round(F.topRate * 100) + '%';
  CHECKED = new Date(F.lastVerified + 'T12:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}
const M = (n, d) => '$' + (d === undefined ? +(n / 1e6).toFixed(2) : (n / 1e6).toFixed(d)) + 'M';   // $15M, $15.48M, $2.0M
const D = n => '$' + n.toLocaleString('en-US');

/* Take a year from the shared file only if every number is sensible and it was
   checked at least as recently as the copy here. The 40% top rate isn't in the
   shared file, and the Illinois small-estate limit is optional there, so a new year
   carries the latest ones forward. */
const RANGES = { fedExemption: [1e6, 1e8], gstExemption: [1e6, 1e8], annualExclusion: [1e4, 1e5], ilExemption: [1e6, 1e8] };
function mergeFigures(file) {
  let changed = false;
  for (const [year, y] of Object.entries((file && file.years) || {})) {
    const ok = /^20\d\d$/.test(year) && y && /^\d{4}-\d{2}-\d{2}$/.test(y.lastVerified || '') && typeof y.source === 'string'
      && Object.entries(RANGES).every(([k, [lo, hi]]) => Number.isFinite(y[k]) && y[k] >= lo && y[k] <= hi);
    const mine = FIGURES[year];
    if (!ok || (mine && y.lastVerified < mine.lastVerified)) continue;
    const last = mine || FIGURES[Math.max(...Object.keys(FIGURES).map(Number))];
    const next = { topRate: last.topRate, ilSmallEstate: y.ilSmallEstate >= 1e4 && y.ilSmallEstate <= 1e7 ? y.ilSmallEstate : last.ilSmallEstate, source: y.source, lastVerified: y.lastVerified };
    for (const k in RANGES) next[k] = y[k];
    if (!mine || Object.keys(next).some(k => next[k] !== mine[k])) { FIGURES[year] = next; changed = true; }
  }
  return changed;
}
async function pullFigures() {
  try {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 6000);
    const r = await fetch(FIGURES_URL, { signal: stop.signal, cache: 'no-cache' });
    const file = r.ok ? await r.json() : null;
    clearTimeout(timer);
    return mergeFigures(file);
  } catch (e) { return false; }     // blocked or offline: the built-in copy stays
}
useFigures();
