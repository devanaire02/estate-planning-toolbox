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
const TABS = ['overview', 'foundation', 'core', 'advanced', 'how-it-works', 'side-by-side'];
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
  await page.waitForTimeout(400);
  return page;
}

/* --- tabs, cards, table, walk-throughs --- */
let p = await open();
check('24 cards, 8 a level', (await p.$$eval('[data-cards]', e => e.map(x => x.children.length).join())) === '8,8,8');
check('24 table rows', (await p.$$eval('#compare tr', e => e.length)) === 24);
for (const t of TABS) {
  await p.click(`.tabs a[href="#${t}"]`);
  const vis = await p.$$eval('.panel', e => e.filter(x => x.offsetParent).map(x => x.id).join());
  check(`tab ${t} shows only its panel`, vis === 'panel-' + t, vis);
}
const step = () => p.$eval('.story.active .rail [aria-current] b', e => +e.textContent);
await p.click('.tabs a[href="#how-it-works"]');
for (const s of STORIES) {
  await p.click(`#picker a[data-story="${s}"]`);
  check(`${s}: five steps`, (await p.$$eval('.story.active .rail button', e => e.length)) === 5 && (await step()) === 1);
  const heads = new Set([await p.textContent('.story.active h3')]);
  for (let i = 2; i <= 5; i++) {
    await p.click('.story.active .go'); await p.waitForTimeout(1500);
    if ((await step()) !== i) check(`${s}: Next reaches step ${i}`, false);
    heads.add(await p.textContent('.story.active .words h3'));
  }
  check(`${s}: Next goes 1 to 5, new words each time`, (await step()) === 5 && heads.size === 5, [...heads].join(' | '));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200);
  check(`${s}: → stops at step 5`, (await step()) === 5);
  await p.click('.story.active .back'); await p.waitForTimeout(1500);
  check(`${s}: Back`, (await step()) === 4);
}
await p.click('#picker a[data-story="probate"]');
await p.click('.story.active .rail button:first-child'); await p.waitForTimeout(1500);
let seq = [];
for (const k of ['Space', 'PageDown', 'ArrowRight', 'PageUp', 'ArrowLeft', 'f']) { await p.keyboard.press(k); await p.waitForTimeout(1500); seq.push(await step()); }
check('keys: Space, PgDn, →, PgUp, ←, F', seq.join() === '2,3,4,3,2,5', seq.join());
await p.click('.story.active .go'); await p.waitForTimeout(1500);
check('Start over returns to step 1', (await step()) === 1);
await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1500);
check('a second press waits for the step to settle', (await step()) === 2);
check('no errors', !p.errors.length, p.errors.join(' | '));
const outside = p.asked.filter(u => !/fonts\.(googleapis|gstatic)\.com|devanaire02\.github\.io/.test(u));
check('no outside requests beyond fonts and figures', !outside.length, outside.join(' '));
const text = await p.evaluate(() => document.documentElement.textContent);
// Extra words to keep off the page, one per line, in a local file that isn't published.
const list = path.join(root, 'tests', 'words.local.txt');
const words = ['localStorage', 'this browser', ...(existsSync(list) ? readFileSync(list, 'utf8').split('\n').map(w => w.trim()).filter(Boolean) : [])];
const found = words.filter(w => new RegExp(`\\b${w}\\b`, 'i').test(text));
check(`none of ${words.length} unwanted words on the page`, !found.length, found.join(', '));
const out = new Set(await p.evaluate(() => [...document.querySelectorAll('a.out')].map(a => a.href)));
for (const k of ['ilit', 'dynasty']) { await p.goto(url + '#how-it-works/' + k); await p.waitForTimeout(300); if ((await step()) !== 5) { await p.keyboard.press('f'); await p.waitForTimeout(1500); } for (const h of await p.evaluate(() => [...document.querySelectorAll('.story.active a.out')].map(a => a.href))) out.add(h); }
check('four links to the companion page', out.size === 4 && [...out].every(h => h.startsWith('https://devanaire02.github.io/estate-tax-strategies/')), [...out].join(' '));
check('nothing saved in the browser', (await p.evaluate(() => localStorage.length)) === 0);
await p.close();

/* --- the tool drawer --- */
{
  const d = await open({ hash: '#core' }), is = q => d.$eval('.drawer', (e, q) => e.matches(q), q), title = () => d.$eval('#drawer-title', e => e.textContent);
  const box = await (await d.$('.card[data-tool="rlt"] .card-why')).boundingBox(); await d.mouse.click(box.x + 40, box.y + 20); await d.waitForTimeout(600);
  check('clicking anywhere on a tile opens its drawer', (await is('.open')) && (await title()) === 'Revocable living trust');
  await d.keyboard.press('PageDown'); await d.waitForTimeout(350); const a = await title();
  await d.keyboard.press('ArrowLeft'); await d.waitForTimeout(350);
  check('drawer keys step to the next tool and back', a === 'Pour-over will' && (await title()) === 'Revocable living trust');
  await d.keyboard.press('PageUp'); await d.waitForTimeout(200);
  check('the first tool has nothing before it', (await title()) === 'Revocable living trust');
  await d.keyboard.press('Escape'); await d.waitForTimeout(600);
  check('Escape closes it and leaves the tab', !(await is('.open')) && d.url().endsWith('#core') && (await d.$eval('.drawer', e => getComputedStyle(e).visibility)) === 'hidden');
  await d.click('.card[data-tool="ilit"] .textlink'); await d.waitForTimeout(300);
  check('the walk-through link on a tile still works', d.url().endsWith('#how-it-works/ilit') && !(await is('.open')));
  await d.goBack(); await d.waitForTimeout(200); await d.click('.card[data-tool="snt"]'); await d.waitForTimeout(500);
  await d.mouse.click(20, 700); await d.waitForTimeout(500); check('clicking beside the drawer closes it', !(await is('.open')));
  const bad = await d.evaluate(() => { const D = makeDetails(), T = makeTools(), ids = T.map(t => t.id);
    return T.filter(t => { const x = D[t.id]; return !x || x.stages.length !== 3 || x.steps.length !== 3 || x.ask.length !== 3 || !x.example || !x.pairs.every(i => ids.includes(i) && i !== t.id) || [x.change, x.probate, x.tax].some(f => f.length !== 2); }).map(t => t.id).concat(Object.keys(D).filter(k => !ids.includes(k))); });
  check('all 24 tools have complete details', !bad.length, bad.join(', '));
  const all = await d.evaluate(() => JSON.stringify(makeDetails())), hit = words.filter(w => new RegExp(`\\b${w}\\b`, 'i').test(all)).concat(/\b(needs?|undefined|NaN)\b/.exec(all) || []);
  check('drawer wording is clean', !hit.length, hit.join(', '));
  for (const [w, h] of [[1720, 1440], [1920, 1080]]) { await d.setViewportSize({ width: w, height: h }); const tall = [];
    for (const t of await d.evaluate(() => makeTools().map(t => [t.id, toolHash(t)]))) { await d.evaluate(h => go(h), t[1]); if (await d.$eval('.dr-body', e => e.scrollHeight - e.clientHeight > 1 || e.scrollWidth > e.clientWidth)) tall.push(t[0]); }
    check(`every drawer fits without scrolling at ${w}x${h}`, !tall.length, tall.join(', ')); }
  check('no errors in the drawer', !d.errors.length, d.errors.join(' | ')); await d.close();
}

/* --- figures: built-in copy when blocked, newer copy when offered, bad data ignored --- */
const year = (o = {}) => ({ fedExemption: 15000000, gstExemption: 15000000, annualExclusion: 19000, ilExemption: 4000000, source: 'Test source', lastVerified: '2099-01-01', ...o });
const IN2026 = '2026-12-20T12:00:00', fig = q => p.$eval(`[data-fig="${q}"]`, e => e.textContent);
p = await open({ block: true, now: IN2026 });
check('fonts and figures blocked: page still works', (await fig('fed')) === '$15M' && !p.errors.length, p.errors.join(' | ')); await p.close();
p = await open({ now: IN2026, feed: { years: { 2026: year({ ilExemption: 6000000 }) } } });
check('newer figure redraws the page', (await fig('il')) === '$6M' && (await p.textContent('[data-cards="2"]')).includes('above $6M')); await p.close();
p = await open({ now: IN2026, feed: { years: { 2026: year({ fedExemption: 'lots' }) } } });
check('bad figure ignored', (await fig('fed')) === '$15M'); await p.close();
p = await open({ now: '2027-01-02T12:00:00', block: true });
check('January 2027 switches to 2027', (await fig('fed')) === '$15.48M' && (await fig('year')) === '2027'); await p.close();
p = await open({ now: '2028-01-02T12:00:00', feed: { years: { 2028: year({ fedExemption: 16000000 }) } } });
check('a new year from the shared file is used', (await fig('fed')) === '$16M' && (await fig('rate')) === '40%'); await p.close();

/* --- fit: nothing spills sideways, and diagram text stays in its box --- */
for (const size of [[1720, 1440], [1920, 1080], [1366, 768], [1147, 960], [1280, 720], [911, 512], [700, 900]]) {
  p = await open({ size, block: !shots });
  const bad = [];
  for (const t of TABS) {
    await p.evaluate(h => { location.hash = h; }, '#' + t); await p.waitForTimeout(80);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 0) bad.push(`${t} +${over}px`);
    if (shots && size[0] !== 700) await p.screenshot({ path: `${shots}/${size[0]}-${t}.png`, fullPage: t !== 'how-it-works' });
  }
  check(`${size.join('x')}: no sideways scroll`, !bad.length, bad.join(', '));
  if (size[0] >= 1147) {
    await p.evaluate(() => { location.hash = '#how-it-works'; }); await p.waitForTimeout(80);
    const low = [];
    for (const s of STORIES) { await p.click(`#picker a[data-story="${s}"]`); const gap = await p.evaluate(() => innerHeight - document.querySelector('.story.active .go').getBoundingClientRect().bottom); if (gap < 0) low.push(`${s} ${Math.round(-gap)}px below`); }
    check(`${size.join('x')}: Next is on screen without scrolling`, !low.length, low.join(', '));
  }
  await p.close();
}
p = await open({ hash: '#how-it-works/probate' });
for (const s of STORIES) {
  await p.click(`#picker a[data-story="${s}"]`);
  const spills = [];
  for (let i = 1; i <= 5; i++) {
    if (i > 1) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1700); }
    spills.push(...await p.evaluate(i => {
      const svg = document.querySelector('.story.active svg'), out = [], shown = e => !e.closest('.off');
      const vb = svg.getBoundingClientRect(), k = Math.min(vb.width / 900, vb.height / 600), x0 = vb.left + (vb.width - 900 * k) / 2, y0 = vb.top + (vb.height - 600 * k) / 2;
      const texts = [...svg.querySelectorAll('text')].filter(shown).map(t => [t.textContent, t.getBoundingClientRect(), t]);
      for (const [w, r, t] of texts) {
        if (r.left < x0 - 1 || r.right > x0 + 900 * k + 1 || r.bottom > y0 + 600 * k + 1) out.push(`step ${i}: "${w}" leaves the picture`);
        const face = t.parentNode.querySelector('.face');
        if (face) { const f = face.getBoundingClientRect(); if (r.left < f.left + 2 || r.right > f.right - 2) out.push(`step ${i}: "${w}" wider than its box`); }
      }
      for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) {
        const [w1, p] = texts[a], [w2, q] = texts[b];
        if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 6 * k) out.push(`step ${i}: "${w1}" overlaps "${w2}"`);
      }
      return out;
    }, i));
    if (shots) await p.screenshot({ path: `${shots}/story-${s}-${i}.png` });
  }
  check(`${s}: diagram text fits`, !spills.length, '\n       ' + spills.join('\n       '));
}
await p.close();
if (shots) { p = await open(); await p.pdf({ path: `${shots}/print.pdf`, preferCSSPageSize: true, printBackground: true }); await p.close(); }
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
