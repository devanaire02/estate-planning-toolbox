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
    p: 'A court accepts the will. The executor gathers assets, pays debts and taxes, then distributes what’s left. The file is public, and the process commonly runs from several months to more than a year.', fact: ['Months to over a year', 'and on public record'],
    note: 'With no will, the same court process follows state law’s list of heirs instead of yours.', kind: 'watch' },
  { rail: 'Outside probate', h: 'Outside probate: <em>direct and private.</em>',
    p: 'The plan, insurer or bank pays whoever is on the form, often within weeks of getting a claim and a death certificate.', fact: ['Often weeks', 'and private'],
    note: 'No court reviews it, so no one checks the form against the will.' },
  { rail: 'Who receives', h: 'When the two disagree, <em>the form wins.</em>',
    p: 'Here the will leaves everything to the children, but an old 401(k) form still names a former spouse. The plan pays the person on its form.',
    note: 'Review forms after a marriage, divorce, birth or death. Some states cancel a former spouse’s designation automatically, but federal law governs most workplace plans.', kind: 'watch' }
], b => {
  b.lab('What you own', [[0, 0, 40], 0], 'ttl'); b.lab('In your name alone', [0, [0, 0, 40]], 'ttl'); b.lab('Names a beneficiary', [0, [0, 52, 40]], 'ttl');
  const list = a => `<ol>${a.map((t, i) => `<li><b>${i + 1}</b>${t}</li>`).join('')}</ol>`;
  b.tray('Probate court', 'The will directs' , [0, [34, 20, 33, 29]], 'night', list(['Accept the will', 'Gather the assets', 'Pay debts and taxes', 'Distribute the rest']));
  b.tray('Plan, insurer or bank', 'The form directs', [0, [34, 73, 33, 22]], 'gold', list(['Receive claim and death certificate', 'Pay the person on the form']));
  b.box('Your children', 'named in the will', [0, [72.4, 0, 27.6, 69]]); b.box('Former spouse', 'still on the form', [0, 0, 0, 0, [72.4, 73, 27.6, 24]]);
  const R = 73.6, at = (x, y) => [x, y, 25.2, 9.4];
  [['Home', 'your name alone', 0], ['Brokerage account', 'your name alone', 1], ['Car and belongings', 'your name alone', 2]].forEach(([n, t, i]) =>
    b.slip(n, t, [at(0, 8 + i * 29), at(0, 8 + i * 12.4), at(36 + i * 2, 1.5 + i * 5.2), at(36 + i * 2, 1.5 + i * 5.2), at(R, 11.5 + i * 11)], ['', 'grey', 'grey under', 'grey under', 'grey']));
  b.slip('401(k)', ['names a beneficiary', 'names a beneficiary', 'names a beneficiary', 'names a beneficiary', 'names a former spouse'], [at(0, 22.5), at(0, 60), at(0, 60), at(38, 65.5), at(R, 84.5)], ['', 'mine', 'mine', 'mine under', 'mine picked']);
  [['Life insurance', 'names a beneficiary', 1], ['Savings account', 'payable on death', 2]].forEach(([n, t, i]) =>
    b.slip(n, t, [at(0, 22.5 + i * 29 - (i === 2 ? 0 : 0)), at(0, 60 + i * 12.4), at(0, 60 + i * 12.4), at(R, 44.5 + (i - 1) * 11)], ['', 'mine']));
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
], b => {
  const at = (x, y) => [x, y, 25.2, 9.4], R = 73.6;
  b.lab('In your own name', [[0, 0, 32]], 'ttl');
  b.box('Your living trust', ['empty until you fund it', 'titled in the trust’s name'], [[34, 10, 33, 54]], ['dash', 'mine']);
  b.tray(['Trustee: you', 'Trustee: you', 'Trustee: you', 'Trustee: the successor you named'], '', [[34, 0, 33, 10]], ['night cap', 'night cap', 'night cap', 'gold cap']);
  b.box('Your heirs', 'on your terms', [[72.4, 0, 27.6, 64]], ['', '', '', '', 'mine']);
  [['Home', 'the deed'], ['Brokerage account', 'the account title'], ['Business interest', 'the LLC units']].forEach(([n, t], i) =>
    b.slip(n, t, [at(0, 9 + i * 13), at(38, 24 + i * 12.6), at(38, 24 + i * 12.6), at(38, 24 + i * 12.6), at(R, 13 + i * 12.6)], ['', 'mine']));
  b.slip('Old bank account', ['the account title', 'still in your name'], [at(0, 48), at(0, 48), at(0, 48), at(0, 48), at(38, 68.5)], ['', 'grey', 'grey', 'grey', 'grey under']);
  b.slip('You', ['in charge of the trust', 'in charge of the trust', 'in charge of the trust', 'looked after'], [at(38, 84), at(38, 84), at(38, 84), at(38, 84), 0], ['', '', '', 'mine']);
  b.arrow('u', 45, 84, 19, 'you manage', 0, 2, 'left'); b.arrow('d', 56, 65, 18, 'you spend', 2, 2); b.arrow('d', 50.5, 65, 18, 'bills paid, care funded', 3, 3);
  b.box('Court guardianship', 'not used for the trust', [0, 0, 0, [72.4, 79, 27.6, 14], 0], 'dash');
  b.tray('Probate', 'court, time and cost', [0, 0, 0, 0, [34, 76, 33, 17]], 'night');
  b.arrow('u', 65.6, 75.5, 10.5, 'pour-over will', 4, 4);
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
], b => {
  const at = (x, y) => [x, y, 26, 9.6];
  b.box('Inside your taxable estate', '', [[0, 0, 30, 68]], 'shade');
  b.slip('You', ['hold no rights in the policy', 'give cash to the trust', 'give cash to the trust', 'at your death'], [at(2, 9)], ['', 'mine', 'mine', '']);
  b.slip('Business and real estate', `${M(ESTATE)}, slow to sell`, [at(2, 27)], '');
  b.slip(`Federal estate tax: ${M(BILL, 1)}`, ['', '', '', 'due in nine months', 'due in nine months, paid in cash'], [0, 0, 0, at(2, 54)], 'fed');
  b.box('The trust (ILIT)', 'outside your estate', [[40, 0, 27, 48]], 'mine');
  b.slip(`${M(POLICY)} policy`, 'owned by the trust', [[41.5, 25, 24, 10], [41.5, 25, 24, 10], [41.5, 25, 24, 10], 0], 'mine');
  b.slip(`${M(POLICY)} cash`, 'paid to the trust', [0, 0, 0, [41.5, 25, 24, 10]], 'mine goldfill');
  b.tray('Insurer', 'issues the policy', [[77, 0, 23, 15]], 'night');
  b.box('Your heirs', 'trust beneficiaries', [[77, 27, 23, 21]], ['', '', 'mine', '', 'mine']);
  b.arrow('r', 30, 13.5, 10, 'cash gift', 1, 2); b.arrow('r', 67, 8, 10, 'premium', 2, 2); b.arrow('r', 67, 40, 10, 'notice', 2, 2);
  b.arrow('l', 77, 8, 10, M(POLICY), 3, 3); b.arrow('l', 40, 42, 10, 'loan or purchase', 4, 4); b.arrow('r', 67, 40, 10, 'the rest', 4, 4);
  const x0 = 17, k = 83 / POLICY, cut = (POLICY - POLICY_TAX) * k;
  b.lab(`What heirs keep of a ${M(POLICY)} policy`, [[0, 72, 80]], 'ttl');
  b.lab('You own it', [[0, 80.5, 17]], 'row'); b.lab('The trust owns it', [[0, 90.5, 17]], 'row');
  b.bar(`${M(POLICY - POLICY_TAX, 1)} kept`, [[x0, 79, cut, 7.6]], 'grey'); b.bar(`${M(POLICY_TAX, 1)} tax`, [[x0 + cut, 79, 83 - cut, 7.6]], 'fed');
  b.bar('', [[x0, 89, 83, 7.6]], 'out'); b.bar(`${M(POLICY, 1)} kept`, [0, 0, 0, 0, [x0, 89, 83, 7.6]], 'gold');
  b.lab('Assumes the estate is already above the federal exemption. State estate tax would be extra.', [[0, 97.6, 100]], 'fine');
});

/* ===== 4. Dynasty trust ===== */
const GIFT = 10e6, LEFT = [0, 1, 2, 3].map(n => GIFT * Math.pow(1 - F.topRate, n));
makeStory('dynasty', [
  { rail: 'Fund it', h: 'Fund the trust and <em>allocate GST exemption.</em>',
    p: `You move ${M(GIFT)} into an irrevocable trust and apply the same amount of your ${M(F.gstExemption)} generation-skipping (GST) exemption. The gift also uses lifetime gift exemption, so no tax is due now.`,
    note: `The grey stack below is the same ${M(GIFT)} left outright, for comparison.`, kind: 'keep' },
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
    p: `${M(GIFT, 1)} stays in trust, against ${M(LEFT[3], 1)} outright. That gap assumes each heir’s own exemption is already used up. An heir with exemption to spare would lose less, or nothing.`, fact: [M(LEFT[0] - LEFT[3], 1), 'the difference after three deaths'],
    note: 'The trade-off: it’s irrevocable, heirs go through a trustee, and the assets get no step-up in basis at each death. State law decides how long it can last.', kind: 'keep',
    more: `<a class="out" href="${STRATEGIES}dynasty" target="_blank" rel="noopener">See the dynasty trust in Estate Tax Strategies</a>` }
], b => {
  const X = [0, 26.6, 53.2, 79.8], w = 20.2, A = 43, Af = 27, B = 93.5, Bf = 34, names = ['You', 'Children', 'Grandchildren', 'Great-grandchildren'];
  b.lab('Held in the trust', [[0, 8, 40]], 'ttl'); b.lab('Left outright', [[0, 51, 40]], 'ttl');
  names.forEach((n, i) => {
    const on = (...p) => [...Array(i).fill(0), p], left = LEFT[i] / GIFT * Bf, lost = i ? (LEFT[i - 1] - LEFT[i]) / GIFT * Bf : 0;
    b.lab(n, [[X[i], 0, w + 6]], 'who');
    b.bar('', [[X[i], A - Af, w, Af]], 'out'); b.bar('', [[X[i], B - Bf, w, Bf]], 'out');
    b.bar(M(GIFT, 1), on(X[i], A - Af, w, Af), 'gold tall');
    b.bar(M(LEFT[i], 1), on(X[i], B - left, w, left), 'grey tall');
    if (!i) return;
    b.bar(`–${M(LEFT[i - 1] - LEFT[i], 1)} tax`, on(X[i], B - left - lost, w, lost), 'fed');
    b.lab(`<b>0%</b>${['1st', '2nd', '3rd'][i - 1]}<br>death`, on(X[i] - 6.4, A - Af * .62, 6.4), 'gate'); b.lab(`<b class="fed">${PCT}</b>estate<br>tax`, on(X[i] - 6.4, B - Bf * .4, 6.4), 'gate');
  });
  b.lab('Growth is left out so the tax stands alone. Equal growth would scale both rows alike. Assumes heirs’ own exemptions are used up.', [[0, 96.6, 100]], 'fine');
});

}
