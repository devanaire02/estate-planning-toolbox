/* ===== Plain English: what each tool is, the way you'd explain it across a table, and the legal words worth knowing ===== */
const makePlain = () => ({
  will: ['Your instructions to the court. They say who gets what you own in your own name, who is in charge of handing it out, and who should look after your young children.', 'probate', 'executor'],
  poa: ['A set of keys to your finances, handed to someone you trust. If you’re in the hospital or can’t think clearly, they can pay your bills and deal with your bank.', 'agent', 'incapacity'],
  healthcare: ['Your voice in the hospital when you can’t speak. It says who makes medical decisions for you, and what you would want near the end of life.', 'agent', 'incapacity'],
  beneficiary: ['The name you wrote on the form for the account. When you die, the money goes straight to that person, even if your will says something else.', 'beneficiary', 'probate'],
  tod: ['A name tag on a bank account, a brokerage account or, in many states, a house. It’s still all yours today. When you die, it goes to the person on the tag.', 'beneficiary', 'probate'],
  guardian: ['Your answer to one question: who would raise the kids? A judge has the final say, but starts with the name you wrote down.', 'guardian'],
  hipaa: ['A permission slip. It lets doctors talk to the people you list. It doesn’t let those people make decisions for you.', 'agent'],
  letter: ['A note to the people who will be sorting things out: where the accounts are, who to call, and what you’d like for your funeral. It isn’t a legal document, so use your own words.', 'executor'],
  rlt: ['A box with your instructions taped to the lid. You put your home and accounts in it and use them as you always have. If you can’t manage, or when you die, the person you picked follows the instructions, usually without going to court.', 'trustee', 'retitle', 'probate'],
  pourover: ['A safety net under your living trust. Anything you forgot to put in the trust gets caught and sent there after you die, usually by way of the court.', 'retitle', 'probate'],
  ilit: ['A separate owner for your life insurance. Because the trust owns the policy and you don’t, the payout generally isn’t counted when your estate is taxed.', 'irrevocable', 'trustee', 'exemption'],
  snt: ['A fund that pays for the extras for someone with a disability. The money isn’t in their name, so it generally doesn’t count against benefits such as SSI or Medicaid.', 'trustee', 'means'],
  shelter: ['Two pots for the spouse who’s left. Both can support them for life. What remains goes to the people the first spouse chose, and both spouses’ tax exemptions can be used.', 'exemption', 'stepup'],
  testamentary: ['A trust that waits inside your will and starts when you die. Someone you pick holds the money and pays it out over time, so a young heir doesn’t get it all at once.', 'trustee', 'probate'],
  gifts: ['Two ways to give to a child now. A 529 is for education, and you stay in charge of it. A UTMA is the child’s own money, and they take it over as a young adult.', 'exclusion', 'exemption'],
  buysell: ['A deal business owners make ahead of time. It says who can buy a share if someone dies, gets sick or leaves, what the price is, and where the money comes from.', 'incapacity'],
  grat: ['You put something you expect to grow in a trust, and the trust pays you back over a few years. If it grows faster than a rate the IRS sets, the extra goes to your family with little or no gift tax.', 'hurdle', 'irrevocable'],
  idgt: ['You sell something to a family trust and take an IOU instead of cash. The trust pays you back with interest. Growth beyond that belongs to your family, outside your estate.', 'note', 'stepup', 'irrevocable'],
  slat: ['A gift to a trust that can still help your husband or wife. The money is outside your estate, but some can come back to your household through them. That door closes if you divorce or they die.', 'exemption', 'irrevocable'],
  qprt: ['You give your house to your children, but keep the right to live in it for a set number of years. Because they have to wait for it, the gift is counted at less than the full value of the house.', 'stepup', 'irrevocable'],
  flp: ['A family company that holds your property or investments. You run it and give small shares to family. A small share with no say in how things are run can be valued below its slice of the whole, so each gift uses less exemption.', 'limited', 'exemption'],
  dynasty: ['A family fund built to outlast the people it helps. It can support your children, then your grandchildren, but none of them owns it, so it generally isn’t taxed in their estates.', 'gst', 'stepup', 'irrevocable'],
  charitable: ['One pot, two turns. With a CRT, you’re paid first and a charity gets what’s left. With a CLT, the charity is paid first and your family gets what’s left.', 'basis', 'irrevocable'],
  dapt: ['A locked box you may still be paid from. If someone sues you years from now, they may not be able to reach what’s inside. Only some states allow it, and it has to be in place well before any trouble.', 'creditor', 'irrevocable']
});
const makeWords = () => ({
  probate: ['Probate', 'The court process that accepts a will, pays debts and passes on what’s left.'],
  executor: ['Executor', 'The person your will puts in charge of carrying it out.'],
  agent: ['Agent', 'The person you choose to act for you.'],
  incapacity: ['Incapacity', 'When illness or injury leaves you unable to make your own decisions.'],
  beneficiary: ['Beneficiary', 'The person, trust or charity named to receive something.'],
  guardian: ['Guardian', 'The person a court appoints to care for a child.'],
  trustee: ['Trustee', 'The person or company that manages a trust and follows its rules.'],
  retitle: ['Retitle', 'Change the name on a deed or an account, here from yours to the trust’s.'],
  irrevocable: ['Irrevocable', 'Generally can’t be changed or canceled once it’s in place.'],
  exemption: ['Exemption', `How much you can pass on before estate or gift tax applies. The federal amount is ${M(F.fedExemption)} per person in ${YEAR}.`],
  exclusion: ['Annual exclusion', `What you can give each person every year without using your exemption: ${D(F.annualExclusion)} in ${YEAR}.`],
  stepup: ['Step-up in basis', 'At death, the cost used to figure capital gains tax resets to its value that day for most assets, though not for retirement accounts. If it has grown, heirs owe less when they sell.'],
  basis: ['Low-basis asset', 'Something worth much more now than you paid for it, so selling it brings a large taxable gain.'],
  means: ['Means-tested benefits', 'Public benefits with limits on income and savings, such as SSI and Medicaid.'],
  hurdle: ['Hurdle rate', 'An interest rate the IRS sets each month. Only growth above it passes to your family.'],
  note: ['Note', 'A written promise to repay, with interest. An IOU.'],
  limited: ['Limited interest', 'A share that gives its owner a stake in the value, but no say in how it’s run.'],
  gst: ['GST tax', `A separate tax on money that skips a generation, such as a gift to a grandchild. It has its own ${M(F.gstExemption)} exemption.`],
  creditor: ['Creditor', 'Anyone you owe, including someone who wins a lawsuit against you.']
});

/* Questions people actually ask, and the tools that answer each one */
const QUESTIONS = [
  ['act', 'Who acts for you if you can’t?', ['poa', 'healthcare', 'hipaa', 'rlt']],
  ['children', 'Who would raise your children?', ['guardian', 'will', 'testamentary', 'letter']],
  ['receive', 'Who receives what, how and when?', ['will', 'beneficiary', 'tod', 'testamentary', 'snt']],
  ['private', 'What stays private and out of court?', ['rlt', 'beneficiary', 'tod']],
  ['business', 'What happens to the business?', ['buysell', 'flp', 'ilit']],
  ['tax', 'What tax is due, and how is it paid?', ['shelter', 'ilit', 'gifts', 'slat', 'grat']]
];

/* Who inherits: the first of these that applies controls the asset */
const RUNGS = [
  ['The beneficiary form', 'Retirement accounts, life insurance, TOD and POD accounts', 'Outside probate'],
  ['The name on the title', 'Joint owners with survivorship rights, and anything a trust owns', 'Outside probate'],
  ['The will', 'Whatever is left, usually assets in your name alone', 'Through probate'],
  ['State law', 'Only when there is no valid will', 'Through probate']
];
const DROPS = [
  ['IRA', 'the form names your son', 'The form <em>decides.</em>', 'Your son is paid directly. It doesn’t matter what the will says.'],
  ['Home', 'owned jointly with your spouse', 'The title <em>decides.</em>', 'There’s no form on a jointly owned home. With survivorship rights, your spouse becomes the sole owner when you die.'],
  ['Brokerage account', 'your name alone', 'The will <em>decides.</em>', 'No form and no joint owner, so it goes through probate, and the will says who receives it.'],
  ['Brokerage account', 'your name alone, and no valid will', 'State law <em>decides.</em>', 'It still goes through probate. The state’s list of heirs takes the place of your wishes.']
];
