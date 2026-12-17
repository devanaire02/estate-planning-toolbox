// Checks the page in a real browser. Usage: node tests/check.mjs [url] [--shots folder]
// With no url it opens the local index.html. Uses a globally installed Playwright.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
const { chromium } = createRequire(path.join(execSync('npm root -g').toString().trim(), 'x.js'))('playwright');

const args = process.argv.slice(2), si = args.indexOf('--shots');
const shots = si >= 0 ? args.splice(si, 2)[1] : null;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = args[0] || pathToFileURL(path.join(root, 'index.html')).href;
let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || !detail ? '' : '  ->  ' + detail}`); };
const PAGES = { '': 'opening', '#overview': 'box', '#foundation': 'box', '#core': 'box', '#advanced': 'box', '#your-questions': 'your-questions', '#who-inherits': 'who-inherits', '#how-it-works': 'how-it-works', '#side-by-side': 'side-by-side', '#core/ilit': 'doc', '#foundation/will': 'doc', '#how-it-works/ilit': 'how-it-works' };
const STORIES = ['probate', 'rlt', 'ilit', 'dynasty'];

const browser = await chromium.launch();
async function open({ size = [1720, 1440], block, feed, now, hash = '' } = {}) {
  const page = await browser.newPage({ viewport: { width: size[0], height: size[1] } });
  page.errors = []; page.asked = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|ERR_INTERNET|Failed to load resource/.test(m.text())) page.errors.push(m.text()); });
  page.on('request', r => { if (/^http/.test(r.url())) page.asked.push(r.url()); });
  if (now) await page.clock.setFixedTime(new Date(now));
  if (block) await page.route(/^https?:/, r => r.request().url().startsWith(url.split('#')[0].replace(/index\.html$/, '')) ? r.continue() : r.abort());
  if (feed) await page.route(/figures\.json/, r => r.fulfill({ json: feed, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto(url + hash, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  return page;
}

const on = p => p.evaluate(() => document.querySelector('.page.on').id);
const hit = async (p, sel, dx = .5, dy = .5) => { const b = await (await p.waitForSelector(sel)).boundingBox(); await p.mouse.click(b.x + b.width * dx, b.y + b.height * dy); };   // a real click, so anything covering the target shows up
const key = async (p, k, wait = 1150) => { await p.keyboard.press(k); await p.waitForTimeout(wait); };

/* --- every address, old and new --- */
for (const [hash, want] of Object.entries(PAGES)) { const p = await open({ hash, block: true }); const got = await on(p); check(`${hash || 'no hash'} opens ${want}`, got === want && !p.errors.length, got + ' ' + p.errors.join()); await p.close(); }

/* --- the cabinet, and the way back --- */
let p = await open(); await p.waitForTimeout(1600);
await hit(p, '.dw[data-l="2"] .face em'); await p.waitForTimeout(1200);
check('clicking a drawer on the opening page opens it', p.url().endsWith('#core') && await p.$eval('.tier.t2', e => e.classList.contains('open')));
await key(p, 'ArrowLeft'); check('← goes back to the opening', await on(p) === 'opening');
await key(p, 'ArrowRight'); check('→ goes on to the toolbox', await on(p) === 'box');
await hit(p, '.moments button:nth-child(2)'); await p.waitForTimeout(1300);
check('a life stage raises the tools that work then', await p.evaluate(() => document.querySelectorAll('.tiers .sheet.yes').length === T.filter(t => works(t, 1)).length && document.querySelectorAll('.tiers .sheet.no').length === T.filter(t => !works(t, 1)).length));
const moment = () => p.evaluate(() => moment);
await hit(p, '.tiers .sheet[data-id="poa"]', .5, .3); await p.waitForTimeout(1200);
check('clicking a file opens its page', await on(p) === 'doc' && (await p.textContent('.big h2')) === 'Durable power of attorney');
await key(p, 'ArrowLeft'); check('← returns to the drawer, with the life stage still picked', await on(p) === 'box' && await moment() === 1);
await hit(p, '.tiers .sheet[data-id="poa"]', .5, .3); await p.waitForTimeout(1200); await key(p, 'ArrowRight'); await key(p, 'ArrowRight');
const third = await p.textContent('.big h2'); await key(p, 'PageUp');
check('→ shows the next tool, and one ← still goes straight back', third === 'Beneficiary designations' && await on(p) === 'box' && await moment() === 1, third);
await hit(p, '.tiers .sheet[data-id="rlt"]', .5, .3); await p.waitForTimeout(1200); await hit(p, '.strip a:nth-child(3)'); await p.waitForTimeout(400); await hit(p, '.hold .back'); await p.waitForTimeout(700);
check('the Back button does the same', await on(p) === 'box');
await hit(p, '.tiers .sheet[data-id="ilit"]', .5, .3); await p.waitForTimeout(1200); await hit(p, '.more .gold'); await p.waitForTimeout(900);
check('a tool leads to its walk-through', p.url().endsWith('#how-it-works/ilit')); await key(p, 'ArrowLeft'); const b1 = await on(p); await key(p, 'ArrowLeft');
check('← from there returns to the tool, then the toolbox', b1 === 'doc' && await on(p) === 'box', b1);
await p.goBack(); await p.waitForTimeout(400); check('the browser’s own Back works too', await on(p) === 'opening');

/* --- questions, who inherits --- */
await p.click('.tabs a[href="#your-questions"]'); await p.waitForTimeout(500);
for (let i = 0; i < 6; i++) { await p.click(`#qlist li:nth-child(${i + 1}) a`); const n = await p.evaluate(i => document.querySelectorAll('#qfiles .sheet').length === QUESTIONS[i][2].length, i); if (!n) check(`question ${i + 1}`, false); }
await p.waitForTimeout(900); await hit(p, '#qfiles .sheet', .5, .2); await p.waitForTimeout(1000); const q1 = await on(p); await key(p, 'ArrowLeft');
check('a question’s tool opens, and ← comes back to the same question', q1 === 'doc' && await on(p) === 'your-questions' && await p.evaluate(() => ask === 5));
await p.click('.tabs a[href="#who-inherits"]'); await p.waitForTimeout(500); const heads = [];
for (let i = 0; i < 4; i++) { await key(p, 'ArrowRight'); heads.push(await p.evaluate(() => [...document.querySelectorAll('#rungs li')].findIndex(e => e.classList.contains('stop')) + ':' + (() => { const d = document.querySelector('.drop').getBoundingClientRect(), s = document.querySelector('#rungs .stop').getBoundingClientRect(); return d.top > s.top && d.bottom < s.bottom; })())); }
check('each asset lands on the line that decides it', heads.join() === '0:true,1:true,2:true,3:true', heads.join());

/* --- all 24, and the drawer --- */
await p.click('.tabs a[href="#side-by-side"]'); await p.waitForTimeout(600);
check('24 rows', (await p.$$eval('#grid tbody tr', e => e.length)) === 24);
const isOpen = () => p.$eval('#peek', e => e.classList.contains('open') && getComputedStyle(e).visibility === 'visible'), title = () => p.textContent('#peek h2');
await hit(p, '#grid tr[data-id="slat"] td:nth-child(3)'); await p.waitForTimeout(900);
check('clicking a row slides its drawer in and keeps the table', await isOpen() && await on(p) === 'side-by-side' && (await title()) === 'Spousal lifetime access trust');
await hit(p, '#grid tr[data-id="will"] .name'); await p.waitForTimeout(700); check('another row swaps it', (await title()) === 'Will');
await key(p, 'ArrowDown', 300); const dn = await title(); await key(p, 'ArrowUp', 300); check('↓ and ↑ move through the list', dn === 'Durable power of attorney' && (await title()) === 'Will');
await key(p, 'ArrowLeft', 900); check('← closes the drawer and stays on the table', !(await isOpen()) && await on(p) === 'side-by-side');
await hit(p, '#grid tr[data-id="grat"] .name'); await p.waitForTimeout(800); await hit(p, '#peek footer .solid'); await p.waitForTimeout(900); const full = await on(p); await key(p, 'ArrowLeft', 900);
check('the full page opens from the drawer, and ← returns to the drawer', full === 'doc' && await isOpen() && (await title()) === 'Grantor retained annuity trust');
await hit(p, '#side-by-side h1', .2); await p.waitForTimeout(800); check('clicking beside the drawer closes it', !(await isOpen()));
await hit(p, '#grid tr[data-id="dapt"] .name'); await p.waitForTimeout(800); await key(p, 'Escape', 800); check('Esc closes it', !(await isOpen()));

/* --- the walk-throughs --- */
const step = () => p.evaluate(() => step + 1);
for (const s of STORIES) {
  await p.evaluate(h => visit(h), '#how-it-works/' + s); await p.waitForTimeout(500); const seen = new Set([await p.textContent('#say h2')]);
  for (let i = 2; i <= 5; i++) { await hit(p, '#say [data-go="1"]'); await p.waitForTimeout(1150); seen.add(await p.textContent('#say h2')); }
  check(`${s}: five steps, new words each time`, await step() === 5 && seen.size === 5);
  await key(p, 'ArrowRight'); check(`${s}: → stops at step 5`, await step() === 5);
}
await p.evaluate(() => visit('#how-it-works/probate')); await p.waitForTimeout(1100); const seq = [];
for (const k of ['Space', 'PageDown', 'ArrowRight', 'PageUp', 'ArrowLeft', 'f']) { await key(p, k); seq.push(await step()); }
check('keys: Space, PgDn, →, PgUp, ←, F', seq.join() === '2,3,4,3,2,5', seq.join());
await hit(p, '#say ol li:first-child button'); await p.waitForTimeout(1150); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1200);
check('a second press waits for the step to settle', await step() === 2);

/* --- Present --- */
await p.evaluate(() => visit('#opening')); await p.waitForTimeout(500); await hit(p, '#present'); await p.waitForTimeout(1200);
const total = await p.evaluate(() => BEATS.length), seenAt = [];
for (let i = 0; i < total; i++) { seenAt.push(await p.evaluate(() => [beat, document.querySelector('.page.on').id, document.querySelector('header').offsetHeight].join(':'))); if (i < total - 1) await key(p, 'PageDown', 1100); }
check(`Present steps through all ${total} beats, without the tabs`, seenAt.every((x, i) => x.startsWith(i + ':') && x.endsWith(':0')), seenAt.join(' '));
for (let i = 1; i < total; i++) await key(p, 'PageUp', 1020); check('and all the way back', await p.evaluate(() => beat) === 0);
await hit(p, '#parts button:nth-child(2)'); await p.waitForTimeout(1100); await key(p, 'ArrowRight'); await hit(p, '.tiers .sheet.yes', .5, .3); await p.waitForTimeout(1000); const o1 = await on(p); await key(p, 'ArrowLeft');
check('a tool opened while presenting returns to the same beat', o1 === 'doc' && await on(p) === 'box' && await p.evaluate(() => beat) === 5);
await hit(p, '#parts button:last-child'); await p.waitForTimeout(1100); await hit(p, '#grid tr[data-id="will"] .name'); await p.waitForTimeout(800); const o2 = await isOpen(); await key(p, 'ArrowLeft', 800);
check('the drawer works while presenting', o2 && !(await isOpen()));
await key(p, 'Escape', 700); check('Esc leaves Present', await p.evaluate(() => !document.body.classList.contains('presenting')) && await on(p) === 'side-by-side');

/* --- words --- */
check('no errors', !p.errors.length, p.errors.join(' | '));
const outside = p.asked.filter(u => !/devanaire02\.github\.io/.test(u)); check('no outside requests beyond the figures', !outside.length, outside.join(' '));
const list = path.join(root, 'tests', 'words.local.txt');
const words = ['localStorage', 'this browser', ...(existsSync(list) ? readFileSync(list, 'utf8').split('\n').map(w => w.trim()).filter(Boolean) : [])];
const said = await p.evaluate(() => JSON.stringify([makeTools(), makeDetails(), makePlain(), makeWords(), QUESTIONS, RUNGS, DROPS, LEVEL_TEXT, Object.values(stories).map(s => s.steps)]) + document.documentElement.textContent);
const found = words.filter(w => new RegExp(`\\b${w}\\b`, 'i').test(said)); check(`none of ${words.length} unwanted words`, !found.length, found.join(', '));
const clean = await p.evaluate(() => JSON.stringify([makeDetails(), makePlain(), makeWords(), LEVEL_TEXT]) ); check('wording is clean', !/\b(needs?|undefined|NaN)\b/.test(clean), (/.{30}\b(needs?|undefined|NaN)\b.{20}/.exec(clean) || [])[0]);
const bad = await p.evaluate(() => { const D = makeDetails(), T = makeTools(), P = makePlain(), W = makeWords(), ids = T.map(t => t.id); return T.filter(t => { const x = D[t.id]; return !x || !P[t.id] || P[t.id].length < 2 || !P[t.id].slice(1).every(w => W[w]) || x.stages.length !== 3 || x.steps.length !== 3 || x.ask.length !== 3 || !x.example || !x.pairs.every(i => ids.includes(i) && i !== t.id); }).map(t => t.id); });
check('all 24 tools are complete', !bad.length, bad.join());
check('nothing saved in the browser', (await p.evaluate(() => localStorage.length)) === 0); await p.close();

/* --- figures: built-in copy when blocked, newer copy when offered, bad data ignored --- */
const year = (o = {}) => ({ fedExemption: 15000000, gstExemption: 15000000, annualExclusion: 19000, ilExemption: 4000000, source: 'Test source', lastVerified: '2099-01-01', ...o });
const IN2026 = '2026-12-20T12:00:00', fig = q => p.$eval(`[data-fig="${q}"]`, e => e.textContent);
p = await open({ block: true, now: IN2026 });
check('fonts and figures blocked: page still works', (await fig('fed')) === '$15M' && !p.errors.length, p.errors.join(' | ')); await p.close();
p = await open({ now: IN2026, feed: { years: { 2026: year({ ilExemption: 6000000 }) } } });
check('newer figure redraws the page', (await fig('il')) === '$6M' && (await p.evaluate(() => JSON.stringify(T))).includes('above $6M')); await p.close();
const small = () => p.evaluate(() => makeDetails().pourover.example);
p = await open({ now: IN2026, feed: { years: { 2026: year({ ilSmallEstate: 500000 }) } } });
check('Illinois small-estate limit updates from the shared file', /up to \$500,000 in Illinois/.test(await small()) && /\$600,000 brokerage/.test(await small())); await p.close();
p = await open({ now: IN2026, feed: { years: { 2026: year() } } });
check('and keeps the built-in one when the file has none', /up to \$150,000 in Illinois/.test(await small())); await p.close();
p = await open({ now: IN2026, feed: { years: { 2026: year({ fedExemption: 'lots' }) } } });
check('bad figure ignored', (await fig('fed')) === '$15M'); await p.close();
p = await open({ now: '2027-01-02T12:00:00', block: true });
check('January 2027 switches to 2027', (await fig('fed')) === '$15.48M' && (await fig('year')) === '2027'); await p.close();
p = await open({ now: '2028-01-02T12:00:00', feed: { years: { 2028: year({ fedExemption: 16000000 }) } } });
check('a new year from the shared file is used', (await fig('fed')) === '$16M' && (await fig('rate')) === '40%'); await p.close();

/* --- fit: nothing is cut off or overlaps, on every page and for every tool --- */
for (const size of [[1918, 1430], [1720, 1440], [1920, 1080], [1920, 1030], [1366, 768], [1279, 953], [1280, 720], [911, 512]]) {
  p = await open({ size, block: true }); await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
  const bad = await p.evaluate(async sizeName => {
    const out = [], tick = () => new Promise(r => requestAnimationFrame(r)), over = (sel, name) => document.querySelectorAll(sel).forEach(e => { if (e.offsetParent !== null && (e.scrollHeight - e.clientHeight > 2 || e.scrollWidth - e.clientWidth > 2)) out.push(`${name} ${sel} +${Math.max(e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth)}`); });
    const inside = (sel, box, name) => document.querySelectorAll(sel).forEach(e => { const b = box(e); if (!b || !e.getClientRects().length) return; const r = e.getBoundingClientRect(), f = b.getBoundingClientRect(); if (r.bottom > f.bottom + 1 || r.right > f.right + 1) out.push(`${name} ${sel} "${e.textContent.slice(0, 24)}" +${Math.round(Math.max(r.bottom - f.bottom, r.right - f.right))}`); });
    if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll'); over('.top', 'top'); over('.bar', 'bar');
    for (const o of [1, 2, 3]) { document.body.classList.add('presenting'); opening(o)(); await tick(); const g = document.createRange(); g.selectNodeContents(document.querySelector('#lead h1')); if (g.getBoundingClientRect().right > document.querySelector('.c3 .lid').getBoundingClientRect().left + 8) out.push(`Present opening ${o}: headline reaches the cabinet`); } document.body.classList.remove('presenting'); opening('rest')();
    go('#opening'); inside('.acts', () => document.querySelector('main'), 'opening');
    for (const m of [0, 1, 2]) { moment = m; go('#overview'); await tick(); document.querySelectorAll('.tiers .sheet.yes').forEach(e => { const r = e.querySelector('.txt').getBoundingClientRect(), f = e.closest('.tier').querySelector('.front').getBoundingClientRect(); if (r.bottom > f.top + 1) out.push(`stage ${m} ${e.dataset.id} +${Math.round(r.bottom - f.top)}`); }); }
    for (const l of ['foundation', 'core', 'advanced']) { go('#' + l); await tick(); document.querySelectorAll('.tiers .sheet.yes').forEach(e => { const r = e.querySelector('.txt').getBoundingClientRect(), f = e.closest('.tier').querySelector('.front').getBoundingClientRect(); if (r.bottom > f.top + 1) out.push(`${l} ${e.dataset.id} +${Math.round(r.bottom - f.top)}`); }); inside('.tier.open .front p', e => e.parentNode, l); }
    for (const t of T) { go(toolHash(t)); await tick(); over('#doc .mid', t.id); over('#doc .side', t.id); inside('#doc .big dl', () => document.querySelector('.hold'), t.id);
      go('#side-by-side/' + t.id); await tick(); over('#peek .in', 'drawer ' + t.id); }
    go('#side-by-side'); inside('#grid', () => document.querySelector('.gridbox'), 'table');
    for (const [id] of QUESTIONS) { go('#your-questions/' + id); await tick(); document.querySelectorAll('#qfiles .sheet').forEach(e => { const r = e.querySelector('.txt').getBoundingClientRect(), f = e.querySelector('small').getBoundingClientRect(); if (r.bottom > f.top) out.push(`question ${id} ${e.dataset.id} +${Math.round(r.bottom - f.top)}`); }); over('.qs', 'questions'); inside('#qlist', () => document.querySelector('.qs'), 'questions'); }
    for (let k = -1; k < 4; k++) { drop = k; go('#who-inherits'); await tick(); over('#verdict', 'inherits'); inside('#rungs li div', e => e.closest('li'), 'inherits'); }
    for (const k in stories) for (let i = 0; i < 5; i++) { story = k; step = i; go('#how-it-works/' + k); await tick(); over('#say', `${k} ${i + 1}`);
      const b = stories[k].el, B = b.getBoundingClientRect();
      const texts = [...b.querySelectorAll(':scope>:not(.off)')].flatMap(e => [...e.querySelectorAll('b,span,h3,p')].concat(e.matches('.lab') ? [e] : []).filter(x => x.textContent && !(x.matches('span,h3,p') && x.closest('.under'))).map(x => { const g = document.createRange(); g.selectNodeContents(x); return [x, g.getBoundingClientRect(), e]; }));
      for (const [x, r, e] of texts) { const f = e.getBoundingClientRect(); if (e.matches('.slip,.blk,.tray,.plate') && (r.right > f.right - 2 || r.bottom > f.bottom + 1 || r.top < f.top - 1)) out.push(`${k} ${i + 1} "${x.textContent}" spills`); if (r.right > B.right + 24 || r.bottom > B.bottom + 14) out.push(`${k} ${i + 1} "${x.textContent}" leaves the picture`); }
      for (let a = 0; a < texts.length; a++) for (let c = a + 1; c < texts.length; c++) { const [x, r, e] = texts[a], [y, s, f] = texts[c]; if (e === f || e.matches('.under') || f.matches('.under')) continue; if (Math.min(r.right, s.right) - Math.max(r.left, s.left) > 2 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 4) out.push(`${k} ${i + 1} "${x.textContent}" overlaps "${y.textContent}"`); } }
    return out; }, size.join('x'));
  check(`${size.join('x')}: everything fits`, !bad.length, '\n       ' + [...new Set(bad)].slice(0, 25).join('\n       ')); await p.close();
}
if (shots) { p = await open(); await p.pdf({ path: `${shots}/print.pdf`, preferCSSPageSize: true, printBackground: true }); await p.close(); }
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
