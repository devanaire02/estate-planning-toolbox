/* The four walk-throughs. drawStories() runs again if newer yearly figures arrive. */
const STRATEGIES = 'https://devanaire02.github.io/estate-tax-strategies/#walk-throughs/';   // companion page with the tax side in more detail
function drawStories() {

/* ===== 1. Will and probate ===== */
makeStory('probate', [
  { rail: 'What you own', h: 'Everything you own takes <em>a path</em> to your heirs.',
    p: 'At death, each asset follows one of two routes. The route is set now, by how the asset is titled and whose name is on the form.',
    note: 'Your will controls only one of the two routes.' },
  { rail: 'Two paths', h: 'The <em>label</em> on each asset picks the path.',
    p: 'Assets in your name alone go through probate, where the will directs them. Accounts with a named beneficiary skip the will. So do joint and trust-owned assets.',
    note: 'One person, one set of wishes, two separate sets of instructions.' },
  { rail: 'Probate', h: 'Probate: <em>court, time and cost.</em>',
    p: 'A court accepts the will. The executor gathers assets, pays debts and taxes, then distributes what’s left. The file is public, and the process commonly runs from several months to more than a year.',
    note: 'With no will, the same court process follows state law’s list of heirs instead of yours.', kind: 'watch' },
  { rail: 'Outside probate', h: 'Outside probate: <em>direct and private.</em>',
    p: 'The plan, insurer or bank pays whoever is on the form, often within weeks of getting a claim and a death certificate.',
    note: 'No court reviews it, so no one checks the form against the will.' },
  { rail: 'Who receives', h: 'When the two disagree, <em>the form wins.</em>',
    p: 'Here the will leaves everything to the children, but an old 401(k) form still names a former spouse. The plan pays the person on its form.',
    note: 'Review forms after a marriage, divorce, birth or death. Some states cancel a former spouse’s designation automatically, but federal law governs most workplace plans.', kind: 'watch' }
], s => {
  const mixed = k => 40 + k * 88, up = [44, 118, 192], down = [336, 410, 484];
  s.text(20, 28, 'In your name alone', 'title').on(1);
  s.text(20, 320, 'Names a beneficiary', 'title').on(1);
  s.arrow('M20,282 H640', 0, 0, null, { dash: true }).on(1);
  const tile = (name, sub, k, y, tone) => s.box(0, 0, 200, 62, name, sub).at([[20, mixed(k)], [20, y]]).tone('idle', tone);
  tile('Home', 'your name alone', 0, up[0], 'slate');
  const plan = s.box(0, 0, 200, 62, '401(k)').at([[20, mixed(1)], [20, down[0]]]).tone('idle', 'green', 'green', 'green', 'tax');
  tile('Brokerage account', 'your name alone', 2, up[1], 'slate');
  tile('Life insurance', 'names a beneficiary', 3, down[1], 'green');
  tile('Car and belongings', 'your name alone', 4, up[2], 'slate');
  tile('Savings account', 'payable on death', 5, down[2], 'green');
  plan.el.querySelector('text').setAttribute('y', 26);
  s.text(0, 48, 'names a beneficiary').at([[35, mixed(1)], [35, down[0]]]).on(0, 3);
  s.text(0, 48, 'names a former spouse', 'c-tax').at([[35, mixed(1)], [35, down[0]]]).on(4);

  up.forEach((y, k) => s.arrow(`M220,${y + 31} C285,${y + 31} 275,149 ${k === 1 ? 328 : 318},149`, 340, 149, k === 1 ? 'r' : null).on(1).tone('slate'));
  down.forEach((y, k) => s.arrow(`M220,${y + 31} C285,${y + 31} 275,441 ${k === 1 ? 328 : 318},441`, 340, 441, k === 1 ? 'r' : null).on(1).tone('green'));

  s.box(340, 62, 300, 174, 'Probate court', 'The will directs', { ty: 32, cls: 'title' }).tone('idle', 'idle', 'slate');
  [['1', 'Accept the will'], ['2', 'Gather the assets'], ['3', 'Pay debts and taxes'], ['4', 'Distribute the rest']].forEach(([n, t], k) => {
    s.text(356, 146 + k * 21, n, 'c-green').on(2).late(); s.text(374, 146 + k * 21, t).on(2).late();
  });
  s.text(490, 260, 'Months to over a year, on public record', 'strong', 'middle').on(2).late();

  s.box(340, 354, 300, 174, 'Plan, insurer or bank', 'The form directs', { ty: 32, cls: 'title' }).tone('idle', 'idle', 'idle', 'green');
  [['1', 'Receive claim and death certificate'], ['2', 'Pay the person on the form']].forEach(([n, t], k) => {
    s.text(356, 446 + k * 24, n, 'c-green').on(3).late(); s.text(374, 446 + k * 24, t).on(3).late();
  });
  s.text(490, 552, 'Often weeks, and private', 'strong', 'middle').on(3).late();

  s.box(728, 218, 154, 100, 'Your children', 'named in the will', { center: true }).tone('idle', 'idle', 'gold');
  s.arrow('M640,149 C700,149 660,246 716,246', 728, 246, 'r').on(2).late();
  s.arrow('M640,420 C700,420 660,290 716,290', 728, 290, 'r').on(3).tone('green').late();
  s.arrow('M640,484 H716', 728, 484, 'r', { label: '401(k)', lx: 681, ly: 472, cls: 'c-tax' }).on(4).tone('tax').late();
  s.box(728, 438, 154, 92, 'Former spouse', 'still on the form', { center: true }).on(4).tone('tax').late();
});

/* ===== 2. Revocable living trust ===== */
makeStory('rlt', [
  { rail: 'Create it', h: 'Create a trust <em>you control.</em>',
    p: 'You write the terms, name yourself trustee, and name who takes over later. You can change it or cancel it whenever you like.',
    note: 'It doesn’t lower estate tax by itself. Its job is control, privacy and keeping assets out of probate.' },
  { rail: 'Fund it', h: '<em>Fund it</em> by retitling assets.',
    p: 'Deeds and accounts move from your name to the trust’s name. The trust covers only what’s inside it, and this step is easy to leave half done.',
    note: 'The old bank account was missed. Watch what happens to it in step 5.', kind: 'watch' },
  { rail: 'Live as usual', h: 'Live as you <em>did before.</em>',
    p: 'As trustee, you buy, sell and spend as usual. The trust’s income goes on your own tax return.',
    note: 'Because you still control the assets, your creditors can still reach them.' },
  { rail: 'Incapacity', h: 'If you can’t manage, <em>your successor steps in.</em>',
    p: 'The person you named becomes trustee on the terms you wrote. Bills get paid and accounts get managed, with no court-appointed guardian for the trust’s assets.',
    note: 'A will can’t do this. It has no effect until death.' },
  { rail: 'Death', h: 'At death, trust assets <em>skip probate.</em>',
    p: 'Your successor trustee settles what’s owed, then passes assets to your heirs on your terms. You might set a share at ages 25, 30 and 35.',
    note: 'The missed account takes the long way: probate first, then the pour-over will sends it into the trust.', kind: 'watch' }
], s => {
  const slot = [96, 172, 248, 324], inside = [146, 222, 298];
  s.text(20, 80, 'In your own name', 'title');
  s.box(300, 96, 330, 320, '', '', { dash: true }).on(0, 0);
  s.box(300, 96, 330, 320).on(1).tone('green');
  s.box(300, 40, 330, 56).tone('dark', 'dark', 'dark', 'gold');
  s.text(465, 75, 'Trustee: you', 'name on-dark', 'middle').on(0, 2);
  s.text(465, 75, 'Trustee: the successor you named', 'name', 'middle').on(3);
  s.text(465, 128, 'Your living trust', 'title', 'middle');
  s.text(465, 262, 'Empty until you fund it', '', 'middle').on(0, 0);
  s.text(465, 396, 'Titled in the trust’s name', 'c-green', 'middle').on(1).late();
  [['Home', 'the deed'], ['Brokerage account', 'the account title'], ['Business interest', 'the LLC units']].forEach(([n, t], k) =>
    s.box(0, 0, 200, 62, n, t).at([[20, slot[k]], [365, inside[k]]]));
  s.box(20, slot[3], 200, 62, 'Old bank account').tone('idle', 'tax').el.querySelector('text').setAttribute('y', 26);
  s.text(35, slot[3] + 48, 'the account title').on(0, 0);
  s.text(35, slot[3] + 48, 'still in your name', 'c-tax').on(1);

  s.box(365, 492, 200, 70, 'You', 'in charge of the trust', { center: true }).on(0, 2);
  s.box(365, 492, 200, 70, 'You', 'looked after', { center: true }).on(3, 3).tone('gold');
  s.arrow('M430,492 V428', 430, 416, 'u', { label: 'you manage', lx: 416, ly: 460, anchor: 'end' }).on(0, 2).tone('green');
  s.arrow('M500,416 V480', 500, 492, 'd', { label: 'you spend', lx: 514, ly: 460, anchor: 'start' }).on(2, 2).tone('green');
  s.arrow('M465,416 V480', 465, 492, 'd', { label: 'bills paid, care funded', lx: 481, ly: 460, anchor: 'start' }).on(3, 3).tone('gold').late();
  s.box(690, 492, 192, 70, 'Court guardianship', 'not used for the trust', { center: true, dash: true }).on(3, 3).late();

  s.box(728, 204, 154, 104, 'Your heirs', 'on your terms', { center: true }).tone('idle', 'idle', 'idle', 'idle', 'gold');
  s.arrow('M630,256 H714', 728, 256, 'r', { label: 'private', lx: 677, ly: 240 }).on(4).tone('gold');
  s.arrow('M120,386 V527 H353', 365, 527, 'r').on(4).tone('tax');
  s.box(365, 492, 200, 70, 'Probate', 'court, time and cost', { center: true }).on(4).tone('slate').late();
  s.arrow('M465,492 V428', 465, 416, 'u', { label: 'pour-over will', lx: 481, ly: 460, anchor: 'start' }).on(4).late();
});

/* ===== 3. ILIT ===== */
const POLICY = 5e6, ESTATE = 20e6, POLICY_TAX = POLICY * F.topRate, BILL = Math.max(0, ESTATE - F.fedExemption) * F.topRate;
makeStory('ilit', [
  { rail: 'Trust owns it', h: 'The trust <em>owns the policy.</em>',
    p: 'An irrevocable trust buys the insurance and is its beneficiary. You hold no ownership rights, so the death benefit stays out of your taxable estate.',
    note: `Own the same ${M(POLICY)} policy yourself, in an estate already over the exemption, and ${M(POLICY_TAX, 1)} of it can go to federal estate tax.`, kind: 'watch' },
  { rail: 'Gift premiums', h: 'You <em>gift the premiums.</em>',
    p: `Each year you give the trust cash for the premium. Gifts of up to ${D(F.annualExclusion)} per beneficiary can fit the annual exclusion and use none of your lifetime exemption.`,
    note: 'You never pay the insurer directly. The trustee does.' },
  { rail: 'Crummey notices', h: '<em>Crummey notices</em> make the gifts qualify.',
    p: 'The exclusion covers only gifts a person can use now. So each beneficiary gets a notice and a short window, often 30 days, to withdraw their share. Most let it lapse, and the trustee pays the premium.',
    note: 'Skip the notices and the gifts can count against your lifetime exemption.', kind: 'watch' },
  { rail: 'Death benefit', h: 'At your death, <em>the insurer pays the trust.</em>',
    p: `${M(POLICY)} arrives in cash, generally free of income tax and outside your estate.`,
    note: 'Federal estate tax is generally due nine months after death. A business or a building can take longer than that to sell well.' },
  { rail: 'Pays the bill', h: 'The cash <em>pays the estate’s bill.</em>',
    p: `In this example, a ${M(ESTATE)} estate owes about ${M(BILL, 1)}. The trust can lend the estate cash or buy assets from it, so the family isn’t forced into a quick sale.`,
    note: 'The trade-off: the trust can’t be undone, and if you move in a policy you already own, you have to live three more years for it to stay out of your estate.', kind: 'keep',
    more: `This example counts federal tax only. <a class="out" href="${STRATEGIES}ilit" target="_blank" rel="noopener">See the same ${M(POLICY)} policy with Illinois tax added</a>` }
], s => {
  s.box(16, 34, 320, 372, 'Inside your taxable estate', '', { ty: 30, dash: true, cls: 'title' }).tone('region');
  s.box(46, 84, 260, 70, 'You').tone('idle', 'green', 'green', 'slate').el.querySelector('text').setAttribute('y', 30);
  s.text(61, 136, 'hold no rights in the policy').on(0, 0);
  s.text(61, 136, 'give cash to the trust').on(1, 2);
  s.text(61, 136, 'at your death').on(3);
  s.box(46, 186, 260, 70, 'Business and real estate', `${M(ESTATE)}, slow to sell`);
  s.box(46, 314, 260, 70, `Federal estate tax: ${M(BILL, 1)}`, 'due in nine months').on(3).tone('tax').late();

  s.box(430, 60, 210, 196, 'The trust (ILIT)', 'outside your estate', { ty: 34, cls: 'title' }).tone('green');
  s.box(450, 148, 170, 78, `${M(POLICY)} policy`, 'owned by the trust').on(0, 2);
  s.box(450, 148, 170, 78, `${M(POLICY)} cash`, 'paid to the trust').on(3).tone('gold').late();
  s.box(728, 72, 154, 76, 'Insurer', 'issues the policy', { center: true }).tone('idle', 'idle', 'idle', 'gold');
  s.box(728, 290, 154, 84, 'Your heirs', 'trust beneficiaries', { center: true }).tone('idle', 'idle', 'green', 'idle', 'gold');

  s.arrow('M306,110 H418', 430, 110, 'r', { label: 'cash gift', lx: 383, ly: 97 }).on(1, 2).tone('green');
  s.arrow('M640,212 C700,212 660,316 716,316', 728, 316, 'r', { dash: true, label: 'notice', lx: 712, ly: 262 }).on(2, 2).tone('green');
  s.arrow('M640,110 H716', 728, 110, 'r', { label: 'premium', lx: 682, ly: 97 }).on(2, 2).tone('green').late();
  s.arrow('M728,110 H654', 640, 110, 'l', { label: M(POLICY), lx: 688, ly: 95, cls: 'c-gold' }).on(3).tone('gold');
  s.arrow('M430,221 H320', 306, 221, 'l', { label: 'loan or', lx: 383, ly: 186, cls: 'c-gold' }).on(4).tone('gold');
  s.text(383, 205, 'purchase', 'c-gold', 'middle').on(4);
  s.arrow('M176,256 V300', 176, 314, 'd', { label: 'cash pays it', lx: 194, ly: 290, anchor: 'start', cls: 'c-gold' }).on(4).tone('gold').late();
  s.arrow('M535,256 V332 H714', 728, 332, 'r', { label: 'the rest, on your terms', lx: 632, ly: 358, cls: 'c-gold' }).on(4).tone('gold').late();

  const x0 = 170, k = 712 / POLICY, tax = POLICY_TAX * k, keep = 712 - tax;
  s.text(16, 446, `What heirs keep of a ${M(POLICY)} policy`, 'title');
  s.text(16, 489, 'You own it', 'name');
  s.rect(x0, 462, keep, 42, 'fill-gold').on(0);
  s.rect(x0 + keep, 462, tax, 42, 'fill-tax').on(0);
  s.text(x0 + 16, 489, `${M(POLICY - POLICY_TAX, 1)} kept`, 'num');
  s.text(x0 + keep + 16, 489, `${M(POLICY_TAX, 1)} tax`, 'num on-dark');
  s.text(16, 543, 'The trust owns it', 'name');
  s.box(x0, 516, 712, 42, '', '', { dash: true }).on(0, 3);
  s.rect(x0, 516, 712, 42, 'fill-gold').on(4).late();
  s.text(x0 + 16, 543, `${M(POLICY, 1)} kept`, 'num').on(4).late();
  s.text(16, 588, 'Assumes the estate is already above the federal exemption. State estate tax would be extra.');
});

/* ===== 4. Dynasty trust ===== */
const GIFT = 10e6, LEFT = [0, 1, 2, 3].map(n => GIFT * Math.pow(1 - F.topRate, n));
makeStory('dynasty', [
  { rail: 'Fund it', h: 'Fund the trust and <em>allocate GST exemption.</em>',
    p: `You move ${M(GIFT)} into an irrevocable trust and apply the same amount of your ${M(F.gstExemption)} generation-skipping (GST) exemption. The gift also uses lifetime gift exemption, so no tax is due now.`,
    note: `The gold band is the same ${M(GIFT)} left outright, for comparison.`, kind: 'keep' },
  { rail: 'Children', h: 'Children <em>benefit, but don’t own.</em>',
    p: 'The trustee can pay for health, education and support. Since the children never own the assets, their deaths bring no estate tax on the trust.',
    note: `Left outright, the same money could be taxed at ${PCT} when the children die, leaving ${M(LEFT[1], 1)}.` },
  { rail: 'Grandchildren', h: 'Grandchildren: <em>the same again.</em>',
    p: 'The trust carries on under the terms you wrote. Nothing passes through the grandchildren’s estates, so the full amount moves down.',
    note: `The outright path has now been taxed twice. ${M(LEFT[2], 1)} is left.` },
  { rail: 'Great-grandchildren', h: 'Great-grandchildren: <em>a third death, still 0%.</em>',
    p: 'Because heirs benefit without owning, a well-drafted trust can also keep the assets away from most creditors and out of most divorces.',
    note: `After three taxes, the outright path holds ${M(LEFT[3], 1)}.` },
  { rail: 'The trade-off', h: 'What it keeps, <em>and what it costs.</em>',
    p: `${M(GIFT, 1)} stays in trust, against ${M(LEFT[3], 1)} outright. That gap assumes each heir’s own exemption is already used up. An heir with exemption to spare would lose less, or nothing.`,
    note: 'The trade-off: it’s irrevocable, heirs go through a trustee, and the assets get no step-up in basis at each death. State law decides how long it can last.', kind: 'keep',
    more: `<a class="out" href="${STRATEGIES}dynasty" target="_blank" rel="noopener">See the dynasty trust in Estate Tax Strategies</a>` }
], s => {
  const gate = [110, 300, 490, 680], end = 742, unit = 130 / GIFT, A = 92, B = 318, stub = 30, full = GIFT * unit;
  s.text(65, 22, 'You', 'strong', 'middle');
  s.text(20, 78, 'Held in the trust', 'title');
  s.text(20, 304, 'Left outright', 'title');
  s.box(20, A, end - 20, full, '', '', { dash: true }).on(0, 2);
  s.box(20, B, end - 20, full, '', '', { dash: true });      // stays, to show what the tax took
  s.rect(20, A, 90 + stub, full, 'fill-green').on(0);
  s.rect(20, B, 90 + stub, full, 'fill-gold').on(0);
  s.text(65, A + 72, M(GIFT, 1), 'num on-dark', 'middle'); s.text(65, B + 72, M(GIFT, 1), 'num', 'middle');
  ['Children', 'Grandchildren', 'Great-grandchildren'].forEach((name, n) => {
    const x = gate[n] + stub - 1, g = gate[n + 1], step = n + 1, before = LEFT[n] * unit, after = LEFT[n + 1] * unit, cut = before - after, low = B + before;
    const stop = n === 2 ? end : g + stub;
    s.text((gate[n] + g) / 2, 22, name, 'strong', 'middle');
    s.rect(x, A, stop - x, full, 'fill-green').on(step);
    s.rect(x, B, g - x, before, 'fill-gold').on(step);
    s.text((x + g) / 2, A + 72, M(GIFT, 1), 'num on-dark', 'middle').on(step).late();
    s.text((x + g) / 2, B + before / 2 + 6, M(LEFT[n], 1), 'num', 'middle').on(step).late();
    s.rect(g - 1, B, stop - g + 1, after, 'fill-gold').on(step).late();
    s.path(`M${g},${B + after} C${g + 14 + cut * .7},${B + after} ${g + 18 + cut},${B + after + 14 + cut * .4} ${g + 18 + cut},${low + 40} V${low + 62} H${g + 18} V${low + 40} C${g + 18},${low + 14} ${g + 12},${low} ${g},${low} Z`, 'fill-tax').on(step).late();
    s.text(g + 18 + cut / 2, low + 84, '–' + M(LEFT[n] - LEFT[n + 1], 1), 'num c-tax', 'middle').on(step).late();
    s.arrow(`M${g},58 V${B}`, 0, 0, null, { dash: true }).on(step).late();
    s.text(g, 50, ['1st', '2nd', '3rd'][n] + ' death', '', 'middle').on(step).late();
    s.box(g - 31, 230, 62, 30, '0%', '', { center: true, ty: 21 }).on(step).tone('green').late();
    s.box(g - 31, 280, 62, 30, PCT, '', { center: true, ty: 21 }).on(step).tone('tax').late();
  });
  s.text(gate[1] - 42, 250, 'estate tax', '', 'end').on(1).late();
  s.text(gate[1] - 42, 300, 'estate tax', '', 'end').on(1).late();
  s.text(756, A + 66, M(GIFT, 1), 'big').on(4); s.text(758, A + 92, 'still in trust', 'c-green').on(4);
  s.text(756, B + 34, M(LEFT[3], 1), 'big').on(4); s.text(758, B + 60, 'after three taxes', 'c-tax').on(4);
  s.text(20, 588, 'Growth is left out so the tax stands alone. Equal growth would scale both bands alike. Assumes heirs’ own exemptions are used up.');
});

}
