// Twin City Cannabis — editorial blog posts.
// Hand-written long-form content in Josh's voice: warm, direct, plain-English,
// no em dashes, honest, Minnesota-specific. This is the layer that competitors
// with programmatic-only pages can't match: real guidance, backed by our live
// price data where it counts.
//
// Dates are spread across the site's real lifetime (launched 2026-04-05), so the
// blog reflects a genuine publishing cadence from day one. Never date a post
// before launch, and never reference an event that post-dates its own date.
//
// Each post: { slug, title, dek, date (YYYY-MM-DD), updated, category, read,
//   body (HTML), related:[{href,label}] }. Newest date sorts first on the index.

module.exports = [
  {
    slug: 'first-time-dispensary-guide-minnesota',
    title: 'Your first time at a Minnesota dispensary: what to actually expect',
    dek: 'You walk in, you show your ID, you leave with something good. Here is the whole thing, start to finish, with none of the mystery.',
    date: '2026-04-12',
    updated: '2026-04-12',
    category: 'Getting started',
    read: 6,
    body: `
<p>The first trip to a dispensary trips people up for no good reason. It is a store. You are an adult. You are allowed to be there. But the counter can feel like a lot the first time, so here is exactly how it goes so you walk in already knowing the moves.</p>

<h2>Bring a real ID and be 21</h2>
<p>Minnesota adult-use cannabis is for people 21 and older, and every licensed shop checks a government ID at the door or the counter. A driver's license, state ID, or passport all work. No ID, no sale. That is not the shop being difficult, it is the law they keep their license under.</p>

<h2>Bring cash (or expect a workaround)</h2>
<p>Because cannabis is still federally illegal, most dispensaries can't run a normal credit card. You will usually see cash, debit through a cash-back system, or an ATM in the lobby. Bring cash and you skip the fees. This surprises first-timers more than anything else, so plan for it.</p>

<h2>You do not have to know what you want</h2>
<p>The person behind the counter is called a budtender, and helping a nervous first-timer is the best part of their day. Tell them the truth: "I have never done this, I want to feel relaxed but not wrecked, and I don't want to be up all night." That one sentence gets you better service than any amount of pretending you know the lingo.</p>

<h2>Start low, especially with edibles</h2>
<p>If you take one thing from this page: edibles hit slow and hit hard. A standard dose in Minnesota is often 5mg of THC per piece, and a full gummy can be more than a first-timer needs. Start with 2.5 to 5mg, wait a full two hours, and do not stack a second one because "nothing is happening." We wrote a whole <a href="/blog/edibles-dosing-guide-minnesota/">edibles dosing guide</a> because this is where people have their one bad night.</p>

<h2>Know roughly what you'll pay before you go</h2>
<p>Prices swing a lot between shops for the exact same product. That is the entire reason this site exists. Before you drive anywhere, it is worth a look at <a href="/cheapest-cannabis-twin-cities/">where cannabis is cheapest in the Twin Cities right now</a> and the <a href="/dispensaries/">full dispensary list</a> so you are not overpaying by 30 percent for the same eighth two miles away.</p>

<h2>What you can walk out with</h2>
<p>Adults 21+ can buy and carry up to two ounces of flower in public, plus concentrate and edibles within the state limits. The full breakdown of what is legal lives on our <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> page. For a first visit you will not come close to any limit.</p>

<p>That is it. Walk in, show ID, tell the budtender the truth, start low, and use the price tools so you don't overpay. You have got this.</p>
`,
    related: [
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing for beginners' },
      { href: '/cheapest-cannabis-twin-cities/', label: 'Where cannabis is cheapest' },
      { href: '/minnesota-cannabis-laws/', label: 'Minnesota cannabis laws' },
    ],
  },

  {
    slug: 'how-to-save-money-minnesota-dispensaries',
    title: 'How to actually save money at Minnesota dispensaries',
    dek: 'The same product can cost wildly different amounts two miles apart. Here is how to stop overpaying, using the price data most shoppers never check.',
    date: '2026-04-26',
    updated: '2026-04-26',
    category: 'Saving money',
    read: 7,
    body: `
<p>Here is the thing nobody at the counter will tell you: the price you are about to pay is not the price. It is one shop's price, on one day, and the shop down the road might have the same jar for ten dollars less. We track prices across the metro every day, so let me hand you the shortcuts.</p>

<h2>1. Compare before you drive, not after</h2>
<p>Cannabis is not priced like milk. The same category, the same potency, sometimes the same brand, can vary 20 to 40 percent between two shops in the same suburb. The fix is boring and it works: check the price first. Our <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> and the city pages like <a href="/cheapest-flower-minneapolis/">cheapest flower in Minneapolis</a> exist for exactly this. Two minutes of looking can save you a real amount of money.</p>

<h2>2. Buy the bigger size, do the per-gram math</h2>
<p>An eighth (3.5g) feels like the default, but quarters and half-ounces almost always cost less per gram. If you know you will use it, buying up a size is the single easiest discount in cannabis. Do the division: total price divided by grams. The bigger jar usually wins on a per-gram basis, sometimes by a lot.</p>

<h2>3. Chase the deals, they are constant</h2>
<p>Dispensaries run specials the way grocery stores run sales, because they are competing hard for a new market. First-time-customer discounts, daily deals, and price drops are everywhere. We pull live price drops onto our <a href="/weed-deals-twin-cities/">Twin Cities weed deals</a> page so you can see what actually got cheaper today instead of guessing.</p>

<h2>4. Do not pay for the THC number</h2>
<p>Shops price higher-THC flower like it is better, and shoppers pay it. Potency on the label is a lab number, not a promise of a better time, and it is often inconsistent between labs anyway. Mid-range THC flower is frequently the best value in the case. More on why in our piece on <a href="/blog/thc-percentage-myth-minnesota/">reading a dispensary menu</a>.</p>

<h2>5. Bring cash</h2>
<p>Card workarounds at dispensaries usually carry a fee of a few dollars per transaction, and it adds up fast if you go often. Cash skips it entirely. Hit the ATM before you go, not the one in the lobby that charges its own fee.</p>

<h2>6. Watch the tax</h2>
<p>Minnesota adds a cannabis tax on top of regular sales tax, so the shelf price is not the out-the-door price. It is not huge, but it is real, and it is the same everywhere, so it does not change which shop is cheapest. Our <a href="/tax-calculator/">tax calculator</a> shows you the real total before you get to the register.</p>

<p>None of this is complicated. Compare first, size up, ride the deals, ignore the THC ego number, pay cash. Do those and you will quietly spend less than almost everyone else in the shop.</p>
`,
    related: [
      { href: '/cheapest-cannabis-twin-cities/', label: 'Cheapest cannabis, Twin Cities' },
      { href: '/weed-deals-twin-cities/', label: 'Live weed deals' },
      { href: '/blog/thc-percentage-myth-minnesota/', label: 'The THC percentage myth' },
    ],
  },

  {
    slug: 'edibles-dosing-guide-minnesota',
    title: 'Edibles dosing for beginners: how many milligrams is right?',
    dek: 'The number one first-timer mistake is one too many gummies. Here is a calm, honest dosing guide so your first edible is a good story, not a cautionary one.',
    date: '2026-05-17',
    updated: '2026-05-17',
    category: 'Getting started',
    read: 6,
    body: `
<p>Almost everyone who has a rough night with cannabis has the same story: they ate an edible, felt nothing for an hour, ate more, and then the first one arrived with the second one right behind it. Edibles are wonderful and forgiving once you respect the timing. Here is how to get it right.</p>

<h2>Why edibles are different</h2>
<p>When you eat THC, your liver processes it before it reaches you. That does two things: it takes longer to feel (often 45 minutes to 2 hours), and it tends to feel stronger and last longer than inhaling. So the feedback loop that keeps you safe with a joint, take a puff, wait a second, feel it, does not work with a gummy. You have to dose on the clock, not on the feeling.</p>

<h2>The starting numbers</h2>
<ul>
  <li><strong>2.5mg</strong>: a true beginner dose. Light, functional, hard to overdo.</li>
  <li><strong>5mg</strong>: a standard single dose for many people. This is often one piece in Minnesota.</li>
  <li><strong>10mg</strong>: a full dose for someone with some tolerance. Too much for a first time.</li>
  <li><strong>20mg and up</strong>: regular-user territory. Not a beginner number.</li>
</ul>
<p>If it is your first time, start at 2.5 to 5mg. Split a gummy if you have to. There is no prize for starting high.</p>

<h2>The one rule that prevents every bad night</h2>
<p><strong>Wait two full hours before taking any more.</strong> Set a timer. Do not redose because "it is not working." It is working, it is just in your liver. This single habit is the difference between a mellow evening and lying on the couch deciding you are dying (you are not, but it does not feel like it).</p>

<h2>Set yourself up well</h2>
<p>Have a little food in your stomach, but not a huge meal. Have water. Be somewhere you feel safe with nowhere you need to be. Do not mix with alcohol your first time, it sharpens the greenout. And never drive, which is not just good sense, it is the law. See our <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> page on driving.</p>

<h2>If you took too much</h2>
<p>You cannot fatally overdose on cannabis, and it will pass. Find a calm spot, drink water, breathe slow, and let time do the work. Some people swear by black peppercorns (chew a couple, the terpenes may take the edge off). Mostly, it just needs to wear off. It always does.</p>

<h2>Reading the label</h2>
<p>Minnesota edibles list THC per piece and per package. A package might be "100mg, 10 pieces," which means 10mg each, already a strong single dose. Always divide the package total by the number of pieces so you know what one bite actually is. Want to compare products by price and dose? Start with our live <a href="/cheapest-edible-minneapolis/">cheapest edibles</a> pages and use the <a href="/dosage-calculator/">dosage calculator</a>.</p>

<p>Respect the two hours and edibles become the easiest, most pleasant way in. Rush them and you get the story everyone regrets telling. Your call, but now you know.</p>
`,
    related: [
      { href: '/dosage-calculator/', label: 'Dosage calculator' },
      { href: '/cheapest-edible-minneapolis/', label: 'Cheapest edibles, Minneapolis' },
      { href: '/blog/first-time-dispensary-guide-minnesota/', label: 'Your first dispensary visit' },
    ],
  },

  {
    slug: 'cannabis-for-sleep-minnesota',
    title: 'Cannabis for sleep in Minnesota: an honest guide',
    dek: 'People do not want to be high, they want to fall asleep. Here is an honest look at what tends to work, what to buy, and where to find it for less.',
    date: '2026-06-07',
    updated: '2026-06-07',
    category: 'Wellness',
    read: 7,
    body: `
<p>A huge number of people trying cannabis right now are not chasing a party. They are lying awake at 2am and they want out. Cannabis is not a miracle and it is not for everyone, but a lot of Minnesotans say it helps them get to sleep. Here is the honest version, without the wellness fluff.</p>

<h2>What tends to help sleep</h2>
<p>The pieces that come up again and again for sleep:</p>
<ul>
  <li><strong>A modest THC dose,</strong> often in an edible so it lasts through the night. Too much THC can actually backfire and leave you wired, which is why dose matters more than potency.</li>
  <li><strong>CBN,</strong> a compound some products add specifically for sleep. The research is early, but many people find CBN-forward "sleep" gummies mellow.</li>
  <li><strong>Some CBD alongside the THC,</strong> which tends to soften the edges and reduce the racing-mind feeling.</li>
  <li><strong>Products labeled indica or "nighttime,"</strong> which is a loose guide more than a law, but shops lean that way for a reason.</li>
</ul>

<h2>Dose it like a sleep aid, not a party</h2>
<p>For sleep you want just enough to feel calm and drowsy, not high. That is usually a low edible dose, 2.5 to 5mg, taken about an hour before bed. Higher is not better here, it is often worse. If you are new to edibles, read our <a href="/blog/edibles-dosing-guide-minnesota/">dosing guide</a> first, the two-hour rule still applies.</p>

<h2>An honest caveat</h2>
<p>Cannabis can help you fall asleep, but heavy nightly THC use is linked to lighter, less restful REM sleep over time, and some people feel groggy the next morning. It is a tool, not a cure. If your sleep problem is serious or ongoing, it is worth talking to a doctor rather than self-medicating forever. Use it as a bridge, not a permanent crutch.</p>

<h2>What to buy and where to save</h2>
<p>Sleep-focused gummies and tinctures are some of the fastest-growing products on Minnesota shelves, and prices vary a lot between shops. Rather than pay whatever the nearest store charges, compare first. Our live <a href="/cheapest-edible-minneapolis/">cheapest edibles</a> pages track gummy prices across the metro, and the full <a href="/products/edible/">edibles category</a> lets you browse what is in stock right now. A CBN sleep gummy at one shop can cost noticeably more than the same style down the road.</p>

<p>Start low, dose an hour before bed, do not lean on it every single night, and do not overpay. That is the whole honest playbook.</p>
`,
    related: [
      { href: '/cheapest-edible-minneapolis/', label: 'Cheapest edibles, Minneapolis' },
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
      { href: '/products/edible/', label: 'Browse edibles' },
    ],
  },

  {
    slug: 'medical-card-vs-recreational-minnesota',
    title: 'Do you still need a medical card in Minnesota?',
    dek: 'Now that adult-use is legal, a lot of people are asking whether the medical program is still worth it. Here is the straight answer.',
    date: '2026-06-28',
    updated: '2026-06-28',
    category: 'Laws & basics',
    read: 5,
    body: `
<p>Minnesota had a medical cannabis program for years before adult-use arrived. Now that any adult 21+ can walk into a dispensary, people keep asking the same thing: is the medical card still worth keeping, or getting? For most people the honest answer is no, but not for everyone.</p>

<h2>What changed</h2>
<p>Before, a medical card was the only legal way to buy cannabis in Minnesota. Now it is not. Adults 21 and over can buy at any licensed adult-use dispensary with just an ID. That removed the main reason most people had a card in the first place. If you were a card holder purely for access, adult-use covers you now.</p>

<h2>Who still benefits from a medical card</h2>
<ul>
  <li><strong>Patients under 21</strong> with a qualifying condition, since adult-use is 21+ only.</li>
  <li><strong>People who want higher possession or purchase amounts</strong> than the adult-use limits allow.</li>
  <li><strong>Patients who rely on specific medical products or formulations</strong> and a consistent supply.</li>
  <li><strong>Anyone who benefits from the guidance</strong> of the medical program and its pharmacists.</li>
</ul>

<h2>Who does not need one</h2>
<p>If you are 21 or older, buying normal amounts, and using cannabis to relax, sleep, or unwind, you almost certainly do not need a medical card anymore. The adult-use market is simpler, often cheaper, and there is no application, fee, or doctor's visit. You just go.</p>

<h2>The practical move</h2>
<p>For the vast majority of adults, the answer is to skip the card and shop the adult-use market smartly. That means comparing prices instead of defaulting to the nearest shop, which is the whole point of this site. See <a href="/dispensaries/">every licensed dispensary</a> and <a href="/cheapest-cannabis-twin-cities/">where it is cheapest right now</a>. If you have a real medical need, especially if you are under 21 or need specific products, look into the medical program directly through the state. For everyone else, welcome to the easy version.</p>

<p>For the full rundown of what is legal without a card, our <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> page has the limits in plain English.</p>
`,
    related: [
      { href: '/minnesota-cannabis-laws/', label: 'Minnesota cannabis laws' },
      { href: '/dispensaries/', label: 'Every licensed dispensary' },
      { href: '/cheapest-cannabis-twin-cities/', label: 'Where it is cheapest' },
    ],
  },

  {
    slug: 'growing-cannabis-at-home-minnesota',
    title: 'Growing cannabis at home in Minnesota: the legal basics',
    dek: 'Minnesota lets adults grow their own. Here is what the law actually allows, plus an honest take on whether it is worth it.',
    date: '2026-07-19',
    updated: '2026-07-19',
    category: 'Laws & basics',
    read: 6,
    body: `
<p>One of the quietly great things about Minnesota's cannabis law is that you are allowed to grow your own. Not everyone should, but the option is real, and the rules are simpler than people assume. Here is the plain version.</p>

<h2>What the law allows</h2>
<ul>
  <li>Adults <strong>21 and older</strong> can grow cannabis at home.</li>
  <li>Up to <strong>8 plants per household</strong>, with no more than <strong>4 mature (flowering) at once.</strong> That is per household, not per person, so a house of roommates still shares the same 8.</li>
  <li>Plants must be in an <strong>enclosed, locked space</strong> that is <strong>not visible from a public place.</strong> A locked yard, a locked room, a locked tent. Not the front porch.</li>
</ul>
<p>The full set of limits lives on our <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> page.</p>

<h2>Indoor vs outdoor in a Minnesota climate</h2>
<p>Our growing season is short and our winters are not a suggestion. Outdoor plants go in after the frost risk passes in late May and need to finish before the cold returns in the fall, which is a tight window. A lot of Minnesota growers go indoors with a tent and a light for control, or start indoors and move out. Outdoor is cheaper and simpler but weather-dependent. Indoor is more setup and more electricity but far more reliable.</p>

<h2>The honest cost reality</h2>
<p>People imagine home growing is free weed. The plants are cheap, everything around them is not. A basic indoor setup, a tent, a light, fans, soil or a medium, nutrients, runs a few hundred dollars up front, plus electricity. Your first grow will not be your best. If you enjoy growing things, it is a genuinely rewarding hobby and eventually a real saver. If you just want cannabis for less money this month, honestly, comparing shop prices on our <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis</a> pages will save you faster than a grow tent.</p>

<h2>Who home growing is actually for</h2>
<p>It is for the person who likes the process, wants specific strains, and thinks in seasons, not weekends. If that is you, start small, keep it locked and private per the law, and enjoy it. If it is not you, there is no shame in letting the licensed shops do the hard part and just shopping smart.</p>
`,
    related: [
      { href: '/minnesota-cannabis-laws/', label: 'Minnesota cannabis laws' },
      { href: '/cheapest-cannabis-twin-cities/', label: 'Cheapest cannabis' },
      { href: '/blog/first-time-dispensary-guide-minnesota/', label: 'First dispensary visit' },
    ],
  },

  {
    slug: 'thc-percentage-myth-minnesota',
    title: 'THC percentage is not potency: how to actually read a dispensary menu',
    dek: 'The biggest number on the label is the one shoppers trust most and understand least. Here is what actually matters when you read a menu.',
    date: '2026-08-01',
    updated: '2026-08-01',
    category: 'Buying smart',
    read: 6,
    body: `
<p>Walk into any dispensary and watch what people do: they scan for the highest THC number and buy that. Shops know it, so they price by that number. It is the single most expensive habit in cannabis, and it is built on a misunderstanding. Let me save you money.</p>

<h2>THC percentage is not "how high you get"</h2>
<p>A 30 percent flower is not twice as good as a 15 percent flower. The number is a lab measurement of one compound, and the experience of cannabis comes from a whole mix of compounds working together, plus your dose, your tolerance, and your body. Past a certain point, more THC on the label mostly means a higher price, not a better night.</p>

<h2>Lab numbers are inconsistent anyway</h2>
<p>Different testing labs report different numbers for similar flower, and there is real pressure in the industry to test high because shoppers pay for it. So the 28 percent on one jar and the 24 percent on another may not mean what you think. Treat the THC figure as a rough range, not a precise score.</p>

<h2>What actually matters on the menu</h2>
<ul>
  <li><strong>Price per gram.</strong> The honest value number. Divide total price by grams and compare across the case.</li>
  <li><strong>How fresh it is.</strong> Recent harvest or packaging dates beat a slightly higher THC number on old flower.</li>
  <li><strong>The type and how it fits your goal.</strong> Something labeled for daytime vs nighttime tells you more about your evening than the THC figure does. Our <a href="/blog/cannabis-for-sleep-minnesota/">sleep guide</a> gets into this.</li>
  <li><strong>Smell and look, if you can.</strong> Good flower is a sensory thing, not a spreadsheet.</li>
</ul>

<h2>The move that saves real money</h2>
<p>Buy mid-range THC flower from a fresh batch at a shop with a good per-gram price, and you will spend less and, more often than not, enjoy it just as much. That means comparing prices instead of chasing the biggest number at the nearest store. Our <a href="/cheapest-flower-minneapolis/">cheapest flower</a> pages and the <a href="/cheapest-cannabis-twin-cities/">metro-wide tracker</a> do the comparison for you.</p>

<p>Stop paying a premium for a lab number that does not deliver what you think it does. Shop the value, not the ego stat, and your budget will thank you.</p>
`,
    related: [
      { href: '/cheapest-flower-minneapolis/', label: 'Cheapest flower, Minneapolis' },
      { href: '/blog/how-to-save-money-minnesota-dispensaries/', label: 'How to save money' },
      { href: '/blog/cannabis-for-sleep-minnesota/', label: 'Cannabis for sleep' },
    ],
  },

  {
    slug: 'cbd-vs-thc-minnesota',
    title: 'CBD vs THC: what is the difference and which one do you want?',
    dek: 'Two letters apart, worlds apart in how they feel. A plain-English guide to the two compounds you keep seeing on Minnesota labels.',
    date: '2026-04-19',
    updated: '2026-04-19',
    category: 'Getting started',
    read: 5,
    body: `
<p>Every product on a Minnesota shelf lists two numbers that matter most: THC and CBD. If those letters are a blur to you, here is the short, honest version so you can read a label and know what you are actually buying.</p>

<h2>THC is the one that gets you high</h2>
<p>THC is the compound responsible for the classic cannabis feeling: euphoria, relaxation, the head-and-body change most people mean when they say "high." More THC, stronger effect, up to a point. It is what recreational products are built around.</p>

<h2>CBD does not get you high</h2>
<p>CBD is the calm cousin. On its own it will not make you feel intoxicated. People reach for it for a sense of ease, for winding down, and for taking the edge off without the head change. You will see CBD-only products and CBD-heavy tinctures marketed for exactly that.</p>

<h2>They work well together</h2>
<p>Here is the useful part: CBD tends to soften THC. A product with some CBD alongside the THC often feels smoother, less racy, and less likely to tip into anxiety. If THC alone has ever made you feel wound up, a more balanced THC-to-CBD product is worth trying. Our <a href="/blog/cannabis-for-anxiety-minnesota/">anxiety guide</a> gets into this.</p>

<h2>How to read the ratio</h2>
<p>Labels often show a ratio like 1:1 (equal THC and CBD), 2:1, or high-THC with little CBD. A rough guide:</p>
<ul>
  <li><strong>High THC, low CBD:</strong> strongest classic high. Standard recreational flower and most edibles.</li>
  <li><strong>Balanced (1:1 or 2:1):</strong> gentler, more functional, good for newer users.</li>
  <li><strong>High CBD, low THC:</strong> calm and clear-headed, minimal intoxication.</li>
</ul>

<h2>Which do you want?</h2>
<p>If you want the full cannabis experience, THC-forward. If you want to feel calmer while staying clear, lean toward balanced or CBD-forward. There is no wrong answer, just the one that fits your evening. Not sure what to grab? Compare what is in stock and what it costs on our <a href="/products/">product pages</a> before you buy, and a good budtender will point you the right way.</p>
`,
    related: [
      { href: '/blog/first-time-dispensary-guide-minnesota/', label: 'Your first dispensary visit' },
      { href: '/blog/cannabis-for-anxiety-minnesota/', label: 'Cannabis for anxiety' },
      { href: '/products/', label: 'Browse products' },
    ],
  },

  {
    slug: 'indica-sativa-hybrid-minnesota',
    title: 'Indica, sativa, hybrid: does the label actually mean anything?',
    dek: 'Every menu sorts weed into three buckets. The truth about what those words tell you, and what they do not.',
    date: '2026-05-03',
    updated: '2026-05-03',
    category: 'Buying smart',
    read: 6,
    body: `
<p>Walk into any dispensary and everything is sorted into indica, sativa, or hybrid. Shoppers treat it like gospel: indica for the couch, sativa for energy. The reality is messier, and knowing the truth will make you a better, cheaper shopper.</p>

<h2>The classic shorthand</h2>
<ul>
  <li><strong>Indica:</strong> marketed as relaxing, body-heavy, good for night and sleep.</li>
  <li><strong>Sativa:</strong> marketed as uplifting, heady, good for daytime and doing things.</li>
  <li><strong>Hybrid:</strong> a blend of both, which in practice is almost everything now.</li>
</ul>
<p>As a loose starting point, this shorthand is fine. If you want to wind down, the indica shelf is a reasonable place to look.</p>

<h2>Why it is only half true</h2>
<p>Here is what the budtender may not stress: the indica-versus-sativa split is more about the plant's shape and lineage than a promise of how it will feel. Modern cannabis is so crossbred that almost everything is a hybrid, and two "indicas" can feel completely different. The actual experience comes from the specific chemistry of that batch plus your own body and dose, not the category label.</p>

<h2>What predicts the feeling better</h2>
<p>If you want a better guess than the three-bucket label, look at the whole picture: the specific strain's reputation, the terpene profile if the shop lists it, the THC and CBD balance (see our <a href="/blog/cbd-vs-thc-minnesota/">CBD vs THC guide</a>), and honestly, what has worked for you before. Your own track record beats the label every time.</p>

<h2>How to actually use it</h2>
<p>Use the indica/sativa label as a rough filter, not a guarantee. Tell the budtender the effect you want ("relaxed but not asleep") instead of just asking for an indica. And do not pay a premium chasing a category. Compare prices on the same shelf, because the label does not justify a higher price. Our <a href="/cheapest-flower-minneapolis/">cheapest flower</a> pages help you find the value.</p>
`,
    related: [
      { href: '/blog/thc-percentage-myth-minnesota/', label: 'The THC percentage myth' },
      { href: '/blog/cbd-vs-thc-minnesota/', label: 'CBD vs THC' },
      { href: '/cheapest-flower-minneapolis/', label: 'Cheapest flower' },
    ],
  },

  {
    slug: 'flower-vapes-edibles-minnesota',
    title: 'Flower, vapes, or edibles: which is right for you?',
    dek: 'Same plant, three very different experiences. Here is how to pick the format that fits what you actually want.',
    date: '2026-05-24',
    updated: '2026-05-24',
    category: 'Getting started',
    read: 6,
    body: `
<p>New shoppers often fixate on strains when the bigger decision is the format. Flower, a vape, or an edible will shape your night more than the name on the jar. Here is how the three actually differ.</p>

<h2>Flower</h2>
<p>The classic: dried cannabis you grind and smoke. Effects arrive in minutes and fade over an hour or two, which makes it easy to control. The tradeoff is the smoke and the smell. Good for people who want the ritual and quick, adjustable effects. It is also usually the best value per dose. See our <a href="/blog/thc-percentage-myth-minnesota/">guide to reading a flower menu</a>.</p>

<h2>Vapes</h2>
<p>A cartridge or disposable that heats cannabis oil into vapor. Like flower, it hits fast and fades in an hour or so, but it is discreet, nearly odorless, and portable. The tradeoff is that you are buying processed oil, and quality varies, so buy from licensed shops. Good for convenience and discretion.</p>

<h2>Edibles</h2>
<p>Gummies, chocolates, drinks. The big difference: they take 45 minutes to 2 hours to kick in and last much longer, often several hours. They are smoke-free and easy, but they are also where beginners get in trouble by taking too much too soon. If you go this route, read our <a href="/blog/edibles-dosing-guide-minnesota/">edibles dosing guide</a> first, and respect the two-hour rule.</p>

<h2>Quick picker</h2>
<ul>
  <li><strong>Want control and value?</strong> Flower.</li>
  <li><strong>Want discreet and portable?</strong> Vape.</li>
  <li><strong>Want smoke-free and long-lasting?</strong> Edible, dosed low.</li>
</ul>
<p>Most people end up keeping a couple of formats around for different moods. Start with one, keep the dose modest, and compare what each costs across shops on our <a href="/cheapest-cannabis-twin-cities/">price pages</a> before you commit.</p>
`,
    related: [
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
      { href: '/blog/first-time-dispensary-guide-minnesota/', label: 'Your first dispensary visit' },
      { href: '/cheapest-cannabis-twin-cities/', label: 'Compare prices' },
    ],
  },

  {
    slug: 'cannabis-for-anxiety-minnesota',
    title: 'Cannabis for anxiety in Minnesota: what helps and what backfires',
    dek: 'Cannabis can feel calming or make anxiety worse, and the difference is mostly dose and chemistry. An honest guide to staying on the calm side.',
    date: '2026-06-14',
    updated: '2026-06-14',
    category: 'Wellness',
    read: 7,
    body: `
<p>A lot of people try cannabis hoping it will quiet their anxiety, and many say it does. But cannabis is genuinely two-faced here: the same plant that relaxes one person at one dose can spike another person into a racing-heart spiral. The good news is the difference is mostly predictable. Here is how to land on the calm side.</p>

<h2>The core rule: low and slow</h2>
<p>Most cannabis-induced anxiety comes from too much THC, too fast. High doses can flip relaxation into paranoia and a pounding heart. If anxiety is your concern, start with the lowest reasonable dose and give it time. With edibles that means 2.5mg and the <a href="/blog/edibles-dosing-guide-minnesota/">two-hour wait</a>. With flower or a vape, one small amount and pause.</p>

<h2>Let CBD do the work</h2>
<p>CBD tends to take the edge off THC and reduce the racy feeling. For anxiety, a balanced product (some CBD alongside the THC) or a CBD-forward one is often far more comfortable than high-THC anything. Our <a href="/blog/cbd-vs-thc-minnesota/">CBD vs THC guide</a> explains the ratios to look for.</p>

<h2>What tends to backfire</h2>
<ul>
  <li><strong>Chasing high THC.</strong> The big number is the fast track to anxiety for sensitive people.</li>
  <li><strong>Redosing edibles early.</strong> The delay tricks people into doubling up. Do not.</li>
  <li><strong>Mixing with a lot of caffeine or alcohol.</strong> Both can sharpen the jittery side.</li>
  <li><strong>A stressful setting.</strong> Set and setting are real. Start somewhere you feel safe.</li>
</ul>

<h2>If anxiety hits anyway</h2>
<p>It passes, always. Find a calm spot, slow your breathing, drink water, remind yourself you are safe and this is temporary. It will fade as the dose wears off.</p>

<h2>The honest caveat</h2>
<p>For some people, especially with heavy use, cannabis makes baseline anxiety worse over time, not better. It can be a helpful tool for the occasional rough evening, but it is not a treatment for an anxiety disorder. If anxiety is running your life, that is a conversation for a doctor, not a dispensary. Used thoughtfully and in small amounts, though, a lot of Minnesotans find it genuinely settling.</p>
`,
    related: [
      { href: '/blog/cbd-vs-thc-minnesota/', label: 'CBD vs THC' },
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
      { href: '/blog/cannabis-for-sleep-minnesota/', label: 'Cannabis for sleep' },
    ],
  },

  {
    slug: 'how-much-does-weed-cost-minnesota',
    title: 'How much does weed actually cost in Minnesota?',
    dek: 'A real, plain-numbers breakdown of what you pay for flower, edibles, and carts in the Twin Cities, and why the same product swings so much.',
    date: '2026-07-05',
    updated: '2026-07-05',
    category: 'Saving money',
    read: 6,
    body: `
<p>People ask this constantly and get vague answers. Since we track prices across the metro every day, here is a straight look at what cannabis actually costs in Minnesota and where your money goes.</p>

<h2>The rough going rates</h2>
<p>Prices move daily and vary by shop, but as a ballpark for the Twin Cities market:</p>
<ul>
  <li><strong>An eighth of flower (3.5g):</strong> commonly lands in the low-to-mid tens of dollars, with budget and premium ends well outside that.</li>
  <li><strong>Larger flower (quarter, half, ounce):</strong> cheaper per gram the more you buy.</li>
  <li><strong>Edibles:</strong> a pack of gummies is typically an affordable single purchase, priced by total milligrams.</li>
  <li><strong>Vape carts:</strong> priced by size and quality, usually a mid-range single-item buy.</li>
</ul>
<p>For the actual current numbers, do not trust a blog's ballpark, check the live board. Our <a href="/minnesota-cannabis-prices/">Minnesota cannabis prices page</a> computes the median and typical range for every category from live menus daily, and pages like <a href="/cheapest-flower-minneapolis/">cheapest flower in Minneapolis</a> show real prices updated daily.</p>

<h2>Why the same product costs different amounts</h2>
<p>Two shops can price the identical jar 20 to 40 percent apart. It comes down to their supplier deals, their margins, their location, and how aggressively they are competing. This is the single biggest reason to compare before you buy, and the reason this whole site exists.</p>

<h2>Do not forget the tax</h2>
<p>Minnesota adds a cannabis tax on top of regular sales tax, so the shelf price is not the register price. It is the same everywhere, so it does not change which shop is cheapest, but it does change your total. Our <a href="/tax-calculator/">tax calculator</a> gives you the real out-the-door number.</p>

<h2>The takeaway</h2>
<p>There is no single price for weed in Minnesota, there is a range, and where you land in that range is mostly up to whether you compared first. Two minutes on the price pages routinely saves more than the coffee you would grab on the way. For the full playbook, see <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money at Minnesota dispensaries</a>.</p>
`,
    related: [
      { href: '/cheapest-cannabis-twin-cities/', label: 'Cheapest cannabis tracker' },
      { href: '/blog/how-to-save-money-minnesota-dispensaries/', label: 'How to save money' },
      { href: '/tax-calculator/', label: 'Tax calculator' },
    ],
  },

  {
    slug: 'can-you-get-fired-cannabis-minnesota',
    title: 'Can you get fired for legal cannabis in Minnesota?',
    dek: 'It is legal, but your job has its own rules. A plain-English look at what Minnesota protects, what it does not, and where the gray areas are.',
    date: '2026-07-12',
    updated: '2026-07-12',
    category: 'Laws & basics',
    read: 6,
    body: `
<p>Cannabis is legal for adults in Minnesota, but "legal" and "your boss is fine with it" are two different things. This is one of the most-searched cannabis questions in the state, and the honest answer is: it depends, and there are real gray areas. Here is the plain version.</p>

<h2>Off-the-clock use has some protection</h2>
<p>Minnesota law generally treats lawful cannabis use on your own time, off company property, more like a legal off-duty activity than automatic grounds for firing. In broad strokes, using legally on a Saturday is not, by itself, something most employers can treat as misconduct.</p>

<h2>But work impairment is not protected</h2>
<p>Being impaired at work, using on the job, or possessing cannabis on company property is a different story, and employers can act on that. The protection is for what you do on your own time, not for showing up affected.</p>

<h2>The big exceptions</h2>
<ul>
  <li><strong>Safety-sensitive jobs</strong> (driving, heavy equipment, certain medical and safety roles) have much stricter rules.</li>
  <li><strong>Federal employers and federally regulated work</strong> still follow federal law, where cannabis remains illegal.</li>
  <li><strong>Jobs with federal contracts or funding</strong> may enforce their own drug-free policies.</li>
</ul>

<h2>The testing gray area</h2>
<p>Drug tests detect cannabis for days or weeks after use, long after any impairment is gone. That gap is exactly where disputes happen, and the rules continue to evolve. If your job drug tests, know your employer's written policy before you assume you are covered.</p>

<h2>The practical advice</h2>
<p>Know your workplace policy, never use or be impaired on the job, and be especially careful in safety-sensitive or federally connected roles. This is general information, not legal advice, and if your job is genuinely on the line, talk to an employment attorney. For what is legal in the state generally, see our <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> page.</p>
`,
    related: [
      { href: '/minnesota-cannabis-laws/', label: 'Minnesota cannabis laws' },
      { href: '/blog/cannabis-and-driving-minnesota/', label: 'Cannabis and driving' },
      { href: '/blog/medical-card-vs-recreational-minnesota/', label: 'Medical card vs recreational' },
    ],
  },

  {
    slug: 'cannabis-and-driving-minnesota',
    title: 'Cannabis and driving in Minnesota: the law and the reality',
    dek: 'There is no breathalyzer for weed, but there is a DUI. What the law says, how it is enforced, and how to stay safe and legal.',
    date: '2026-07-26',
    updated: '2026-07-26',
    category: 'Laws & basics',
    read: 5,
    body: `
<p>Legal cannabis has not changed one thing: driving impaired is still a crime in Minnesota, and cannabis counts. This is where a fun night turns into a serious legal problem fast, so it is worth being clear-eyed about.</p>

<h2>The law</h2>
<p>It is illegal to drive under the influence of cannabis in Minnesota, full stop. Unlike alcohol, there is no simple per-se number like a 0.08 blood level. Impairment is judged by the officer, field sobriety tests, and evidence, which actually makes it less predictable, not more forgiving.</p>

<h2>Why the "how much is too much" question has no clean answer</h2>
<p>THC affects people differently and lingers in the body long after the high fades, so a blood test does not cleanly prove impairment the way a breathalyzer does for alcohol. That means there is no safe number to point to. The only reliable rule is: if you have used, do not drive.</p>

<h2>It is not just the driver</h2>
<p>Open cannabis in the vehicle is not allowed, and that includes passengers using in the car. Keep product sealed and stored, treat it like an open-container situation, and do not consume on the road.</p>

<h2>The safe move</h2>
<ul>
  <li>Do not drive after using. Give it real time, and remember edibles last for hours.</li>
  <li>Keep cannabis sealed and out of reach while driving, ideally in the trunk.</li>
  <li>Line up a ride the way you would after drinking. Same principle, same stakes.</li>
</ul>
<p>Legalization made buying easy. It did not make driving high okay. Plan the ride home before you use, and the rest of it stays fun. For the full set of state rules, see our <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> page.</p>
`,
    related: [
      { href: '/minnesota-cannabis-laws/', label: 'Minnesota cannabis laws' },
      { href: '/blog/can-you-get-fired-cannabis-minnesota/', label: 'Can you get fired for cannabis?' },
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
    ],
  },

  {
    slug: 'minnesota-cannabis-market-mid-2026',
    title: 'Minnesota’s cannabis market in mid-2026: where things stand',
    dek: 'A snapshot of the state’s young adult-use market: more shops opening, prices settling, and what it means for shoppers right now.',
    date: '2026-08-03',
    updated: '2026-08-03',
    category: 'Market watch',
    read: 5,
    body: `
<p>Minnesota's adult-use market is still young, and it is moving fast. Here is a plain snapshot of where things stand in the middle of 2026 and what it means for you as a shopper. We will keep updating this beat as the market grows.</p>

<h2>More shops, more competition</h2>
<p>New licensed dispensaries keep opening across the metro and greater Minnesota, and more competition is good news for shoppers: it pushes prices down and deals up. We track every licensed dispensary we can find on our <a href="/dispensaries/">dispensary directory</a>, and the list keeps growing.</p>

<h2>Prices are still all over the map</h2>
<p>In a maturing market, prices for the same product still swing a lot between shops as everyone figures out their footing. That volatility is exactly why comparing pays off right now more than it will once the market settles. Our <a href="/cheapest-cannabis-twin-cities/">price tracker</a> follows the daily movement.</p>

<h2>Selection is widening</h2>
<p>The range of products on shelves keeps expanding, from basic flower and gummies to a growing variety of vapes, drinks, and specialty edibles. More choice is great, but it also makes it easier to overpay or over-buy, so the fundamentals still apply: start low, compare prices, ignore the THC ego number.</p>

<h2>What it means for you</h2>
<p>Right now is a shopper-friendly moment: lots of competition, frequent deals, and prices that reward anyone willing to look before they buy. The single best habit in this market is comparing first. See <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a> and check <a href="/weed-deals-twin-cities/">today's deals</a> before your next trip.</p>
`,
    related: [
      { href: '/cheapest-cannabis-twin-cities/', label: 'Price tracker' },
      { href: '/weed-deals-twin-cities/', label: 'Today’s deals' },
      { href: '/dispensaries/', label: 'Dispensary directory' },
    ],
  },

  {
    slug: 'where-can-you-use-cannabis-minnesota',
    title: 'Where you can (and can’t) legally use cannabis in Minnesota',
    dek: 'It’s legal to buy, but not legal to use just anywhere. Here’s the plain map of where you’re fine, where you’re not, and the gray areas in between.',
    date: '2026-04-15',
    updated: '2026-04-15',
    category: 'Laws & basics',
    read: 5,
    body: `
<p>Buying cannabis in Minnesota is the easy part now. Using it is where people get tripped up, because "legal" does not mean "anywhere." The rules are mostly common sense once you see them laid out, so here is the honest map.</p>

<h2>Where you're fine</h2>
<p>The main one, really the heart of it, is <strong>private property with the owner's okay</strong>. Your own home, your own yard, a friend's place if they're good with it. If you own it or you're welcome there, you're on solid ground.</p>

<h2>Where you're not</h2>
<ul>
  <li><strong>In public.</strong> Sidewalks, parks, streets, sitting in your parked car downtown. Public use is not allowed, same spirit as an open container of alcohol.</li>
  <li><strong>In a vehicle, ever.</strong> Not as the driver, not as a passenger, not even parked. Keep it sealed and stored. More on that in our <a href="/blog/cannabis-and-driving-minnesota/">cannabis and driving guide</a>.</li>
  <li><strong>Anywhere smoking is already banned.</strong> Bars, restaurants, most workplaces, indoor public spaces. If you couldn't light a cigarette there, you can't light a joint.</li>
  <li><strong>On federal land.</strong> The one people forget. National parks and federal buildings still follow federal law, where cannabis is illegal. Voyageurs National Park counts.</li>
  <li><strong>On school grounds.</strong> No surprise there.</li>
</ul>

<h2>The renter gray area</h2>
<p>If you rent, your lease can prohibit smoking, and landlords are allowed to say no to smoking cannabis on the property. A lot of them are fine with edibles or a vape and less fine with smoke and smell. Read your lease, and when in doubt, ask. This is a big reason edibles and <a href="/blog/cannabis-tinctures-minnesota/">tinctures</a> are so popular with apartment dwellers: they sidestep the whole smoke question.</p>

<h2>Hotels and events</h2>
<p>Hotels almost always ban smoking of any kind, cannabis included, and will charge you for it. Outdoor events and festivals set their own rules. The theme just repeats: private and permitted is your green light, public or someone else's "no" is your red light.</p>

<h2>The rule to remember</h2>
<p>If you're somewhere private and the person in charge is okay with it, you're good. If you're in public, in a car, or on federal ground, you're not. Everything else is a version of those two. For the full set of state limits, our <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> page has the numbers.</p>
`,
    related: [
      { href: '/minnesota-cannabis-laws/', label: 'Minnesota cannabis laws' },
      { href: '/blog/cannabis-and-driving-minnesota/', label: 'Cannabis and driving' },
      { href: '/blog/first-time-dispensary-guide-minnesota/', label: 'Your first dispensary visit' },
    ],
  },

  {
    slug: 'concentrates-dabs-minnesota',
    title: 'Concentrates and dabs, explained without the intimidation',
    dek: 'Wax, shatter, rosin, live resin. The strongest stuff in the shop looks scary and isn’t, once someone explains it plainly. Here’s that explanation.',
    date: '2026-05-10',
    updated: '2026-05-10',
    category: 'Getting started',
    read: 6,
    body: `
<p>Walk past the concentrate case and it can feel like a different world: little jars of amber goo, words like shatter and live rosin, and prices that make flower look cheap. Concentrates are just cannabis with everything but the good part stripped away. Strong, yes. Complicated, no.</p>

<h2>What a concentrate actually is</h2>
<p>Take cannabis flower, pull out the resin, the sticky part loaded with THC and terpenes, and leave the plant material behind. What's left is a concentrate. Because you've removed the filler, what remains is far more potent by weight, often several times stronger than flower. That's the whole idea, and the whole reason to respect it.</p>

<h2>The types, quickly</h2>
<ul>
  <li><strong>Shatter, wax, budder:</strong> different textures of the same basic idea. Shatter is glassy, wax is soft, budder is creamy. Effect-wise they're similar.</li>
  <li><strong>Live resin:</strong> made from fresh-frozen plants instead of dried, which keeps more of the aromatic terpenes. Fuller flavor, and a favorite for exactly that reason.</li>
  <li><strong>Rosin and live rosin:</strong> made with just heat and pressure, no solvents at all. The clean, premium end of the shelf, and priced like it.</li>
</ul>

<h2>How people use it</h2>
<p>The classic method is dabbing: a tiny amount vaporized on a hot surface and inhaled. It hits fast and hard. If dabbing sounds like a lot of gear, the easier on-ramp is a <strong>concentrate vape cartridge</strong>, the same potency idea in a pocket-friendly form. Our <a href="/blog/flower-vapes-edibles-minnesota/">flower vs vapes vs edibles guide</a> covers where carts fit.</p>

<h2>Start smaller than you think</h2>
<p>This is the one rule that matters. A dab the size of a crumb can equal a whole bowl of flower. If you're coming from flower, a concentrate will surprise you. Take the smallest amount, wait, and go from there. Overdoing it won't hurt you, but it can turn into a very heavy, couch-locked hour you didn't plan on.</p>

<h2>Is it worth it?</h2>
<p>For experienced users, concentrates are efficient and flavorful, and rosin in particular is a genuine craft product. For a beginner, they're not the place to start, flower or a low edible is friendlier. But once you know your tolerance, a good live rosin is one of the nicer things in the shop. Compare what's in stock and what it costs on our <a href="/products/concentrate/">concentrates page</a>, since prices swing a lot.</p>
`,
    related: [
      { href: '/blog/flower-vapes-edibles-minnesota/', label: 'Flower, vapes, or edibles' },
      { href: '/blog/thc-percentage-myth-minnesota/', label: 'The THC percentage myth' },
      { href: '/products/concentrate/', label: 'Browse concentrates' },
    ],
  },

  {
    slug: 'tolerance-break-minnesota',
    title: 'How to take a tolerance break (without white-knuckling it)',
    dek: 'If it takes more and more to feel less and less, your tolerance is the problem, not the weed. Here’s how to reset it, painlessly.',
    date: '2026-05-31',
    updated: '2026-05-31',
    category: 'Wellness',
    read: 5,
    body: `
<p>Here's a pattern a lot of regular users notice and few talk about: the amount that used to feel great now barely registers, so you use more, and the ceiling just keeps climbing. That's tolerance, and the fix isn't stronger weed. It's a break.</p>

<h2>Why it climbs</h2>
<p>Use THC often enough and your body quietly turns down the receptors it acts on. Nothing is wrong with you, it's just adaptation. The good news is it reverses, and faster than people expect.</p>

<h2>How long a reset takes</h2>
<p>You do not need a month of misery. Most people feel a real difference after <strong>48 to 72 hours</strong>, and a week resets you most of the way. Two weeks and you're close to a clean slate. Even a couple of days off makes your next session noticeably better, which is the part that surprises people.</p>

<h2>Making it easier</h2>
<ul>
  <li><strong>Pick your window on purpose.</strong> A busy stretch, a work trip, anything that fills the evenings you'd normally use. Idle time is the enemy.</li>
  <li><strong>Swap the ritual, not just the substance.</strong> If your habit is "unwind at nine," give nine something else to do: a walk, tea, a show, the sauna. The routine is half of it.</li>
  <li><strong>Expect sleep to get weird for a few nights.</strong> Vivid dreams and lighter sleep are common early and pass. It's your REM sleep coming back, which is honestly a sign it's working. See our <a href="/blog/cannabis-for-sleep-minnesota/">sleep guide</a>.</li>
  <li><strong>Go all the way to zero.</strong> Cutting down to a little bit keeps the receptors engaged and drags the whole thing out. A clean break is shorter than a half one.</li>
</ul>

<h2>Coming back</h2>
<p>The mistake is picking up right where you left off. Your tolerance dropped, so your old dose is now a big dose. Start low, the way a beginner would, and enjoy how little it takes. That's the entire payoff: the same feeling for a fraction of the cannabis, which is easier on your body and your wallet. Do this every so often and you'll quietly spend less, which pairs well with our <a href="/blog/how-to-save-money-minnesota-dispensaries/">saving-money guide</a>.</p>
`,
    related: [
      { href: '/blog/how-to-save-money-minnesota-dispensaries/', label: 'How to save money' },
      { href: '/blog/cannabis-for-sleep-minnesota/', label: 'Cannabis for sleep' },
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
    ],
  },

  {
    slug: 'cannabis-for-pain-minnesota',
    title: 'Cannabis for pain in Minnesota: an honest look',
    dek: 'A lot of people are trading the pill bottle for the dispensary. Here’s what tends to help, what to stay realistic about, and how to start.',
    date: '2026-06-21',
    updated: '2026-06-21',
    category: 'Wellness',
    read: 7,
    body: `
<p>Pain is one of the biggest reasons people walk into a dispensary now, especially folks who'd rather not lean on prescription painkillers. A lot of them say it helps. It's also oversold, so here's the honest, non-hype version.</p>

<h2>What it tends to help with</h2>
<p>Cannabis has the most real-world traction with <strong>chronic pain</strong>: the ongoing kind from arthritis, old injuries, nerve pain, tight muscles, and inflammation. It's less of a fit for sharp, acute pain, a broken bone is not a job for a gummy. But for the dull, all-day ache that wears you down, a lot of people find it takes the edge off and, maybe just as important, makes the pain easier to live with.</p>

<h2>What to reach for</h2>
<ul>
  <li><strong>A balanced THC-to-CBD product.</strong> CBD is the piece people most often associate with the body-calming side, and it tends to soften THC's head change. Many people managing pain prefer a 1:1 over high-THC anything. See our <a href="/blog/cbd-vs-thc-minnesota/">CBD vs THC guide</a>.</li>
  <li><strong>Edibles or tinctures for all-day coverage.</strong> They last for hours, which suits pain that doesn't clock out. Read the <a href="/blog/edibles-dosing-guide-minnesota/">dosing guide</a> first.</li>
  <li><strong>Topicals for one spot.</strong> A cannabis balm rubbed on a sore knee or shoulder works locally and won't get you high at all. Underrated for joint and muscle pain.</li>
</ul>

<h2>Start low, and be patient</h2>
<p>Managing pain is a dialing-in process, not a one-shot. Start with a low dose, give it real time, and notice what actually changes. Chasing a high is not the goal here, a steady low-level effect is, and that usually comes from modest doses used consistently rather than big ones.</p>

<h2>The honest part</h2>
<p>Cannabis is a tool for living with pain, not a cure for what's causing it. Some people use it alongside physical therapy, movement, and a doctor's guidance. Whether it belongs anywhere near your other medication is a question for that doctor, not for us. If your pain is serious or new, that's a conversation for a doctor, not just a budtender. Used realistically, though, plenty of Minnesotans have found it genuinely changes their day. Compare products and prices on our <a href="/products/">product pages</a> before you settle on one.</p>
`,
    related: [
      { href: '/blog/cbd-vs-thc-minnesota/', label: 'CBD vs THC' },
      { href: '/blog/cannabis-tinctures-minnesota/', label: 'Cannabis tinctures' },
      { href: '/blog/cannabis-for-sleep-minnesota/', label: 'Cannabis for sleep' },
    ],
  },

  {
    slug: 'cannabis-tinctures-minnesota',
    title: 'What cannabis tinctures are, and who they’re actually for',
    dek: 'The little bottle with the dropper is one of the most useful products in the shop, and one of the most overlooked. Here’s the case for it.',
    date: '2026-07-02',
    updated: '2026-07-02',
    category: 'Getting started',
    read: 5,
    body: `
<p>Tinctures are the quiet workhorse of the dispensary. No smoke, no gummy sugar, no gear. Just a small bottle of cannabis-infused liquid and a dropper. They don't get the attention flower and edibles do, and that's a shame, because for a lot of people they're the most practical thing on the shelf.</p>

<h2>What a tincture is</h2>
<p>Cannabis extract in a carrier liquid, usually an oil, dosed out by the drop or the dropper. You measure a small amount, and that's your dose. The appeal is <strong>control</strong>: you can take a precise, low amount and nudge it up over time, which is harder to do with a gummy you have to cut in half.</p>

<h2>Two ways to take it, two different speeds</h2>
<ul>
  <li><strong>Under the tongue:</strong> hold it there for a minute before swallowing and some absorbs directly, so it can kick in faster than an edible, often within 15 to 45 minutes.</li>
  <li><strong>Swallowed or in a drink:</strong> now it behaves like an edible, slower to start and longer to last, so the same two-hour patience rule applies. See the <a href="/blog/edibles-dosing-guide-minnesota/">dosing guide</a>.</li>
</ul>

<h2>Who they're for</h2>
<p>Tinctures shine for a few kinds of people. Anyone who doesn't want to smoke but wants more precision than a fixed-dose gummy. Anyone managing something all day, like <a href="/blog/cannabis-for-pain-minnesota/">pain</a> or <a href="/blog/cannabis-for-anxiety-minnesota/">anxiety</a>, who wants to fine-tune a low steady dose. And beginners, honestly, because starting at two or three drops is about as gentle and controllable as cannabis gets.</p>

<h2>The catch</h2>
<p>They're understated. No ritual, no flavor of the week, just a calm, functional product. If you want the experience of cannabis, flower delivers that. If you want the effect with the least fuss, a tincture is hard to beat. Browse what's in stock and compare prices on our <a href="/products/tincture/">tinctures page</a>.</p>
`,
    related: [
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
      { href: '/blog/cannabis-for-pain-minnesota/', label: 'Cannabis for pain' },
      { href: '/blog/cbd-vs-thc-minnesota/', label: 'CBD vs THC' },
    ],
  },

  {
    slug: 'how-to-store-cannabis-minnesota',
    title: 'How to store your cannabis so it doesn’t go stale',
    dek: 'You paid good money for it. A few small habits keep flower fresh for months instead of letting it dry into harsh dust.',
    date: '2026-07-30',
    updated: '2026-07-30',
    category: 'Buying smart',
    read: 4,
    body: `
<p>Cannabis is a plant product, and like anything from a plant, it degrades. Light, air, heat, and humidity are what get it. Store it carelessly and in a few weeks good flower turns dry, harsh, and weaker. Store it right and it holds up for months. The fixes are cheap and easy.</p>

<h2>The four enemies</h2>
<ul>
  <li><strong>Light:</strong> UV breaks down the potency. Keep it in the dark.</li>
  <li><strong>Air:</strong> oxygen dries it out and degrades it. Keep it sealed.</li>
  <li><strong>Heat:</strong> warmth dries and damages it. Keep it cool.</li>
  <li><strong>Humidity:</strong> too dry and it's harsh, too damp and you risk mold. Aim for the middle.</li>
</ul>

<h2>What to actually do</h2>
<p>The single best upgrade is an <strong>airtight glass container kept somewhere cool and dark</strong>, a cabinet or a drawer, not a sunny windowsill. Glass beats plastic, which can hold static and pull at the trichomes. That one move solves most of it.</p>
<p>For the humidity piece, drop a small <strong>two-way humidity pack</strong> (the little packets sold at any dispensary) into the jar. It holds flower right at the sweet spot so it never dries to dust or gets damp. A couple of dollars, and it's the difference between flower that's smooth in a month and flower that's harsh.</p>

<h2>What not to do</h2>
<ul>
  <li><strong>Don't freeze it.</strong> The cold makes the trichomes brittle and they snap off, and that's where the good stuff lives. The fridge isn't great either, too much humidity swing.</li>
  <li><strong>Don't leave it in the grinder or a baggie.</strong> Both dry it out fast.</li>
  <li><strong>Don't store it in the car.</strong> Heat aside, loose cannabis in a vehicle is its own legal headache, see our <a href="/blog/cannabis-and-driving-minnesota/">driving guide</a>.</li>
</ul>

<p>Do the simple version, a sealed glass jar with a humidity pack in a cool dark spot, and the cannabis you bought is still good the last week you use it. That's money saved, which is the whole spirit of our <a href="/blog/how-to-save-money-minnesota-dispensaries/">saving-money guide</a>.</p>
`,
    related: [
      { href: '/blog/how-to-save-money-minnesota-dispensaries/', label: 'How to save money' },
      { href: '/blog/thc-percentage-myth-minnesota/', label: 'The THC percentage myth' },
      { href: '/blog/cannabis-and-driving-minnesota/', label: 'Cannabis and driving' },
    ],
  },

  {
    slug: 'cannabis-topicals-minnesota',
    title: 'Cannabis topicals: for the body, not the head',
    dek: 'Balms, lotions, and patches you rub on instead of ingest. The most underrated shelf in the dispensary, especially if you don’t want to feel high at all.',
    date: '2026-04-22',
    updated: '2026-04-22',
    category: 'Getting started',
    read: 5,
    body: `
<p>There's a whole shelf at the dispensary for people who don't want to get high. That sounds like a joke, but topicals, the balms, lotions, and patches you apply to your skin, are exactly that: cannabis for your body with your head left completely out of it.</p>

<h2>How they work</h2>
<p>Rub a cannabis balm into a sore shoulder and the cannabinoids work locally, right where you put them, interacting with receptors in the skin and tissue. Standard topicals generally aren't absorbed into the bloodstream in any meaningful way, which means <strong>no high, no impairment, nothing to schedule your day around</strong>. It's the reason topicals are the one product category people share with their skeptical parents.</p>

<h2>What people use them for</h2>
<ul>
  <li><strong>Sore muscles and joints.</strong> The classic use: knees, shoulders, lower backs, hands. Massage it in and give it half an hour or so before you judge it.</li>
  <li><strong>Localized aches</strong> from workouts, yard work, or just being a person over forty.</li>
  <li><strong>Skin comfort.</strong> Many are built like quality lotions with cannabinoids added, and some people use them for general skin irritation.</li>
</ul>
<p>For deeper or all-over pain, a topical alone usually isn't enough, that's where the ingestible route comes in. Our <a href="/blog/cannabis-for-pain-minnesota/">cannabis for pain guide</a> covers how people combine the two.</p>

<h2>Reading the options</h2>
<p>You'll see THC topicals, CBD topicals, and blends, plus warming or cooling versions with menthol or arnica along for the ride. The honest truth: for a rub-on product, the THC-vs-CBD question matters less than it does for anything you ingest, since neither is getting to your head. Pick by feel, scent, and price. And prices vary plenty, so check the <a href="/products/topical/">topicals shelf</a> across shops before you buy.</p>

<h2>Who should start here</h2>
<p>If you're cannabis-curious but wary, a topical is the softest possible entry: zero high, zero dosing anxiety, just a balm people reach for on sore spots. Worst case, you own a nice lotion. Best case, it becomes the thing you reach for before bed instead of another pill.</p>
`,
    related: [
      { href: '/blog/cannabis-for-pain-minnesota/', label: 'Cannabis for pain' },
      { href: '/products/topical/', label: 'Browse topicals' },
      { href: '/blog/cbd-vs-thc-minnesota/', label: 'CBD vs THC' },
    ],
  },

  {
    slug: 'pre-rolls-minnesota',
    title: 'Pre-rolls: what you’re actually buying (and how not to buy a dud)',
    dek: 'The grab-and-go joint is the easiest purchase in the shop, and the easiest place to get mediocre flower. Here’s how to tell the good ones from the shake.',
    date: '2026-06-10',
    updated: '2026-06-10',
    category: 'Buying smart',
    read: 5,
    body: `
<p>A pre-roll is exactly what it sounds like: a joint someone else rolled, ready to light. No grinder, no papers, no skill required. It's the single easiest way to buy cannabis, and it's also, historically, where dispensaries have hidden their least impressive flower. Both things are true, so here's how to buy the good kind.</p>

<h2>The honest reputation problem</h2>
<p>In a lot of markets, pre-rolls got a reputation as the hot-dog of cannabis: made from trim and shake, the leftovers from processing flower. Some still are. But the category has genuinely improved, and plenty of shops now roll pre-rolls from the same whole flower they sell in jars. Your job is telling one from the other.</p>

<h2>What separates a good pre-roll</h2>
<ul>
  <li><strong>"Whole flower" on the label.</strong> That's the phrase you want. It means ground buds, not floor sweepings.</li>
  <li><strong>A named strain.</strong> A pre-roll labeled with the same strain as the jar next to it is a good sign. A vague "hybrid blend" is a shrug in label form.</li>
  <li><strong>Even, firm packing.</strong> A quality roll feels consistent, not pinched at one end with a loose paper cone of dust at the other.</li>
  <li><strong>Freshness.</strong> Pre-rolls dry out faster than jarred flower because they're already ground. A shop that moves inventory beats a dusty display case.</li>
</ul>

<h2>The infused ones</h2>
<p>You'll also see infused pre-rolls, coated or filled with concentrate. They're significantly stronger than they look, closer to <a href="/blog/concentrates-dabs-minnesota/">dab territory</a> than a casual joint. Great value per session for experienced users, a lot for a newcomer. Know which one you're picking up.</p>

<h2>When a pre-roll is the right call</h2>
<p>Sharing at a gathering, trying a strain without committing to an eighth, or just wanting zero friction on a Friday. For regular use, buying flower and rolling your own is cheaper per gram, that's just math. Compare <a href="/cheapest-pre-roll-minneapolis/">pre-roll prices across the metro</a> and you'll see the spread is real.</p>
`,
    related: [
      { href: '/cheapest-pre-roll-minneapolis/', label: 'Cheapest pre-rolls' },
      { href: '/blog/thc-percentage-myth-minnesota/', label: 'The THC percentage myth' },
      { href: '/blog/concentrates-dabs-minnesota/', label: 'Concentrates and dabs' },
    ],
  },

  {
    slug: 'thc-drinks-minnesota',
    title: 'THC drinks: why Minnesota fell in love with the cannabis seltzer',
    dek: 'Nowhere in America drinks its weed quite like Minnesota. How THC beverages became the state’s signature product, and how to drink them smart.',
    date: '2026-06-24',
    updated: '2026-06-24',
    category: 'Getting started',
    read: 6,
    body: `
<p>Every legal state has a personality, and Minnesota's is carbonated. Thanks to our unusual head start, hemp-derived THC drinks were legal here before full legalization even arrived, and this state built a beverage culture nobody else has. Breweries pivoted, liquor stores stocked seltzers, and "want a THC seltzer?" became a normal thing to hear at a lake cabin. It's the most Minnesota thing about Minnesota cannabis.</p>

<h2>Why drinks hit different</h2>
<p>A THC beverage is an edible you sip. It goes through your digestive system like a gummy, but because it's liquid, many people feel it a bit sooner, often within 15 to 45 minutes, and the social ritual matters as much as the chemistry: a cold can in hand fills the exact spot a beer used to. That's why drinks became the go-to for people cutting back on alcohol. Same porch, same toast, no hangover.</p>

<h2>The dosing math</h2>
<p>Most Minnesota drinks come in friendly sizes: <strong>2.5mg and 5mg cans</strong> are everywhere, with 10mg for the seasoned. That makes them one of the easiest products to dose, a 2.5mg seltzer is about as gentle as THC gets. The mistakes are the same as any edible: drinking a second can because the first "isn't working," or treating a 10mg can like a light beer. The <a href="/blog/edibles-dosing-guide-minnesota/">edibles dosing rules</a> apply, just in beverage form: sip, wait, then decide.</p>

<h2>One honest warning</h2>
<p>Drinks go down easy, that's their charm and their trap. A seltzer disappears in twenty minutes on a hot dock. Pace them the way you'd pace real drinks at minimum, and if you're new, make can two a plain sparkling water while you wait for can one to arrive.</p>

<h2>Where to find them</h2>
<p>Beverages are on the menu at nearly every dispensary, and prices swing more than you'd think for the same style of can. Our live <a href="/cheapest-beverage-minneapolis/">cheapest THC beverages</a> pages track them across the metro, and the <a href="/products/beverage/">beverage category</a> shows what's in stock right now.</p>
`,
    related: [
      { href: '/cheapest-beverage-minneapolis/', label: 'Cheapest THC drinks' },
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
      { href: '/products/beverage/', label: 'Browse beverages' },
    ],
  },

  {
    slug: 'gifting-cannabis-minnesota',
    title: 'Can you gift cannabis in Minnesota? The sharing rules, explained',
    dek: 'Passing a joint, giving a friend a gummy, bringing an eighth to a party. What’s actually legal when cannabis changes hands without money.',
    date: '2026-07-08',
    updated: '2026-07-08',
    category: 'Laws & basics',
    read: 4,
    body: `
<p>Someone's birthday is coming up and you know exactly what they'd enjoy. Or a friend wants to try what you've been raving about. Can you just... give them cannabis? In Minnesota, mostly yes, and the rules are simpler than people fear. Here's the plain version.</p>

<h2>Adults can share with adults</h2>
<p>Minnesota law allows adults 21 and over to <strong>give cannabis to other adults 21 and over</strong>, within the same possession limits that apply to carrying it yourself, up to two ounces of flower or the equivalent. No money, no problem. Passing a joint at a backyard fire, gifting a nice eighth, splitting a pack of gummies with a friend, all fine between adults.</p>

<h2>Where "gifting" goes wrong</h2>
<ul>
  <li><strong>Anything that smells like a sale.</strong> "Gifting" cannabis with a purchase, a $60 sticker that comes with a free eighth, is the oldest trick in the gray market and it is not legal. A gift attached to money changing hands is a sale without a license.</li>
  <li><strong>Anyone under 21.</strong> Giving cannabis to a minor is a serious crime, full stop. Not your younger sibling, not your 19-year-old coworker.</li>
  <li><strong>Gifting across state lines.</strong> Mailing an eighth to your friend in Wisconsin crosses into federal territory. Don't. Cannabis bought here stays here, the <a href="/minnesota-cannabis-laws/">state rules</a> end at the border.</li>
</ul>

<h2>Gift ideas that actually land</h2>
<p>If you're gifting a newcomer, skip the strongest thing you love and pick something gentle: a low-dose <a href="/blog/thc-drinks-minnesota/">THC seltzer</a>, 2.5mg gummies, or a nice <a href="/blog/cannabis-topicals-minnesota/">topical balm</a> for the friend who'd rather not get high at all. Pair it with a one-line dosing tip, that's the difference between a great gift and a rough Tuesday for someone you like. And compare prices first on our <a href="/cheapest-cannabis-twin-cities/">price tracker</a>, because a thoughtful gift doesn't need to be an overpriced one.</p>
`,
    related: [
      { href: '/minnesota-cannabis-laws/', label: 'Minnesota cannabis laws' },
      { href: '/blog/thc-drinks-minnesota/', label: 'THC drinks' },
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
    ],
  },

  {
    slug: 'traveling-with-cannabis-minnesota',
    title: 'Traveling with cannabis: what Minnesotans need to know',
    dek: 'It’s legal here. It’s not legal everywhere, and it’s never legal in the air. The rules for road trips, flights, and the cabin up north.',
    date: '2026-08-10',
    updated: '2026-08-10',
    category: 'Laws & basics',
    read: 5,
    body: `
<p>You bought it legally, so you can bring it along, right? Sometimes. The rules of traveling with cannabis have one core principle: <strong>legality stops at the border</strong>, and sometimes sooner. Here's what that means for the trips Minnesotans actually take.</p>

<h2>Within Minnesota: yes, stored right</h2>
<p>Adults can transport cannabis inside the state, up to the two-ounce public limit, as long as it's sealed and out of reach while driving, think trunk, not cupholder. The full car rules are in our <a href="/blog/cannabis-and-driving-minnesota/">driving guide</a>. The cabin up north? As long as it's in Minnesota and it's your property or your host is fine with it, you're good.</p>

<h2>Crossing state lines: no</h2>
<p>The moment your car crosses into Wisconsin, Iowa, or the Dakotas, your legal Minnesota cannabis becomes contraband. Wisconsin and the Dakotas have no recreational market, and even crossing into another legal state is technically federal interstate trafficking, unenforced against ordinary people, but the border states here are not legal, so this is not a technicality for us. If the trip leaves Minnesota, the cannabis stays home.</p>

<h2>Flying: also no</h2>
<p>Airports and airspace are federal, and cannabis is federally illegal, MSP included. TSA isn't hunting for your gummies, their job is security, but if they find cannabis they can involve local authorities, and flying it to another state is a federal offense regardless of where you land. The practical read: don't fly with it, buy legally at your destination if you can.</p>

<h2>Canada and the border</h2>
<p>Do not bring cannabis across the Canadian border in either direction, even though Canada is fully legal. Border crossings are federal checkpoints, and consequences can include being barred from entry. Boundary Waters trip through customs? Leave it at home.</p>

<h2>The rule of thumb</h2>
<p>Cannabis is a homebody. It's happy anywhere in Minnesota, sealed in your trunk, and it should never see an airport, a border, or another state's highway. Plan around that and every trip stays easy.</p>
`,
    related: [
      { href: '/blog/cannabis-and-driving-minnesota/', label: 'Cannabis and driving' },
      { href: '/blog/where-can-you-use-cannabis-minnesota/', label: 'Where you can use it' },
      { href: '/minnesota-cannabis-laws/', label: 'Minnesota cannabis laws' },
    ],
  },

  {
    slug: 'microdosing-cannabis-minnesota',
    title: 'Microdosing cannabis: the case for barely feeling it',
    dek: 'The fastest-growing way to use cannabis is using almost none of it. What microdosing actually means, who it’s for, and how to do it right.',
    date: '2026-08-17',
    updated: '2026-08-17',
    category: 'Wellness',
    read: 5,
    body: `
<p>The most interesting trend in cannabis isn't a stronger product, it's people deliberately taking less. Microdosing, using an amount small enough that you barely feel it, has quietly become the default for a huge slice of the market, especially people who want the ease without the experience. Here's the honest guide.</p>

<h2>What counts as a microdose</h2>
<p>There's no official number, but in practice it means <strong>1 to 2.5mg of THC</strong>, sometimes up to 5mg for people with some tolerance. At that level most people report a subtle settling, a little less edge, a little more ease, without feeling high in any way they'd have to explain. Compare that to the 10mg gummy that's a full-on evening.</p>

<h2>Why people do it</h2>
<ul>
  <li><strong>Function.</strong> A microdose doesn't argue with your to-do list. People use it the way others use a cup of chamomile: a nudge, not a night.</li>
  <li><strong>Mood and anxiety.</strong> Low doses tend to be where THC's calming side lives, push higher and it can flip on you, as our <a href="/blog/cannabis-for-anxiety-minnesota/">anxiety guide</a> covers.</li>
  <li><strong>Tolerance economics.</strong> Small doses keep your tolerance low, which keeps small doses working. It's the opposite of the <a href="/blog/tolerance-break-minnesota/">tolerance treadmill</a>, and it's dramatically cheaper.</li>
</ul>

<h2>How to actually do it</h2>
<p>Precision matters at small numbers, so lean on products built for it: <strong>2.5mg gummies, 2.5mg <a href="/blog/thc-drinks-minnesota/">seltzers</a>, or a <a href="/blog/cannabis-tinctures-minnesota/">tincture</a></strong>, which is the microdoser's best friend since you can measure by the drop. Cutting a 10mg gummy into quarters works, roughly, but infused products aren't always evenly mixed, so purpose-made low-dose products beat kitchen surgery.</p>

<h2>The honest caveat</h2>
<p>Microdosing is subtle by design, which means the line between "it's working gently" and "it's doing nothing" can be fuzzy. Give a dose level a few sessions before judging it, keep notes if you're serious, and resist the urge to creep upward, the whole point lives at the bottom of the dose curve.</p>
`,
    related: [
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
      { href: '/blog/cannabis-for-anxiety-minnesota/', label: 'Cannabis for anxiety' },
      { href: '/blog/cannabis-tinctures-minnesota/', label: 'Cannabis tinctures' },
    ],
  },

  {
    slug: 'cannabis-nausea-appetite-minnesota',
    title: 'Cannabis for nausea and appetite: what the munchies are actually good for',
    dek: 'The oldest medical use of cannabis is helping people eat. An honest look at THC for nausea, appetite loss, and getting through hard treatments.',
    date: '2026-08-24',
    updated: '2026-08-24',
    category: 'Wellness',
    read: 6,
    body: `
<p>Long before dispensaries and seltzers, the medical case for cannabis started here: helping people who couldn't eat, eat. Chemotherapy patients rediscovering food. People with chronic illness keeping weight on. The munchies, the most joked-about effect in cannabis, are also the effect with the longest medical paper trail.</p>

<h2>What the evidence actually supports</h2>
<p>This is the one use with a real paper trail. The FDA approved dronabinol, a synthetic THC capsule, for chemotherapy nausea in 1985 and for appetite loss in AIDS patients in 1992, and Minnesota's medical cannabis program lists cancer and terminal illness with nausea or wasting among its qualifying conditions. None of that is a claim about your situation. It means people dealing with treatment-related nausea or appetite loss have a real conversation to have with their care team, and many of them say it changes the day-to-day.</p>

<h2>How people use it for this</h2>
<ul>
  <li><strong>Low doses, ahead of meals.</strong> You don't need to be high to get hungry. A small dose, 2.5 to 5mg, taken an hour before a meal is the common pattern. The <a href="/blog/microdosing-cannabis-minnesota/">microdosing playbook</a> applies directly.</li>
  <li><strong>Faster formats for active nausea.</strong> Waiting two hours for an edible is rough when you're queasy, and keeping a gummy down can be its own challenge. That's where inhaled cannabis or an under-the-tongue <a href="/blog/cannabis-tinctures-minnesota/">tincture</a> earns its place: effects in minutes, not hours.</li>
  <li><strong>THC over CBD for this one.</strong> Unlike anxiety or inflammation, appetite is squarely THC's department. CBD alone won't bring the munchies.</li>
</ul>

<h2>The serious-illness caveat, said plainly</h2>
<p>If you're navigating chemo, a chronic condition, or unexplained weight loss, cannabis should be part of a conversation with your care team, not a secret side project. Most oncologists in 2026 have had this conversation a hundred times and won't blink. It matters because cannabis can interact with medications, and because unexplained appetite loss is a symptom that deserves a doctor's eyes first. Minnesota's medical program also exists for exactly these situations, see our <a href="/blog/medical-card-vs-recreational-minnesota/">medical card guide</a>.</p>

<h2>And for the everyday version</h2>
<p>No illness, just a picky appetite or food that's lost its spark? The same low-dose logic applies, and dinner genuinely does taste better. Use it as a seasoning, not a staple, and it stays useful.</p>
`,
    related: [
      { href: '/blog/medical-card-vs-recreational-minnesota/', label: 'Medical card vs recreational' },
      { href: '/blog/microdosing-cannabis-minnesota/', label: 'Microdosing cannabis' },
      { href: '/blog/cannabis-tinctures-minnesota/', label: 'Cannabis tinctures' },
    ],
  },

  {
    slug: 'greening-out-minnesota',
    title: 'Greening out: what to do when you (or a friend) took too much',
    dek: 'Nobody has died from it, but plenty of people were sure they would. The calm, practical playbook for the too-high hour, and how to never need it.',
    date: '2026-08-31',
    updated: '2026-08-31',
    category: 'Getting started',
    read: 5,
    body: `
<p>It happens to almost everyone once: the edible finally arrives, all of it, and suddenly the evening is a lot. Racing heart, spinning thoughts, the deep certainty that something is wrong. This is greening out, and here is the single most important fact about it: <strong>cannabis has no lethal dose. You are not in danger. It will pass.</strong> Now here's the playbook.</p>

<h2>The playbook</h2>
<ul>
  <li><strong>Change the channel.</strong> Move to a calm, familiar spot. Dim the lights. Put on something comfortable and boring. Your environment is a dial, turn it down.</li>
  <li><strong>Water and something small to eat.</strong> Sip, don't chug. A little food can steady the ride.</li>
  <li><strong>Breathe slower than feels natural.</strong> Long exhales tell your nervous system the emergency is fake. Four counts in, six counts out, repeat.</li>
  <li><strong>Try black pepper.</strong> The folk remedy with a plausible mechanism: chew a peppercorn or two, or just sniff cracked pepper. Terpenes in pepper may take the edge off. Worst case, it's a weird minute that distracted you.</li>
  <li><strong>Sleep is a full reset.</strong> If you can drift off, do. You'll wake up fine, maybe a little foggy, fully yourself.</li>
</ul>

<h2>If you're the sober friend</h2>
<p>Your job is calm, not solutions. Speak slowly, agree that it's temporary, get them water, and don't feed the spiral by looking worried. "You took a little too much, it wears off, I'm right here" is the whole script. Do not let them drive, obviously, see <a href="/blog/cannabis-and-driving-minnesota/">why</a>.</p>

<h2>When to actually get help</h2>
<p>Cannabis alone doesn't require the ER, but mixed with alcohol or other substances, or if someone has a heart condition and feels genuinely unwell, trust your judgment and call. And if a child or pet got into edibles, that's an immediate call to poison control or the vet, no debate.</p>

<h2>How to never need this page again</h2>
<p>Every greenout traces back to the same two mistakes: too much, too fast, almost always an edible redosed too soon. The <a href="/blog/edibles-dosing-guide-minnesota/">two-hour rule</a> prevents nearly all of it, and <a href="/blog/microdosing-cannabis-minnesota/">starting smaller than you think</a> prevents the rest. The best night is the one where this guide stays bookmarked and unused.</p>
`,
    related: [
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
      { href: '/blog/microdosing-cannabis-minnesota/', label: 'Microdosing cannabis' },
      { href: '/blog/cannabis-for-anxiety-minnesota/', label: 'Cannabis for anxiety' },
    ],
  },

  {
    slug: 'minnesota-cannabis-numbers-august-2026',
    title: 'Minnesota cannabis by the numbers: what our August data shows',
    dek: 'We track 144 dispensaries and close to 2,800 products every day. Here is what that data actually says about the market right now, including where shoppers are leaving money on the counter.',
    date: '2026-08-10',
    updated: '2026-08-10',
    category: 'Market watch',
    read: 5,
    body: `
<p>We rebuild this site's price data several times a day, which means at any given moment we are sitting on a decent picture of what Minnesota's legal market actually looks like. Once a month we are going to stop and write down what the numbers say. No spin, no predictions, just what is on the shelves and what it costs.</p>
<p>Everything below comes from our own tracking as of early August 2026. Where we could not verify a number, we left it out.</p>

<h2>144 shops, and half of them are nowhere near Minneapolis</h2>
<p>We currently track 144 licensed dispensaries across 84 Minnesota cities. Here is the split that surprised us: 70 are in the metro and 74 are in greater Minnesota. This is not a Twin Cities market with a few outstate stragglers attached. It went genuinely statewide, and it got there faster than most people expected.</p>
<p>Minneapolis has the most shops of any single city at 18, with Saint Paul next. After that the list gets interesting. Albert Lea has six. Luverne has four. Duluth, Winona, and Alexandria have three apiece. If you live in a smaller Minnesota town and wrote this off as a metro thing, it is worth another look at the <a href="/dispensaries/">dispensary directory</a>. The map changed underneath us.</p>

<h2>Edibles and seltzer are eating the shelf</h2>
<p>Across the roughly 2,780 products we track, the shelf breaks down like this: edibles 1,033, flower 660, beverages 620, pre-rolls 273. Then a long drop to tinctures at 55, vape cartridges at 49, topicals at 47, and concentrates at 43.</p>
<p>Two things stand out. Edibles outnumber flower by a wide margin, which is not how most legal markets start out. And THC beverages have very nearly caught flower, which is a Minnesota story specifically. We had legal hemp-derived THC drinks years before adult-use stores opened, so the seltzer habit was fully built by the time dispensaries showed up. More on that in <a href="/blog/thc-drinks-minnesota/">why Minnesota fell in love with the cannabis seltzer</a>.</p>
<p>The other side of that coin: vapes and concentrates are thin. Forty-nine cartridges across the whole state is not much to choose from. If that is your category, expect to shop around and expect the <a href="/products/cartridge/">selection</a> to keep filling in over the next year.</p>

<h2>An eighth runs about fifty dollars</h2>
<p>Looking at every eighth of flower on our tracker, the median price lands right around $50. The low end of honest listings sits near $30. We are deliberately not quoting you a headline "cheapest eighth in Minnesota" number, because the very bottom and top of the range are cluttered with bulk deli listings and mislabeled weights that are not really eighths at all. The middle of the distribution is the trustworthy part.</p>
<p>So keep $50 in your head. If you are paying meaningfully more than that and you are not buying something genuinely special, you are paying for the storefront and not the flower. Our <a href="/cheapest-flower-minneapolis/">cheapest flower in Minneapolis</a> page tracks the current bottom of the range.</p>

<h2>The same jar, thirteen dollars apart</h2>
<p>This is the number that matters most, and it is the one nobody else can show you.</p>
<p>There are 103 products on our tracker carried at three or more different dispensaries, which means we can compare the identical item from the identical producer across shops. The median gap between the cheapest shop and the priciest shop on those items is 25 percent. Two thirds of them vary by more than 20 percent. Only about one in seven is priced within 10 percent across the board.</p>
<p>Some real examples from this week. A Grasslandz Gelato 45 eighth is on the menu at eight dispensaries, ranging from $42 to $55. Purple Ice Water, also at eight shops, runs $42 to $58. A Grasslandz Glue 31 eighth swings from $35 to $55. Same product, same size, same week, and a $20 difference depending on which parking lot you pulled into.</p>
<p>Nobody is doing anything wrong here. Shops set their own prices, rent is different in Edina than in Luverne, and margins are genuinely tight in a young market. But you do not have to be the person on the wrong end of it, and checking takes about twenty seconds. That is the whole reason the <a href="/cheapest-cannabis-twin-cities/">price tracker</a> exists.</p>

<h2>What we would actually do with this</h2>
<p>Three things. Look up the specific product you want before you drive, because a 25 percent spread is real money on anything resembling a regular habit. Do not use the THC percentage as your quality filter, for all the reasons in <a href="/blog/thc-percentage-myth-minnesota/">this piece</a>. And if you are outside the metro, check again, because there is a decent chance a shop opened closer to you than the last time you looked.</p>
<p>We will run these numbers again next month and tell you what moved. If you want the shopping fundamentals in one place first, start with <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money at Minnesota dispensaries</a>, or see <a href="/blog/how-much-does-weed-cost-minnesota/">what weed actually costs here</a>.</p>
`,
    related: [
      { href: '/cheapest-cannabis-twin-cities/', label: 'Price tracker' },
      { href: '/dispensaries/', label: 'Dispensary directory' },
      { href: '/blog/how-to-save-money-minnesota-dispensaries/', label: 'How to actually save money' },
    ],
  },

  {
    slug: 'albert-lea-dispensaries-minnesota',
    title: 'Albert Lea dispensaries and where to check menus',
    dek: 'Four Albert Lea addresses to check, which shop has a public menu, and why two other records need a closer look.',
    date: '2026-09-07',
    updated: '2026-12-13',
    category: 'Buying smart',
    read: 2,
    body: `
<p>If you’re getting off I-35 in Albert Lea, check the menu before you pick an exit. We found a store menu on East Main and three more businesses with published addresses. The <a href="/albert-lea-cannabis-dispensaries/">Albert Lea directory</a> shows which listings have prices and when we last checked them.</p>
<h2>Where to start</h2>
<p><a href="/dispensaries/aficionados/">Aficionados</a> lists its shop at 2006 E Main Street. Follow the store menu from its listing and check that the pickup location says Albert Lea.</p>
<h2>Three more places to check directly</h2>
<p>As of December 13, we could confirm these addresses but couldn’t verify current item lists for the Albert Lea branches.</p>
<ul>
<li><a href="/dispensaries/the-matchbox-dispensary/">The Matchbox Dispensary</a> lists 2316 Hendrickson Road on its Minnesota page.</li>
<li><a href="/dispensaries/the-smoking-tree/">The Smoking Tree</a> lists 2718 Bridge Avenue. Its site describes product categories.</li>
<li><a href="/dispensaries/big-dream-organics/">Big Dream Organics</a> lists 1039 S Broadway Avenue on its contact page.</li>
</ul>
<h2>Why you may see six records</h2>
<p>Black Husky and Mountain Sight Vision also appear in local records. We haven’t confirmed a current retail menu or an operating storefront for either name. Check with the business before planning a trip.</p>
`,
    related: [
      { href: '/albert-lea-cannabis-dispensaries/', label: 'Albert Lea dispensaries' },
      { href: '/dispensaries/', label: 'Full dispensary directory' },
      { href: '/blog/first-time-dispensary-guide-minnesota/', label: 'Your first dispensary visit' },
    ],
  },

  {
    slug: 'duluth-dispensaries-minnesota',
    title: 'Duluth dispensaries: what to know before you shop up north',
    dek: 'Three shops in town, two Native owned options twenty minutes out, and one question at the counter that keeps people from buying the wrong thing entirely.',
    date: '2026-09-14',
    updated: '2026-09-14',
    category: 'Buying smart',
    read: 7,
    body: `
<p>Duluth has three licensed dispensaries in town, two more Native owned shops about twenty minutes down the road, and one specific thing that goes wrong for shoppers here more than almost anywhere else in Minnesota. Whether you live up here or you are in town for a weekend on the shore, this is what actually matters.</p>

<h2>The three shops in Duluth</h2>
<p><strong>Legacy Cannabis Duluth</strong>, 1906 West Superior Street, (218) 720-0747, open roughly 10am to 9pm. The biggest reputation of the three, with close to 200 Google reviews and a 4.3 average at the time of writing. Large menu, online ordering, and reviewers keep singling out the budtenders for actually knowing cannabis instead of reading the label back to you.</p>
<p><strong>North Shore Dispensary</strong>, 2033 W Superior St, (218) 481-7724, also about 10am to 9pm, a few blocks up the same street. Notable for one practical reason: it takes debit and credit cards, which is rare in this business and saves you the ATM fee. It carries the highest overall score of the three on our tracker, and it runs a loyalty program.</p>
<p><strong>Lake Superior Dispensary</strong>, 1019 W Central Entrance, (218) 830-0505, open about 11am to 8pm, up by the mall rather than downtown. Curbside pickup and online ordering. Read the next section before you shop here or anywhere else in town.</p>
<p>Hours move around, so check our <a href="/duluth-cannabis-dispensaries/">Duluth dispensary page</a> or the shop's own site before you head out.</p>

<h2>The question that will save you sixty dollars</h2>
<p>This is the real reason to read this page. Minnesota has two separate legal THC markets: adult-use cannabis sold by licensed dispensaries, and hemp-derived THC, legal here since 2022 and sold all over the state. Both are legal, both say THC on the label, and they are not the same product.</p>
<p>In Duluth this trips people up constantly. Read the reviews for shops in this town and you will find person after person who came in asking for flower, walked out with a bag, and only worked out at home that they had bought hemp-derived CBD flower rather than adult-use cannabis. Several of them paid adult-use prices for it.</p>
<p>The fix takes four seconds. Ask whether what you are holding is adult-use cannabis or hemp-derived, and ask before you pay rather than after. A licensed adult-use product has the state's testing and labeling behind it, and a budtender will answer that without hesitating. If the answer is vague, that is your answer. Our <a href="/blog/cbd-vs-thc-minnesota/">CBD versus THC guide</a> spells out the difference, and the <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> page covers what a licensed shop owes you.</p>

<h2>Two Native owned shops worth the short drive</h2>
<p>Twenty to twenty-five minutes southwest of downtown there are two more options, both Native owned. <strong>ANANG Native Cannabis Co.</strong> is at 1508 Big Lake Rd in <a href="/cloquet-cannabis-dispensaries/">Cloquet</a>, with a large menu, online ordering, and curbside. <strong>ANANG Tasting Lounge and Dispensary</strong> is at 1440 Black Bear Dr in <a href="/carlton-cannabis-dispensaries/">Carlton</a>, and that one is genuinely unusual. A tasting lounge is a place you can consume on site, which an ordinary Minnesota dispensary cannot offer you. Tribal operations run under their own sovereign regulations, which is why they reached the market early and why they can do things state-licensed shops cannot.</p>
<p>If you are staying downtown without a car it is a cab ride. If you are driving I-35 anyway, it is barely a detour.</p>

<h2>Expect to pay more than you would in the metro</h2>
<p>Be ready for this one. Northern Minnesota prices run higher than Minneapolis and Saint Paul, and the reviews for every shop in town include somebody startled at the register. Three shops in a city this size means less price pressure than the metro's crowded market, and that is simply how it works up here for now.</p>
<p>What you can do is know the number before you walk in. The median Minnesota eighth sits right around $50 on our <a href="/minnesota-cannabis-prices/">price medians</a> page. Above that, decide on purpose instead of by surprise. If you are heading down to the Cities anyway, check the <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> first, because a 25 percent spread on the identical jar is normal down there. We ran the same exercise for the other end of the state in our <a href="/blog/albert-lea-dispensaries-minnesota/">Albert Lea guide</a>.</p>

<h2>Do not take it across the bridge</h2>
<p>Here is Duluth's specific legal trap. Superior, Wisconsin is a five-minute drive over the Blatnik or the Bong, and Wisconsin has no adult-use cannabis market. The moment you cross that water with legal Minnesota cannabis in the car you are committing a crime in Wisconsin, and having bought it legally an hour earlier does not help you. Same story heading north to Canada, where it is a federal crossing and cannabis being legal on both sides does not make it legal to carry across. Our piece on <a href="/blog/traveling-with-cannabis-minnesota/">traveling with cannabis in Minnesota</a> works through it. The short version is that it stays in Minnesota.</p>

<h2>If you are heading up the shore</h2>
<p><strong>Two Harbors Cannabis</strong> at 629 7th Ave is your last easy stop before the long quiet stretch of Highway 61, about half an hour up from Duluth. Worth knowing if your plans involve a cabin and you would rather not drive back into town. Details on the <a href="/two-harbors-cannabis-dispensaries/">Two Harbors page</a>.</p>
`,
    related: [
      { href: '/duluth-cannabis-dispensaries/', label: 'Duluth dispensaries' },
      { href: '/blog/cbd-vs-thc-minnesota/', label: 'CBD versus THC' },
      { href: '/blog/traveling-with-cannabis-minnesota/', label: 'Traveling with cannabis' },
    ],
  },

  {
    slug: 'richfield-edina-dispensaries-minnesota',
    claims: [
      ['Richfield has the lowest readable eighth in the corridor', 'eighth:twin-cities-cannabis-richfield', '<', 'eighth:verist-fields'],
      ['Richfield eighths run below the state median', 'eighth:twin-cities-cannabis-richfield', '<', 'stateEighth'],
      ['Verist Fields eighths run below the state median', 'eighth:verist-fields', '<', 'stateEighth'],
      ['Holy Smokes eighths sit on the state median', 'eighth:holy-smokes-cannabis', '==', 'stateEighth'],
      ['Green Rose eighths sit on the state median', 'eighth:green-rose', '==', 'stateEighth'],
      ['Bloomington eighths sit on the state median', 'eighth:minnesota-medical-solutions-bloomington', '==', 'stateEighth'],
      ['Hopkins Dispensary eighths sit on the state median', 'eighth:hopkis-dispensary', '==', 'stateEighth'],
      ['Lake Daze carries the highest eighth in the corridor', 'eighth:lake-daze', '>', 'eighth:holy-smokes-cannabis'],
      ['Richfield has the deepest eighth list in the corridor', 'eighthN:twin-cities-cannabis-richfield', '>', 'eighthN:lake-daze'],
    ],
    title: 'Richfield, Edina and south Minneapolis: the dispensary guide',
    dek: 'Eleven shops inside a fifteen minute drive, a ten dollar spread on the median eighth, and the cheap flower sitting in Richfield. Here is the whole corridor and where the prices actually are.',
    date: '2026-09-21',
    updated: '2026-09-21',
    category: 'Buying smart',
    read: 7,
    body: `
<p>The stretch of the metro running from 50th Street down through Richfield and west into Edina has more dispensaries packed into it than anywhere in Minnesota outside downtown Minneapolis. It also carries the widest price gap we track on identical products. Both of those are worth knowing before you pick a shop off a map app and drive there.</p>

<h2>Forget the city lines</h2>
<p>The borders here are close to meaningless for shopping. Richfield, Edina and the south edge of Minneapolis run together, and the shops sit on the seams. Holy Smokes Cannabis has a Minneapolis address and a 55423 zip code, which is Richfield. Pot Mama's is branded Edina and sits at 4528 France Avenue South, which is technically Minneapolis. If you have searched for one of these places by city and come up confused, that is why. Search by street, and treat the whole corridor as one shopping area, because that is what it is.</p>

<h2>Richfield, Penn and Lyndale</h2>
<p><strong>Twin Cities Cannabis</strong>, 6625 Penn Avenue South. A microbusiness with online ordering and pickup. It has not published hours anywhere we can find, which is normal for a shop this new, so check the site before you head over.</p>
<p><strong>Holy Smokes Cannabis</strong>, 7424 Lyndale Avenue South, (612) 315-5595, open roughly 10am to 10pm. Large menu, and the longest hours in this part of the corridor.</p>
<p><strong>Green Rose</strong>, 514 East 60th Street, (612) 315-5078, about 10am to 9pm. Takes debit cards, which saves you the ATM stop.</p>
<p>Current menus for all three sit on our <a href="/richfield-cannabis-dispensaries/">Richfield</a> and <a href="/minneapolis-cannabis-dispensaries/">Minneapolis</a> pages.</p>

<h2>The France Avenue run</h2>
<p><strong>Edina Canna</strong>, 7145 France Avenue South, (612) 208-6509, about 10am to 8pm. Large menu and online ordering.</p>
<p><strong>Pot Mama's</strong>, 4528 France Avenue South, (651) 661-6262, about 10am to 7pm. Closes earliest of anything in the corridor, so do not make it your after-work stop.</p>
<p><strong>Minnesota Canna</strong>, 5125 Edina Industrial Boulevard, Suite 300, (952) 444-4420, about 10am to 8pm. It is in an industrial park rather than on the avenue, so navigate to the address and not the neighborhood. More on our <a href="/edina-cannabis-dispensaries/">Edina page</a>.</p>

<h2>Fiftieth Street and the edges</h2>
<p><strong>Verist Fields</strong>, 911 West 50th Street, (612) 452-2647, noon to 9pm. <strong>Da Spot Dispensary and Wellness</strong>, 2313 West 50th Street, is a newly licensed microbusiness with no hours posted yet.</p>
<p>South of there, <strong>Green Goods Bloomington</strong> at 5232 West 84th Street, (952) 800-4404, runs 10am to 8pm Sunday through Wednesday and 9am to 9pm Thursday through Saturday. It is a statewide chain shop serving both medical and adult-use customers, which matters if you hold a medical card. West, in <a href="/hopkins-cannabis-dispensaries/">Hopkins</a>, <strong>Lake Daze</strong> at 502 Mainstreet, (952) 855-7603, and <strong>Hopkins Dispensary</strong> at 415 17th Avenue North, (952) 381-5812, close out the corridor.</p>

<h2>Here is the part that will surprise you</h2>
<p>The cheapest readable flower in this corridor is in Richfield, and the Edina shops are not in the running, because none of them is publishing a menu we can read at the moment.</p>
<p>Across the eighths currently on our tracker, Twin Cities Cannabis in <a href="/richfield-cannabis-dispensaries/">Richfield</a> medians {{eighth:twin-cities-cannabis-richfield|$44}} across {{eighthN:twin-cities-cannabis-richfield|52}} priced listings, which is the deepest eighth list in the corridor as well as the lowest median. Verist Fields runs {{eighth:verist-fields|$45}}. Then four shops bunch right on the statewide median of {{stateEighth|$50}}: Holy Smokes at {{eighth:holy-smokes-cannabis|$50}}, Green Rose at {{eighth:green-rose|$50}}, Green Goods Bloomington at {{eighth:minnesota-medical-solutions-bloomington|$50}} and Hopkins Dispensary at {{eighth:hopkis-dispensary|$50}}. Lake Daze in Hopkins closes it out at {{eighth:lake-daze|$54}}.</p>
<p>That is a {{gapEighth:twin-cities-cannabis-richfield:lake-daze|$10}} spread on the median eighth across about eight miles, for the same kind of jar. Edina Canna, Minnesota Canna, Pot Mama's and Da Spot are all still open and still in our directory, but their menus have stopped reaching us, so they are left out rather than carried along on an old number. If one of those is your shop, call before you drive.</p>

<h2>Why the same jar costs ten dollars more eight miles away</h2>
<p>Nothing sinister is going on. Shops buy from the same distributors and then set their own margin, and margin is where rent, staffing, volume and how badly a shop wants your repeat business all show up. A store moving a lot of product can live on less per jar. A store that opened in the spring often cannot. None of that spread is quality, which is the part people get wrong. It is the same product from the same grower out of the same box.</p>
<p>Which is the entire argument for checking before you drive instead of after. Our <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> and <a href="/cheapest-flower-minneapolis/">cheapest flower in Minneapolis</a> pages move as prices move, and <a href="/minnesota-cannabis-prices/">Minnesota price medians</a> shows what normal looks like statewide so you can tell when a shelf price is out of line. The rest of the tactics live in our <a href="/blog/how-to-save-money-minnesota-dispensaries/">savings guide</a>.</p>

<h2>Three things before you go</h2>
<p>Bring cash. Only some of these shops take debit, and the card workarounds carry a fee every transaction.</p>
<p>Check hours for real. Two shops in this corridor have not published any, and Pot Mama's closes at 7pm while Holy Smokes runs to 10pm. That is a wide spread to guess at on a Tuesday evening.</p>
<p>Ask whether what you are holding is adult-use or hemp-derived. Minnesota has both on shelves legally, they are not the same product, and the second is sometimes sold at the first one's price. Four seconds at the counter saves you the disappointment at home. Our <a href="/blog/cbd-vs-thc-minnesota/">CBD versus THC explainer</a> has the full difference, and the <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> page covers what a licensed shop owes you.</p>
`,
    related: [
      { href: '/richfield-cannabis-dispensaries/', label: 'Richfield dispensaries' },
      { href: '/edina-cannabis-dispensaries/', label: 'Edina dispensaries' },
      { href: '/cheapest-cannabis-twin-cities/', label: 'Cheapest cannabis, Twin Cities' },
    ],
  },

  {
    slug: 'brooklyn-park-dispensaries-minnesota',
    claims: [
      ['RISE Brooklyn Park publishes prices we can read', 'listings:rise-brooklyn-park', '>=', 100],
      ['RISE New Hope publishes prices we can read', 'listings:rise-new-hope', '>=', 100],
      ['URBAN GREEN eighths run below the state median', 'eighth:urban-green-dispensary', '<', 'stateEighth'],
      ['Twin Cities High eighths run above the state median', 'eighth:twin-cities-high-llc', '>', 'stateEighth'],
      ['URBAN GREEN eighths run below Twin Cities High', 'eighth:urban-green-dispensary', '<', 'eighth:twin-cities-high-llc'],
      ['URBAN GREEN has a readable eighth list', 'eighthN:urban-green-dispensary', '>=', 10],
      ['URBAN GREEN sits near the lowest shop eighth median in the state', 'eighth:urban-green-dispensary', '<=', 44],
    ],
    title: 'Brooklyn Park and the northwest metro: where to actually shop',
    dek: 'Seven shops, the latest hours in Minnesota, and one of the cheapest eighths in the state sitting in Brooklyn Park. An honest look at the northwest side.',
    date: '2026-09-28',
    updated: '2026-09-28',
    category: 'Buying smart',
    read: 6,
    body: `
<p>The northwest metro is a thinner cannabis market than the south side, and shoppers here notice it. Brooklyn Park, New Hope, Golden Valley, Maple Grove and Champlin have seven licensed shops between them, against eleven crammed into the Richfield and Edina corridor. What the northwest has instead is the latest hours in the state and, if you know where to look, the cheapest eighths in the metro.</p>

<h2>Brooklyn Park</h2>
<p><strong>URBAN GREEN Dispensary</strong>, 9326 Zane Avenue North, (763) 762-8924. Open 9am to 11pm, seven days a week. That is a fourteen hour window every day, and nothing else on this side of town comes close. It takes debit cards, does online ordering and carries a large menu. If you have ever needed a dispensary at 10:15 on a Sunday night, this is the one.</p>
<p><strong>RISE Dispensary Brooklyn Park</strong>, 8061 Brooklyn Boulevard, (763) 317-6762, 9am to 9pm Monday through Saturday and 10am to 8pm Sunday. RISE is one of the statewide chains and serves medical and adult-use customers both, so it is the practical choice if you hold a medical card. Both shops are on our <a href="/brooklyn-park-cannabis-dispensaries/">Brooklyn Park page</a>.</p>

<h2>New Hope and Golden Valley</h2>
<p><strong>RISE Dispensary New Hope</strong>, 7700 North 42nd Avenue, (763) 237-5107, 10am to 9pm most days and 10am to 8pm Sunday. Same chain, same medical and adult-use setup.</p>
<p><strong>Twin Cities High</strong>, 7702 Olson Memorial Highway in <a href="/golden-valley-cannabis-dispensaries/">Golden Valley</a>, (612) 590-0563, takes debit and does curbside. This one earns a note for two reasons. It lists hours until 11:59pm, one of only two shops in the whole state open until midnight. On price it is the opposite of a bargain, which we will get to.</p>

<h2>Maple Grove and Champlin, with a warning</h2>
<p>Fullmelt Factory and Splitrock Farms appear at 13777 Grove Drive in <a href="/maple-grove-cannabis-dispensaries/">Maple Grove</a>. They may describe the same business. We haven’t confirmed an active menu for this address.</p>
<p>The Splitrock listing in <a href="/champlin-cannabis-dispensaries/">Champlin</a> has conflicting street numbers. Confirm the location with the shop before you head over.</p>

<h2>The price story out here</h2>
<p>Across the eighths currently on our tracker, URBAN GREEN in Brooklyn Park medians {{eighth:urban-green-dispensary|$40}} across {{eighthN:urban-green-dispensary|18}} priced listings, running {{eighthLo:urban-green-dispensary|$40}} to {{eighthHi:urban-green-dispensary|$50}}. Twin Cities High in Golden Valley medians {{eighth:twin-cities-high-llc|$60}}, running {{eighthLo:twin-cities-high-llc|$45}} to {{eighthHi:twin-cities-high-llc|$65}}. The statewide median eighth sits at {{stateEighth|$50}}.</p>
<p>So the value shop out here is the local one, and by a wide margin. URBAN GREEN comes in under the state median and holds one of the lowest eighth medians in Minnesota. Twin Cities High sits above the state median and is the most expensive eighth on this side of town, so the fifteen minute drive to Golden Valley costs money rather than saving it. Go there for the hours, which are genuinely the best around, not for the flower. It is the same shop-to-shop arithmetic that makes <a href="/blog/richfield-edina-dispensaries-minnesota/">the south metro corridor</a> worth comparing store by store.</p>
<p>One caveat, and it is a real one. The Maple Grove pair publish little or no menu data, so we cannot price them for you. Both RISE stores do publish, and in volume: {{listings:rise-brooklyn-park|240}} priced listings in Brooklyn Park and {{listings:rise-new-hope|338}} in New Hope, so those two are fully covered here. A quiet menu is not a knock on a shop. Brand new microbusinesses in particular often keep their list inside their own system for a while. It does mean the picture out here is patchier than the metro core, so for the shops we cannot read, call or check their own site rather than assume. Live numbers for what we can see are on the <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> and <a href="/minnesota-cannabis-prices/">Minnesota price medians</a> pages.</p>

<h2>Use the hours, they are your real advantage</h2>
<p>Most of the metro closes between 8 and 9pm. Out here you have a shop open to 11pm and another to midnight. If your schedule is bad, or you work a shift that ends when everything else is shut, the northwest side is genuinely the best served corner of the Twin Cities. Small thing, turns out to matter a lot.</p>

<h2>Before you go</h2>
<p>Bring cash unless you are heading to URBAN GREEN or Twin Cities High, which take debit. Call the Maple Grove and Champlin shops first. And ask at the counter whether what you are buying is adult-use cannabis or hemp-derived THC, because Minnesota sells both legally and they are not the same thing. Our <a href="/blog/cbd-vs-thc-minnesota/">CBD versus THC guide</a> explains it, and if this is new to you the <a href="/blog/first-time-dispensary-guide-minnesota/">first visit guide</a> covers the rest.</p>
`,
    related: [
      { href: '/brooklyn-park-cannabis-dispensaries/', label: 'Brooklyn Park dispensaries' },
      { href: '/cheapest-cannabis-twin-cities/', label: 'Cheapest cannabis, Twin Cities' },
      { href: '/blog/richfield-edina-dispensaries-minnesota/', label: 'The south metro corridor' },
    ],
  },

  {
    slug: 'minnesota-cannabis-numbers-september-2026',
    title: 'Minnesota cannabis by the numbers: what our September data shows',
    dek: 'An eighth still costs fifty dollars. But the market quietly split into two pricing worlds this month, and vape carts finally showed up. Here is what a month of tracking says.',
    date: '2026-09-14',
    updated: '2026-09-14',
    category: 'Market watch',
    read: 5,
    body: `
<p>Once a month we stop and write down what our own data says about Minnesota's legal market. No spin, no predictions, just what is on the shelves and what it costs. Everything below is from our tracking as of mid September 2026. Where we could not verify a number we left it out, and where a number moved for a boring reason we say so instead of dressing it up.</p>

<h2>The product count doubled, mostly not for the reason you would guess</h2>
<p>In August we tracked about 2,780 products. Today it is 5,702. That is not the market doubling in five weeks. Most of it is us. We spent the month getting menus flowing from shops we already had listed but could not read, and the dispensary count only went from 144 to 156 in the same stretch.</p>
<p>So treat that jump as better eyesight, not a boom. The useful part is that the picture is far less patchy now, especially outside the metro.</p>

<h2>138 shops we can confirm are actually open</h2>
<p>We hold 156 dispensary records across 88 Minnesota cities. Of those, 138 clear our bar for confirmed operating, which is the number the site shows you. The metro and greater Minnesota split almost evenly at 76 and 80, and that split has held all year. It still surprises people who assume this is a Twin Cities market with a few outstate stragglers attached.</p>
<p>If you have not looked lately, the <a href="/dispensaries/">directory</a> is worth another pass, and <a href="/open-now/">open now</a> will tell you who is taking customers this minute.</p>

<h2>An eighth still costs fifty dollars</h2>
<p>Across every eighth of flower on the tracker the median is $49.97. In August it was right around $50. Five weeks and several hundred new listings later, the middle of the market has not moved a dollar.</p>
<p>The tenth percentile sits at $40 and the ninetieth at $60. So the honest range for a normal eighth is forty to sixty, and fifty is the number to carry in your head. If you are paying well past sixty you are either buying something genuinely special or you are paying for the storefront. The <a href="/cheapest-flower-minneapolis/">cheapest flower pages</a> track the bottom of that range, and <a href="/minnesota-cannabis-prices/">the price medians page</a> has the rest.</p>

<h2>The market split into two pricing worlds</h2>
<p>This is the most interesting thing in the September data, and it would be easy to misread.</p>
<p>Of the 300 products carried at three or more shops, 201 are priced identically at every shop that stocks them. In August almost nothing was. That looks like prices converging across Minnesota. It is not. It is chains arriving.</p>
<p>Green Goods now has eight Minnesota locations, and 91 of the 102 products it carries at three or more of its own stores are the same price at all of them. Same jar, same price in Minneapolis, Rochester, Moorhead and Duluth. That is one price list run statewide.</p>
<p>Take the chains back out and the independents look exactly like they always have. Purple Ice Water sits on eleven menus from $42 to $58. A Brownie Scout half gram is on thirteen and runs $30 to $65.</p>
<p>So the shopping rule now depends on which kind of shop you are standing in. At a chain, comparing locations is a waste of your time, because the price is the price. At independents, comparing is worth more than it has ever been. That is what the <a href="/price-spread-index/">price spread index</a> is for.</p>

<h2>Vape carts finally showed up</h2>
<p>In August we counted 49 cartridges statewide and said the category should fill in over the next year. It took five weeks. There are 242 now, and it is the fastest growing shelf on the site.</p>
<p>One warning before you go shopping on it. Half gram and full gram carts sit side by side on menus, often with the size buried or missing entirely. The median half gram is $58.25. The median full gram is $64.00. That is $5.75 more for twice the oil, which makes the half gram close to double the price per gram. And 41 cartridge listings on our tracker show no size at all.</p>
<p>Do the per gram math every single time. You can <a href="/products/cartridge/">browse cartridges here</a> or start with <a href="/cheapest-cartridge-minneapolis/">the cheapest cartridges in Minneapolis</a>.</p>

<h2>What we would actually do with this</h2>
<p>Keep fifty dollars in your head for an eighth. Check the size on a cart before you look at the price. If you shop a chain, stop comparing its locations, and if you shop independents, compare every time, because a twenty dollar swing on the same jar is still sitting right there. And if you live outside the metro, look again, because what we can see out there got a lot better this month.</p>
<p>The fundamentals are in <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money at Minnesota dispensaries</a> and <a href="/blog/thc-percentage-myth-minnesota/">why the THC number is a bad filter</a>. We will run these again next month and tell you what moved.</p>
`,
    related: [
      { href: '/price-spread-index/', label: 'Price spread index' },
      { href: '/dispensaries/', label: 'Dispensary directory' },
      { href: '/blog/how-to-save-money-minnesota-dispensaries/', label: 'How to actually save money' },
    ],
  },

  {
    slug: 'vape-cartridges-minnesota',
    claims: [
      ['The statewide cartridge median is still in the sixties', 'stateCat:cartridge', '>=', 55],
      ['The statewide cartridge median has not run away upward', 'stateCat:cartridge', '<=', 75],
    ],
    title: 'Buying a vape cartridge in Minnesota without overpaying',
    dek: 'The median half gram cart costs $52 and the median full gram $68. Sixteen dollars buys you twice the oil, and almost nobody does that arithmetic at the counter.',
    date: '2026-10-05',
    updated: '2026-10-05',
    category: 'Buying smart',
    read: 7,
    body: `
<p>Cartridges were an afterthought in Minnesota until about a month ago. In August we could find 49 of them in the entire state. There are more than 400 now. The shelf filled in fast, which is good news, and it also means a lot of people are about to buy their first cart from a menu that is genuinely confusing on purpose.</p>
<p>Here is what our price tracking says about how to do it without getting worked.</p>

<h2>The size is the whole game</h2>
<p>Start here, because nothing else on this page will save you as much money.</p>
<p>Across every cartridge listing we track, the median half gram costs $52 and the median full gram costs $68. Read that twice. Under two dollars more buys you twice the oil. Per gram, the half gram works out to about $104 and the full gram to $68. The small one is close to double the price of the big one for the same thing.</p>
<p>The two gram carts that have started appearing are cheaper still, a median of $110, which is $55 a gram. So the size ladder runs the way it does with flower, the bigger you buy the less each gram costs, though the step from one gram to two saves you far less than the step from a half gram to a full one.</p>
<p>This is the same arithmetic that makes a quarter cheaper than two eighths, which we walked through in <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a>. It just bites harder on carts.</p>

<h2>Fifty one listings do not tell you the size at all</h2>
<p>Now the annoying part. Of the cartridge listings on our tracker, 71 show no weight whatsoever. They are listed as "each" and nothing more. Plenty of others use four different spellings of the same size, so you will see 1g, 1 g, 1 Grams and 1 Milliliters on menus in the same city.</p>
<p>That is not shops being sneaky, it is mostly menu software and rushed data entry. But the effect on you is the same. A $45 cart is a bargain at a gram and a bad deal at a half gram, and the menu will happily not tell you which one it is.</p>
<p>So ask. "Is this a half or a full gram" is a completely normal question and the budtender will answer it in two seconds. Ask it before you ask anything about strain or flavor.</p>

<h2>What a cart should cost</h2>
<p>The median cartridge in Minnesota is {{stateCat:cartridge|$62.83}}. A quarter of them are under $55 and a quarter are over $75. The cheap tail runs well under $20 on clearance and small listings, and the top ten percent start around $85.</p>
<p>If you are being quoted much past $75 for a single gram, you are in the top quarter of the market and you should have a reason for being there, like a live resin or rosin cart rather than a standard distillate. Under about $30 a gram, look closely at what it actually is before you assume you found a deal.</p>
<p>Live prices are on the <a href="/products/cartridge/">cartridge page</a>, and the city pages like <a href="/cheapest-cartridge-minneapolis/">cheapest cartridges in Minneapolis</a> and <a href="/cheapest-cartridge-saint-paul/">Saint Paul</a> track the current bottom.</p>

<h2>About one menu in four has no carts at all</h2>
<p>This one catches people out. We can see live menus for 91 of the dispensaries we track, and 25 of those have no cartridge listed whatsoever. That is better than one in four. Flower is on essentially every menu in Minnesota. Carts are not, yet. For the shops where we cannot see a live menu, calling is the only way to know either way.</p>
<p>So do not drive somewhere assuming. Check the shop's menu first, or use the <a href="/dispensaries/">directory</a> and <a href="/open-now/">open now</a> to find one that actually stocks the category before you get in the car. Outside the metro this matters even more, and it is the same coverage gap we found writing up <a href="/blog/duluth-dispensaries-minnesota/">Duluth</a>.</p>

<h2>Who is actually making them</h2>
<p>The cart shelf here is mostly homegrown. Off The Path has the most listings at 63, then Grasslandz at 60, then a rotating set of shop house brands and smaller producers like Nebula. A few national names have started to appear, but the supply chain is still overwhelmingly in state, so you will not find most of what you may know from Colorado or Michigan.</p>
<p>That is worth knowing for expectation setting. Selection is thinner than a mature market, prices are a bit higher, and the same few producers show up on most menus. It also means a cart at $70 here is not automatically premium, it may just be the only one the shop could get.</p>

<h2>Battery, hardware and the honest caveats</h2>
<p>Most Minnesota carts are standard 510 thread, so a cheap battery from any shop will run them. Disposables cost more per gram than a cart plus a reusable battery, so if you vape regularly, buying the battery once is the cheaper path.</p>
<p>Two honest notes. Cartridge potency numbers are high by nature and mean even less than they do on flower, for the reasons in <a href="/blog/thc-percentage-myth-minnesota/">the THC percentage piece</a>. And vaping hits faster and harder than most first timers expect, closer to smoking than to an edible, so the advice in our <a href="/blog/flower-vapes-edibles-minnesota/">flower versus vapes versus edibles guide</a> applies. One small pull, wait a few minutes, decide from there.</p>

<h2>The short version</h2>
<p>Ask the size before you ask anything else. Buy the full gram, because the half gram is close to double per gram. Expect to pay around {{stateCat:cartridge|$62.83}}. Call ahead, because a quarter of the menus we track have no carts on them at all. And check the price at more than one independent shop, since the spread on identical products is still wide, as our <a href="/blog/minnesota-cannabis-numbers-september-2026/">September numbers</a> showed.</p>
<p>Current deals across the metro are on the <a href="/weed-deals-twin-cities/">Twin Cities deals page</a>.</p>
`,
    related: [
      { href: '/products/cartridge/', label: 'Browse cartridges' },
      { href: '/cheapest-cartridge-minneapolis/', label: 'Cheapest cartridges, Minneapolis' },
      { href: '/blog/flower-vapes-edibles-minnesota/', label: 'Flower vs vapes vs edibles' },
    ],
  },

  {
    slug: 'rochester-dispensaries-minnesota',
    claims: [
      ['Hempire eighths now run below Green Goods Rochester', 'eighth:hempire-llc', '<', 'eighth:minnesota-medical-solutions-rochester'],
      ['Hempire eighths run below the state median', 'eighth:hempire-llc', '<', 'stateEighth'],
      ['Green Goods Rochester eighths sit on the state median', 'eighth:minnesota-medical-solutions-rochester', '==', 'stateEighth'],
      ['Hempire edibles run below Green Goods Rochester', 'cat:hempire-llc:edible', '<', 'cat:minnesota-medical-solutions-rochester:edible'],
      ['Hempire edibles run below the state median', 'cat:hempire-llc:edible', '<', 'stateCat:edible'],
      ['Green Goods Rochester edibles run above the state median', 'cat:minnesota-medical-solutions-rochester:edible', '>', 'stateCat:edible'],
      ['Green Goods Rochester pre-rolls run below Hempire', 'cat:minnesota-medical-solutions-rochester:pre-roll', '<', 'cat:hempire-llc:pre-roll'],
      ['Green Goods Rochester pre-rolls run below the state median', 'cat:minnesota-medical-solutions-rochester:pre-roll', '<', 'stateCat:pre-roll'],
      ['Hempire pre-rolls run above the state median', 'cat:hempire-llc:pre-roll', '>', 'stateCat:pre-roll'],
      ['Green Goods Rochester cartridges run below Hempire', 'cat:minnesota-medical-solutions-rochester:cartridge', '<', 'cat:hempire-llc:cartridge'],
      ['Green Goods Rochester has a deep cartridge bench', 'catN:minnesota-medical-solutions-rochester:cartridge', '>=', 30],
      ['Hempire has a thin cartridge bench', 'catN:hempire-llc:cartridge', '<=', 15],
      ['Green Goods Rochester has more priced listings', 'listings:minnesota-medical-solutions-rochester', '>', 'listings:hempire-llc'],
      ['Green Goods Rochester has far more reviews', 'reviews:minnesota-medical-solutions-rochester', '>', 'reviews:hempire-llc'],
      ['The two Green Goods menus share most of their prices', 'overlap:minnesota-medical-solutions-rochester:minnesota-medical-solutions', '>=', 100],
    ],
    title: 'Rochester dispensaries: the two shops have traded places on flower',
    dek: 'The third biggest city in Minnesota still has exactly two licensed shops. Since we first priced them the expensive one became the cheaper one, which is the best argument we have for checking before you drive.',
    date: '2026-10-12',
    updated: '2026-10-12',
    category: 'Buying smart',
    read: 7,
    body: `
<p>Rochester is the third biggest city in Minnesota. It has the Mayo Clinic, it has around 120,000 people, and it has exactly two licensed cannabis dispensaries. Two. That is fewer than Albert Lea, a town a fifth its size an hour down I-90.</p>
<p>The upside of a two shop town is that comparison shopping takes about ninety seconds. The catch is that the answer does not hold still. When we first priced these two, one was far cheaper on flower than the other. They have since swapped, and the numbers below are read fresh from both menus every few hours.</p>

<h2>The two shops</h2>
<p><strong>Green Goods Rochester</strong>, 3456 E Circle Drive NE, (507) 481-3140, Sunday through Wednesday 10am to 8pm and Thursday through Saturday 10am to 9pm. This is the medical and adult-use location on the northeast side, part of the statewide Green Goods chain. It has {{reviews:minnesota-medical-solutions-rochester|719}} Google reviews at a {{rating:minnesota-medical-solutions-rochester|4.5}} average, which is many times the review record of the only other shop in town, and {{listings:minnesota-medical-solutions-rochester|210}} priced listings against Hempire's {{listings:hempire-llc|113}}.</p>
<p><strong>Hempire</strong>, 3135 Superior Dr NW Suite B, (507) 281-4367, over on the northwest side near the highway. Newer and much smaller, {{reviews:hempire-llc|73}} reviews at a {{rating:hempire-llc|4.4}} average. It takes debit cards, which is rarer than it should be in this business, and does online ordering. Its posted hours keep moving around in our data, so call before you drive over.</p>
<p>Both are listed on our <a href="/rochester-cannabis-dispensaries/">Rochester dispensary page</a>.</p>

<h2>The flower gap flipped</h2>
<p>This is the whole reason to read this page, and it is the opposite of what it used to be. Hempire now medians {{eighth:hempire-llc|$45}} on the eighth across {{eighthN:hempire-llc|13}} priced listings. Green Goods Rochester medians {{eighth:minnesota-medical-solutions-rochester|$50}} across {{eighthN:minnesota-medical-solutions-rochester|17}}. The statewide median eighth sits at {{stateEighth|$50}}, so Hempire is the one under the state middle now and Green Goods is sitting right on it.</p>
<p>That is a {{gapEighth:hempire-llc:minnesota-medical-solutions-rochester|$5}} gap, which is much smaller than the gap we first found here, and it points the other way. The useful lesson is not which shop is cheap today. It is that a two shop town can reverse itself inside a few months while the advice you remember stays the same. If flower is what you came for, check <a href="/cheapest-flower-rochester/">cheapest flower in Rochester</a> the morning you go rather than trusting what anyone told you in the autumn.</p>

<h2>The rest of the store splits cleanly</h2>
<p>Flower is not the whole story, and the other shelves do not all follow it.</p>
<p>Edibles go Hempire's way and not narrowly: {{cat:hempire-llc:edible|$19.99}} across {{catN:hempire-llc:edible|69}} listings against {{cat:minnesota-medical-solutions-rochester:edible|$26}} across {{catN:minnesota-medical-solutions-rochester:edible|55}}. Hempire is under the statewide {{stateCat:edible|$23}} and Green Goods is over it, so the shop with the cheaper flower also has the cheaper gummies right now.</p>
<p>Pre-rolls go the other way hard. Green Goods runs {{cat:minnesota-medical-solutions-rochester:pre-roll|$12}} across {{catN:minnesota-medical-solutions-rochester:pre-roll|21}} listings, well under the statewide {{stateCat:pre-roll|$16.99}}, against {{cat:hempire-llc:pre-roll|$25.01}} at Hempire on {{catN:hempire-llc:pre-roll|6}}. That is the widest proportional split between these two menus.</p>
<p>Drinks are too thin at both to call. Hempire medians {{cat:hempire-llc:beverage|$8}} and Green Goods {{cat:minnesota-medical-solutions-rochester:beverage|$25}}, but each rests on the smallest sample we will publish a median from, and the Green Goods figure is multipacks rather than cans. Treat both as a sign of what is stocked rather than a price comparison. Hempire takes debit and does online ordering, and reviewers consistently say the staff take real time with you, which is worth something if this is new to you. Our <a href="/blog/first-time-dispensary-guide-minnesota/">first time guide</a> covers what to ask at the counter.</p>

<h2>Carts are the one shelf with a clear winner</h2>
<p>Cart coverage in this town used to be almost nothing. It is not any more, but only at one of the two. Green Goods Rochester lists {{catN:minnesota-medical-solutions-rochester:cartridge|62}} priced cartridges at a median of {{cat:minnesota-medical-solutions-rochester:cartridge|$62.83}}, right on the statewide figure. Hempire lists {{catN:hempire-llc:cartridge|7}} at {{cat:hempire-llc:cartridge|$75.01}}.</p>
<p>So if you vape, the answer in Rochester is E Circle Drive, on price and on choice both. Check the oil weight before you compare anything, because a half gram and a full gram sit next to each other on nearly every cart menu in the state. The <a href="/blog/vape-cartridges-minnesota/">cartridge buying guide</a> covers what is actually on the label. With a seven item shelf at the other shop, call ahead if Hempire is where you are headed.</p>

<h2>You are not paying an outstate premium here</h2>
<p>Here is the surprise. Northern Minnesota shoppers reliably pay more than the metro does, which we wrote about in the <a href="/blog/duluth-dispensaries-minnesota/">Duluth guide</a>. Rochester does not work that way at the chain.</p>
<p>Green Goods stocks {{overlap:minnesota-medical-solutions-rochester:minnesota-medical-solutions|151}} of the same products in Rochester and Minneapolis, and the large majority carry the identical price in both cities. The chain sets a number and holds it across all eight of its Minnesota locations. Where Rochester does differ it is usually an edible, and usually the pricier side, so it is worth a look at <a href="/cheapest-edible-rochester/">cheapest edibles in Rochester</a> before you stock up on gummies.</p>
<p>The lesson is bigger than Rochester. At a chain, driving to another location to compare buys you nothing, because the price is the price. At independents it is worth real money, which is why the <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> pays off most in the metro.</p>

<h2>If you are willing to drive</h2>
<p>Forty one miles east, <a href="/winona-cannabis-dispensaries/">Winona</a> has two shops, and Winona Dispensary is among the best reviewed in southern Minnesota. About the same distance northeast, Island Peži in <a href="/welch-cannabis-dispensaries/">Welch</a> is a tribal operation, running under its own sovereign regulations. Mn THC Co in <a href="/dundas-cannabis-dispensaries/">Dundas</a> is forty five miles north, right off the highway if you are heading to the Cities anyway.</p>
<p>And an hour southwest on I-90 is <a href="/albert-lea-cannabis-dispensaries/">Albert Lea</a>, which has six dispensaries for 18,000 people and all the price pressure that comes with it. We covered that town in the <a href="/blog/albert-lea-dispensaries-minnesota/">Albert Lea guide</a>. If you are making a real run of it, that is where the competition actually lives.</p>

<h2>The short version</h2>
<p>As it stands today: flower and edibles at Hempire, pre-rolls and carts at Green Goods, and do not assume outstate means overpaying, because on flower in this town it does not. The bigger point is that every sentence in that list has already been true the other way round once. Prices move, so check the <a href="/rochester-cannabis-dispensaries/">Rochester page</a> the morning you go, and the <a href="/tax-calculator/">tax calculator</a> for the real out the door number.</p>
`,
    related: [
      { href: '/rochester-cannabis-dispensaries/', label: 'Rochester dispensaries' },
      { href: '/cheapest-flower-rochester/', label: 'Cheapest flower in Rochester' },
      { href: '/blog/albert-lea-dispensaries-minnesota/', label: 'Albert Lea guide' },
    ],
  },

  {
    slug: 'cannabis-winter-minnesota',
    title: 'Cannabis and a Minnesota winter: what actually changes',
    dek: 'Cold kills vape batteries, furnace air turns good flower to dust, and the dark months change how cannabis lands. Here is what to do about each one.',
    date: '2026-10-19',
    updated: '2026-10-19',
    category: 'Wellness',
    read: 7,
    body: `
<p>Winter here is not a mood, it is six months of logistics. It changes your car, your house, your sleep, and how far you are willing to drive for anything. It changes cannabis too, in a few specific ways worth knowing before the first real cold snap.</p>

<h2>Your cartridge will not work in a cold car</h2>
<p>This is the one people learn the hard way in a parking lot in January. Cannabis oil thickens when it is cold, and lithium batteries lose voltage in the cold on top of that. Leave a vape in the console overnight at fifteen below and in the morning it will either produce nothing at all, or you will pull hard on it and get a mouthful of oil once it finally moves.</p>
<p>The fix is simple. Do not store a cart in the car. If it has been out in the cold, bring it inside and give it twenty minutes in your pocket before you use it, then take gentle draws rather than forcing it. Charge the battery indoors. What you are actually buying is covered in our <a href="/blog/vape-cartridges-minnesota/">cartridge guide</a>.</p>

<h2>Furnace air is what actually dries your flower</h2>
<p>People blame summer heat for stale weed. In Minnesota it is winter that does the damage. Forced air heat in a closed up house routinely drops indoor humidity into the twenties, drier than any other time of year, and flower left in a baggie or sitting in a grinder goes brittle in a week or two.</p>
<p>A two way humidity pack in a sealed glass jar fixes it for a couple of dollars. In winter that stops being a nice upgrade and starts being the thing that keeps a $49 eighth from turning harsh before you finish it. Our <a href="/blog/how-to-store-cannabis-minnesota/">storage guide</a> has the rest, including why the freezer is a bad idea, which is the other thing people try once it is cold out.</p>

<h2>The cold car is a legal problem too</h2>
<p>Cold or not, cannabis in a vehicle in Minnesota needs to be sealed and out of reach, ideally in the trunk. Winter makes people sloppy about this, because nobody wants to stand in a parking lot in a parka reorganizing the car. Do it anyway. Our <a href="/blog/cannabis-and-driving-minnesota/">driving guide</a> has the rules, and the <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> page has the full set.</p>
<p>The other winter driving point is the boring one. Impairment does not care about road conditions, and road conditions in February are already asking enough of you. Plan the ride first.</p>

<h2>The dark months change how it lands</h2>
<p>Here is the part the industry does not much like saying out loud. The Twin Cities lose close to seven hours of daylight between the June solstice and the December one, and for a lot of people that comes with a real drop in mood and energy. Cannabis is not a treatment for that, and for some people it makes it worse.</p>
<p>The pattern we hear most is the same loop every time. The evening gets long and dark, cannabis makes the couch easier, the couch quietly replaces the walk and the phone call and the gym, and by February the low mood has a lot more to work with than it did in November. That is not a character flaw. It is what happens when the thing that feels best indoors is also the thing that keeps you indoors.</p>
<p>If winter is hard for you, the honest advice is to keep cannabis as something you do after the day rather than instead of the day, watch whether your dose is drifting upward, and take a break if the answer is yes. Our <a href="/blog/tolerance-break-minnesota/">tolerance break guide</a> is written for exactly that, and the piece on <a href="/blog/cannabis-for-anxiety-minnesota/">cannabis and anxiety</a> covers when it helps and when it backfires. If the low is bigger than a winter slump, that is a doctor conversation, not a dispensary one.</p>

<h2>Winter sleep, and why more is not better</h2>
<p>Dark mornings push your sleep later and dark evenings pull it earlier, and plenty of people reach for something indica leaning to force the issue. It works, up to a point. THC can shorten the time it takes to fall asleep while also cutting into REM sleep, which is why heavy nightly use can leave you groggy rather than rested. Our <a href="/blog/cannabis-for-sleep-minnesota/">sleep guide</a> walks through it honestly, including why a smaller dose often does the job better than a bigger one.</p>

<h2>Shop like it is winter</h2>
<p>Practical stuff, because a January trip is a bigger deal than a July one.</p>
<ul>
  <li><strong>Check hours before you leave.</strong> Winter hours shift and holiday closures catch people out. Our <a href="/open-now/">open now page</a> tracks what is actually open right now.</li>
  <li><strong>Buy up a size.</strong> Fewer trips in bad weather, and a quarter is almost always cheaper per gram than two eighths. More in the <a href="/blog/how-to-save-money-minnesota-dispensaries/">saving money guide</a>.</li>
  <li><strong>Use curbside and online ordering.</strong> Plenty of shops offer both, and it is the difference between a two minute stop and standing in a line in your boots.</li>
  <li><strong>Compare before you go.</strong> You are far less likely to shop around when it is ten below, which is exactly when overpaying happens. Two minutes on the <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> or the <a href="/weed-deals-twin-cities/">deals page</a> beats making a second trip.</li>
</ul>

<p>None of this is dramatic. Keep the cart warm, keep the flower sealed, keep the car legal, and keep an honest eye on whether winter is using cannabis more than you are. That last one is the only one that really matters by March.</p>
`,
    related: [
      { href: '/blog/cannabis-for-sleep-minnesota/', label: 'Cannabis for sleep' },
      { href: '/blog/how-to-store-cannabis-minnesota/', label: 'How to store cannabis' },
      { href: '/blog/tolerance-break-minnesota/', label: 'Taking a tolerance break' },
    ],
  },
  {
    slug: 'mankato-dispensaries-minnesota',
    title: 'Mankato dispensaries and the price gap between RISE and Voyager',
    dek: 'The two Mankato menus have landed on the same median eighth. Edibles go to Voyager, cartridges and pre-rolls to RISE, and almost nothing is on both shelves at once.',
    date: '2026-10-26',
    updated: '2026-12-21',
    category: 'Buying smart',
    read: 2,
    claims: [
      ['The two Mankato eighth medians match', 'eighth:rise-mankato', '==', 'eighth:voyager-cannabis-co'],
      ['RISE has the deeper eighth bench', 'eighthN:rise-mankato', '>', 'eighthN:voyager-cannabis-co'],
      ['RISE has eighths below its median', 'eighthLo:rise-mankato', '<', 'eighth:rise-mankato'],
      ['Voyager has eighths below both medians', 'eighthLo:voyager-cannabis-co', '<', 'eighth:rise-mankato'],
      ['The price ranges overlap', 'eighthHi:rise-mankato', '>', 'eighthLo:voyager-cannabis-co'],
      ['RISE is above the lowest measured shop median', 'eighth:rise-mankato', '>', 'stateCheapestSize:3.5'],
      ['RISE quarter costs less per gram than the eighth', 'pergram:rise-mankato:7', '<', 'pergram:rise-mankato:3.5'],
      ['RISE half ounce costs less per gram than the quarter', 'pergram:rise-mankato:14', '<', 'pergram:rise-mankato:7'],
      ['RISE ounce costs less per gram than the half', 'pergram:rise-mankato:28', '<', 'pergram:rise-mankato:14'],
      ['Voyager edibles run lower', 'cat:voyager-cannabis-co:edible', '<', 'cat:rise-mankato:edible'],
      ['Voyager pre-rolls now run lower', 'cat:voyager-cannabis-co:pre-roll', '<', 'cat:rise-mankato:pre-roll'],
      ['RISE has enough topicals to price', 'catN:rise-mankato:topical', '>=', 3],
      ['Voyager topicals are too thin to price', 'catN:voyager-cannabis-co:topical', '<=', 2],
      ['The edible split is at least ten dollars', 'gap:rise-mankato:voyager-cannabis-co:edible', '>=', 10],
      ['RISE cartridges run lower', 'cat:rise-mankato:cartridge', '<', 'cat:voyager-cannabis-co:cartridge'],
      ['The two menus have little overlap', 'overlap:rise-mankato:voyager-cannabis-co', '<', 5],
    ],
    body: `
<p>Start with the two addresses. RISE is at 1 Sioux Road, Suite 100. Voyager Cannabis Co is at 1889 Madison Avenue. Our <a href="/mankato-cannabis-dispensaries/">Mankato directory</a> also lists Crafty Canna Mist on Sioux Road. We have prices for RISE and Voyager, so those are the two menus in this comparison.</p>

<h2>What an eighth costs across town</h2>
<p>At RISE the median is {{eighth:rise-mankato|$50}} across {{eighthN:rise-mankato|52}} eighths, with prices from {{eighthLo:rise-mankato|$32}} to {{eighthHi:rise-mankato|$65}}. Voyager lists {{eighthN:voyager-cannabis-co|31}} eighths from {{eighthLo:voyager-cannabis-co|$25}} to {{eighthHi:voyager-cannabis-co|$65}}, with a median of {{eighth:voyager-cannabis-co|$50}}. The two middles have met. What has not evened out is the depth behind them: RISE has the longer list, so its median moves less when one jar sells out, and both ranges run well below the middle. You can find a price under either median at either shop.</p>
<p>For scale, the statewide median rounds to {{stateEighth|$50}}. The lowest shop median we can measure in Minnesota is {{stateCheapestSize:3.5|$38}}, below the RISE figure. The <a href="/cheapest-flower-mankato/">Mankato flower listings</a> show individual prices.</p>

<h2>What changes at seven grams</h2>
<p>At RISE the quarter runs {{size:rise-mankato:7|$80}}. That works out to {{pergram:rise-mankato:7|$11.43}} a gram, down from {{pergram:rise-mankato:3.5|$14.29}} for an eighth. The half ounce runs {{size:rise-mankato:14|$150}}, or {{pergram:rise-mankato:14|$10.71}} a gram. The ounce runs {{size:rise-mankato:28|$275}}, or {{pergram:rise-mankato:28|$9.82}} a gram. Each step brings the unit price down. Those are four groups of listings, so the strains in the bigger jars may be different.</p>

<h2>Where the comparison changes direction</h2>
<p>Voyager’s <a href="/cheapest-edible-mankato/">edibles</a> run {{cat:voyager-cannabis-co:edible|$15}} at the median against {{cat:rise-mankato:edible|$32}} at RISE, a split of {{gap:rise-mankato:voyager-cannabis-co:edible|$10}} at the median. Check the milligrams in each package before reading that as savings, because a ten pack and a two pack sit next to each other on both shelves.</p>
<p>Cartridges point back the other way. RISE comes in at {{cat:rise-mankato:cartridge|$65}} across {{catN:rise-mankato:cartridge|105}} listings, Voyager at {{cat:voyager-cannabis-co:cartridge|$75}} across {{catN:voyager-cannabis-co:cartridge|17}}, a gap of {{gap:rise-mankato:voyager-cannabis-co:cartridge|$10}}. A half gram cartridge and a full gram both count as one listing here, and Voyager’s short list is the one to read carefully.</p>
<p>Pre-rolls have since flipped to Voyager, {{cat:voyager-cannabis-co:pre-roll|$20}} against {{cat:rise-mankato:pre-roll|$23}} at RISE. Read that one with the sample sizes in view: Voyager’s median rests on {{catN:voyager-cannabis-co:pre-roll|10}} priced listings and RISE’s on {{catN:rise-mankato:pre-roll|67}}, so the short list is the one more likely to move next week.</p>
<p>Topicals are still only half a comparison, but the halves have swapped. RISE now carries {{catN:rise-mankato:topical|5}} priced topicals at a median of {{cat:rise-mankato:topical|$40}}, over the three we require, while Voyager has dropped to {{catN:voyager-cannabis-co:topical|2}}. One side of a comparison is still not a comparison, so treat the RISE number as a standalone price rather than a verdict on the town.</p>
<p>How often can you compare the very same item? Our count of products with prices at both shops is {{overlap:rise-mankato:voyager-cannabis-co|1}}. With so little overlap, these numbers tell you more about what each shop carries than what it charges for the same thing.</p>
`,
    related: [
      { href: '/mankato-cannabis-dispensaries/', label: 'Mankato dispensaries' },
      { href: '/cheapest-flower-mankato/', label: 'Cheapest flower in Mankato' },
      { href: '/blog/albert-lea-dispensaries-minnesota/', label: 'Albert Lea guide' },
    ],
  },

  {
    slug: 'blaine-dispensaries-minnesota',
    title: 'Blaine dispensaries and where the price per gram bottoms out',
    dek: 'The ounce at Green Goods Blaine is now the cheapest gram on the menu, and it ties the lowest ounce median we can measure anywhere in Minnesota. The rest of the shelves do not follow.',
    date: '2026-11-02',
    updated: '2026-12-21',
    category: 'Buying smart',
    read: 2,
    claims: [
      ['The quarter costs less per gram than the eighth', 'pergram:green-goods-blaine:7', '<', 'pergram:green-goods-blaine:3.5'],
      ['The half ounce costs less per gram than the quarter', 'pergram:green-goods-blaine:14', '<', 'pergram:green-goods-blaine:7'],
      ['The ounce costs less per gram than the half ounce', 'pergram:green-goods-blaine:28', '<', 'pergram:green-goods-blaine:14'],
      ['Blaine matches the lowest statewide ounce median', 'size:green-goods-blaine:28', '==', 'stateCheapestSize:28'],
      ['Blaine cartridges run above the state median', 'cat:green-goods-blaine:cartridge', '>', 'stateCat:cartridge'],
      ['Blaine edibles run above the state median', 'cat:green-goods-blaine:edible', '>', 'stateCat:edible'],
      ['Blaine tinctures run above the state median', 'cat:green-goods-blaine:tincture', '>', 'stateCat:tincture'],
      ['Too few drink prices for a median', 'catN:green-goods-blaine:beverage', '<', 3],
      ['Concentrates only just clear the median bar', 'catN:green-goods-blaine:concentrate', '>=', 3],
    ],
    body: `
<p>Three shops show up on the <a href="/blaine-cannabis-dispensaries/">Blaine map</a>. We have {{listings:green-goods-blaine|189}} priced listings for Green Goods at 672 County Highway 10. We don’t have current prices for Blaine Dispensary at 1536 NE 125th Avenue or Loon Leaf at 8700 University Avenue NE. A blank spot on our map tells you about our coverage. Either shop could have the same product for less.</p>

<h2>Where the price per gram bottoms out</h2>
<p>At Green Goods the median eighth is {{eighth:green-goods-blaine|$50}} across {{eighthN:green-goods-blaine|18}} listings. The Minnesota median rounds to {{stateEighth|$50}}, so the eighth here is as plain as it gets. The interesting part starts one size up.</p>
<ul>
  <li>An eighth works out to {{pergram:green-goods-blaine:3.5|$14.29}} a gram.</li>
  <li>A quarter at {{size:green-goods-blaine:7|$70}} comes to {{pergram:green-goods-blaine:7|$10.00}} a gram.</li>
  <li>A half ounce at {{size:green-goods-blaine:14|$120}} comes to {{pergram:green-goods-blaine:14|$8.57}} a gram.</li>
  <li>An ounce at {{size:green-goods-blaine:28|$220}} comes to {{pergram:green-goods-blaine:28|$7.86}} a gram.</li>
</ul>
<p>Every step down the list is cheaper per gram than the one above it, and the ounce is the floor. That is a change. When we first wrote this guide the ounce here carried a worse per gram price than the half ounce, which is the kind of thing worth checking before you assume the big jar is the deal. Right now it is. Our <a href="/cheapest-flower-blaine/">Blaine flower page</a> shows the individual listings behind each of those groups, and the strains in the ounce jars are not always the strains in the eighths.</p>
<p>Worth knowing where that number sits. The lowest ounce median we can measure at any Minnesota shop is {{stateCheapestSize:28|$220}}, and the Blaine ounce is exactly that. It is not a Blaine special though. Green Goods has the same ounce median at every location we price, so you are looking at a chain decision rather than a local one, and you can get it in <a href="/burnsville-cannabis-dispensaries/">Burnsville</a> or <a href="/woodbury-cannabis-dispensaries/">Woodbury</a> just as easily.</p>

<h2>Where a median helps and where it falls short</h2>
<p>The flower ladder is the good news and it stops there. Cartridges run {{cat:green-goods-blaine:cartridge|$65}} across {{catN:green-goods-blaine:cartridge|63}} listings, just over the statewide {{stateCat:cartridge|$64}}. Pre-rolls run {{cat:green-goods-blaine:pre-roll|$30}} against {{stateCat:pre-roll|$16.99}} statewide, which is close to double. Edibles at {{cat:green-goods-blaine:edible|$32}} and tinctures at {{cat:green-goods-blaine:tincture|$70}} both run well above their statewide medians of {{stateCat:edible|$24}} and {{stateCat:tincture|$40}}. So this is a flower stop. If cartridges or gummies are the bulk of your order, the <a href="/cheapest-cartridge-blaine/">Blaine cartridge listings</a> and a look at <a href="/weed-deals-twin-cities/">this week’s deals</a> will serve you better than the shelf price here.</p>
<p>We need three prices before we will report a median, which is why some shelves are missing above. The drink count here is {{catN:green-goods-blaine:beverage|2}}, under that bar, so we are not going to tell you what a can costs in Blaine. Concentrates only just clear it at {{cat:green-goods-blaine:concentrate|$99}}, so read that one as a hint. If you are comparing a specific item across town, check the exact weight and package count on the menu.</p>
`,
    related: [
      { href: '/blaine-cannabis-dispensaries/', label: 'Blaine dispensaries' },
      { href: '/cheapest-flower-blaine/', label: 'Cheapest flower in Blaine' },
      { href: '/blog/brooklyn-park-dispensaries-minnesota/', label: 'Brooklyn Park guide' },
    ],
  },

  {
    slug: 'minnesota-cannabis-numbers-october-2026',
    title: 'Minnesota cannabis by the numbers: the price of an eighth finally moved',
    dek: 'For two months the median eighth cost fifty dollars. This month it is $48, and seventeen shops now sell a $40 eighth. Sixteen of them are chains.',
    date: '2026-10-12',
    updated: '2026-10-12',
    category: 'Market watch',
    read: 5,
    body: `
<p>Once a month we write down what our own data says about Minnesota's legal market. No predictions, just what is on the shelves and what it costs, from our tracking as of mid October 2026. Where we could not verify a number we left it out.</p>

<h2>The price of an eighth finally moved</h2>
<p>For two months straight the median eighth of flower in Minnesota was fifty dollars. In August it was right around $50. In September it was $49.97. Today it is $48.</p>
<p>Two dollars is not a crash. But it is the first time the middle of this market has moved at all, and where it moved from matters more than how far. The ninetieth percentile eighth was $60 in September and is $56 today. The tenth percentile has not budged off $40 all year.</p>
<p>The floor is holding and the ceiling is sagging. The honest range for an ordinary eighth is now forty to fifty six dollars. The rest of the medians sit on our <a href="/minnesota-cannabis-prices/">price page</a>.</p>

<h2>Seventeen shops sell a $40 eighth, and sixteen are chains</h2>
<p>The statewide median is the least useful number here, because nobody shops statewide.</p>
<p>Seventeen dispensaries run a median eighth of exactly $40. Sixteen of them are RISE or Green Goods locations. The only one that is not is Bloom Wellness in St. Paul.</p>
<p>Now the other end. The four priciest shops for an ordinary eighth are Voyager Cannabis Co in Mankato at a $65 median, Hempire in Rochester which prices every eighth we can see at $61.99, and Flame &amp; Flora in Prior Lake and Nativecare in West St. Paul, both at $60. All four are independents.</p>
<p>That cuts against the usual instinct, so we will say it plainly. On flower, right now, the chains are the cheap ones and it is not close. Mankato holds both ends of it: RISE runs a $40 median eighth and Voyager runs $65, in the same town, and nothing about either storefront tells you which one you walked into until you read a price tag. The <a href="/mankato-cannabis-dispensaries/">Mankato page</a> and <a href="/cheapest-flower-mankato/">cheapest flower in Mankato</a> have the live numbers.</p>

<h2>Chains run one price list. Independents run 167 of them.</h2>
<p>Last month we found most products sold at three or more shops were priced identically, and said the cause was chains arriving, not prices converging. Another month of data makes that sharper.</p>
<p>Of the 621 products carried at three or more shops, 357 are priced identically everywhere they appear. RISE has eight Minnesota locations, and of the 283 products it stocks at three or more of its own stores, 232 are the same price at every one. Green Goods also has eight, and 188 of its 227 match. Two statewide price lists run off a spreadsheet, and that is most of the convergence.</p>
<p>Take those two out and only independents are left. Of the 167 products carried at three or more independent shops, eleven are priced the same at all of them. A Brownie Scout .35 gram sits on eleven menus from $31 to $65.</p>
<p>So at a chain, comparing locations is a waste of your afternoon. At independents it is the highest paid ten minutes in this hobby: the median gap on a product that varies at all is $5, and the tail runs to $27. That is what the <a href="/price-spread-index/">price spread index</a> is for.</p>

<h2>146 of the 152 shops we track are confirmed open</h2>
<p>We hold 152 dispensary records and 146 clear our bar for confirmed operating, which is the number the site shows you. Last month those were 156 and 138. Four records came out because they did not hold up and eight more shops started showing real menus or hours, so the gap between tracked and confirmed open went from eighteen shops to six.</p>
<p>Those last six are all single license holders in smaller towns, two of them in Albert Lea, with no menu we can read yet. That is the honest edge of what we can see.</p>
<p>Of the 146 open shops, 75 are in the metro and 71 are in greater Minnesota across 88 cities, a near even split that has held every month we have measured it. Behind all of it sits 7,091 products from 90 shops with readable menus and just under 11,000 priced listings. <a href="/dispensaries/">The directory</a> has every shop and <a href="/open-now/">open now</a> says who is selling this minute.</p>

<h2>Carts doubled again and the labeling got worse</h2>
<p>In August we counted 49 cartridges statewide. In September, 242. Today, 454. Still the fastest growing shelf on the site.</p>
<p>The good news is that the size penalty is shrinking. The median half gram is $58 and the median full gram is $60.75, where last month that gap was closer to six dollars. Per gram that is about $116 against $61, so the full gram is roughly half price for the same oil.</p>
<p>The bad news is that 81 cartridge listings show no size at all, up from 41 last month. The shelf is filling faster than anyone's menu software can track. Check the size before the price, every time. The method is in <a href="/blog/vape-cartridges-minnesota/">the cartridge buying guide</a>, or <a href="/products/cartridge/">browse carts here</a>.</p>

<h2>What we would actually do with this</h2>
<p>Drop the fifty dollar rule of thumb and carry $48. More than $56 for an ordinary eighth puts you in the top tenth of this market, so know what you are paying for. Check the size on every cart. And if flower is most of your basket, price a chain before you assume the shop down the road is the better deal, because this month the data says otherwise.</p>
<p>The fundamentals are in <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a> and <a href="/blog/thc-percentage-myth-minnesota/">why the THC number is a bad filter</a>. We will run these again next month and tell you what moved.</p>
`,
    related: [
      { href: '/price-spread-index/', label: 'Price spread index' },
      { href: '/minnesota-cannabis-prices/', label: 'Minnesota price medians' },
      { href: '/blog/how-to-save-money-minnesota-dispensaries/', label: 'How to actually save money' },
    ],
  },
  {
    slug: 'winona-dispensaries-minnesota',
    title: 'Winona dispensaries: a real guide to both shops',
    dek: 'Two licensed shops, four blocks apart, with menus that do not overlap on a single product. Here is how to shop them, and what the river has to do with it.',
    date: '2026-11-09',
    updated: '2026-11-09',
    category: 'Buying smart',
    read: 7,
    claims: [
      ['the two Winona menus still share no products', 'overlap:winona-dispensary:black-bear-weed-dispensary-winona', '==', 0],
      ['Winona Dispensary cheaper on the median eighth', 'eighth:winona-dispensary', '<', 'eighth:black-bear-weed-dispensary-winona'],
      ['Black Bear cheaper on carts', 'cat:black-bear-weed-dispensary-winona:cartridge', '<', 'cat:winona-dispensary:cartridge'],
      ['Black Bear cheaper on edibles', 'cat:black-bear-weed-dispensary-winona:edible', '<', 'cat:winona-dispensary:edible'],
      ['Black Bear cheaper on drinks', 'cat:black-bear-weed-dispensary-winona:beverage', '<', 'cat:winona-dispensary:beverage'],
      ['Black Bear tincture shelf still deep enough to price', 'catN:black-bear-weed-dispensary-winona:tincture', '>=', 3],
      ['Winona tincture shelf still too thin to price', 'catN:winona-dispensary:tincture', '<', 3],
      ['both Winona shops run above the state median eighth', 'eighth:winona-dispensary', '>', 'stateEighth'],
      ['both Winona shops run above the state median eighth (Black Bear)', 'eighth:black-bear-weed-dispensary-winona', '>', 'stateEighth'],
      ['Winona Dispensary still the deeper menu', 'listings:winona-dispensary', '>', 'listings:black-bear-weed-dispensary-winona'],
    ],
    body: `
<p>Winona has two licensed cannabis dispensaries and they sit four blocks from each other in the same downtown. That looks like the setup for a price war. It is not, and the reason why is the single most useful thing to know before you shop here.</p>

<h2>The two shops</h2>
<ul>
  <li><strong>Winona Dispensary</strong>, 173 East 2nd Street. Open 9am to 9pm. (507) 615-0017. {{rating:winona-dispensary|4.9}} stars across {{reviews:winona-dispensary|about 150}} Google reviews.</li>
  <li><strong>Black Bear Weed Dispensary</strong>, 104 East 4th Street. Open 11am to 7pm. (507) 474-0097. {{rating:black-bear-weed-dispensary-winona|4.9}} stars across {{reviews:black-bear-weed-dispensary-winona|about 50}} Google reviews.</li>
</ul>
<p>Both are downtown and walkable from each other, and both are genuinely well liked. A 4.9 average is not a normal retail score, and having two of them in one small city says something real about how people are being treated at the counter here. Maps and whatever menu data each shop publishes sit on our <a href="/winona-cannabis-dispensaries/">Winona dispensary page</a>.</p>

<h2>Their menus do not overlap, at all</h2>
<p>We track {{listings:winona-dispensary|over 200}} priced listings at Winona Dispensary and {{listings:black-bear-weed-dispensary-winona|over 100}} at Black Bear. The number of products that appear on both menus is zero. Not a handful. Zero.</p>
<p>That matters because it changes your whole strategy. In the metro you can price the same jar at four shops and pocket the difference, which is the entire trick behind our <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a>. In Winona there is no same jar. You are not picking between two prices for one product, you are picking between two stores that happen to stock the same categories from different suppliers.</p>
<p>So compare by shelf instead of by product. Here is how that shakes out right now.</p>

<h2>Who is cheaper on what</h2>
<ul>
  <li><strong>Flower:</strong> Winona Dispensary on the median eighth, {{eighth:winona-dispensary|$53}} against {{eighth:black-bear-weed-dispensary-winona|$60}}. Black Bear's single cheapest eighth is the lower of the two though, at {{eighthLo:black-bear-weed-dispensary-winona|$40}}, so if flower is the errand it is worth a look at both shelves.</li>
  <li><strong>Pre-rolls:</strong> {{cheaper:winona-dispensary:black-bear-weed-dispensary-winona:pre-roll|too close to call today}}, by {{gap:winona-dispensary:black-bear-weed-dispensary-winona:pre-roll|a couple of dollars}}. This one has traded places between the two shops, so check rather than assume.</li>
  <li><strong>Cartridges:</strong> {{cheaper:winona-dispensary:black-bear-weed-dispensary-winona:cartridge|Black Bear}}, by {{gap:winona-dispensary:black-bear-weed-dispensary-winona:cartridge|about $4}}. This shelf has changed hands between the two shops, so read it on the day rather than trusting the direction.</li>
  <li><strong>Edibles:</strong> Black Bear, {{cat:black-bear-weed-dispensary-winona:edible|$18.75}} against {{cat:winona-dispensary:edible|$20.38}}.</li>
  <li><strong>Drinks:</strong> Black Bear, and this is the biggest gap on the board. Median {{cat:black-bear-weed-dispensary-winona:beverage|$5}} against {{cat:winona-dispensary:beverage|$7.33}}.</li>
  <li><strong>Tinctures:</strong> Black Bear, {{cat:black-bear-weed-dispensary-winona:tincture|$44}} across {{catN:black-bear-weed-dispensary-winona:tincture|six}} listings. Winona Dispensary carries too few for us to put a median on, so this one is Black Bear by default rather than by a beating.</li>
</ul>
<p>Read that as a rule of thumb and not gospel. Because the menus share nothing, these medians are comparing different products, so an eighth at one shop and an eighth at the other are not the same eighth. What the pattern does tell you honestly: Winona Dispensary is the deeper flower shop, with a menu close to twice the size, and Black Bear is the better stop for drinks, edibles, tinctures and, as of this week, carts. If you want both, you can genuinely do both in one walk.</p>

<h2>Winona pays a little more than the metro</h2>
<p>Statewide, the median eighth across the {{shopCount|144}} dispensaries we track sits at {{stateEighth|$50}}. Both Winona shops run above that. That is a normal outstate premium and not anybody gouging you: fewer shops means less price pressure, and product has to travel further to get here. It does mean the metro trick of walking away from an overpriced eighth has less leverage in Winona, so judge the jar on its merits. Our piece on <a href="/blog/thc-percentage-myth-minnesota/">why the THC number is a bad filter</a> is the better tool here than price alone.</p>

<h2>About the river</h2>
<p>Wisconsin starts on the far bank of the Mississippi, which in Winona means it starts about a mile from the counter. Wisconsin has not legalized adult-use cannabis. Legalization bills were introduced there again in 2026 and did not advance. So for a lot of people in Buffalo County, or up the road around La Crosse, the nearest legal dispensary is in Minnesota, and Winona is the first one across the water.</p>
<p>Two things follow from that. If you are coming over from Wisconsin, you can buy here legally at 21 or older with any valid government ID, and your state of residence does not matter to the shop. Taking it home is the different question, and the answer is that it becomes a crime the moment you cross the bridge. We spelled that out in <a href="/blog/traveling-with-cannabis-minnesota/">traveling with cannabis</a>. If you are local, expect weekend afternoons to be busier than a city of 25,000 people would otherwise explain.</p>

<h2>Two practical notes</h2>
<p>Watch the hours. Black Bear closes at 7pm, which is early enough to catch people out, while Winona Dispensary runs 9am to 9pm. If you are making an evening run, you have one option, not two.</p>
<p>And bring cash. Card workarounds at dispensaries carry a fee per transaction, and small shops lean on them harder than big ones. The rest of the first-visit mechanics are in our <a href="/blog/first-time-dispensary-guide-minnesota/">first dispensary visit guide</a>.</p>

<h2>Is it worth a drive from the metro?</h2>
<p>No, and we will keep saying this about every outstate town. The metro has far more shops competing on price, and the <a href="/dispensaries/">full directory</a> will find you a closer and cheaper option. But if you are already in Winona for the bluffs, a Great River Shakespeare weekend or a kid at the university, both of these shops are a good stop, and the four blocks between them make comparison shopping a walk instead of a trip.</p>
`,
    related: [
      { href: '/winona-cannabis-dispensaries/', label: 'Winona dispensaries' },
      { href: '/cheapest-flower-winona/', label: 'Cheapest flower in Winona' },
      { href: '/dispensaries/', label: 'Full dispensary directory' },
    ],
  },

  {
    slug: 'terpenes-explained-minnesota',
    title: 'Terpenes, explained: why the jar that smells best is usually the one you want',
    dek: 'Minnesota menus almost never publish a terpene profile. Here is what terpenes actually do, what the science honestly supports, and how to shop by nose instead.',
    date: '2026-11-16',
    updated: '2026-11-16',
    category: 'Buying smart',
    read: 6,
    body: `
<p>Ask a budtender what makes one eighth better than another and a good one will eventually get to terpenes. Then you look at the menu and there is not a terpene number anywhere on it. That gap is the whole problem, so let us close it.</p>

<h2>What a terpene actually is</h2>
<p>Terpenes are the aromatic compounds that give a plant its smell. They are not unique to cannabis at all. The sharpness in a lemon peel, the resin smell of a pine stand off Highway 61, the bite of cracked black pepper: all terpenes. Cannabis just happens to make a lot of them, in combinations that differ noticeably from one cultivar to the next.</p>
<p>THC is why cannabis is intoxicating. Terpenes are most of why one intoxicating jar smells like diesel and another smells like a fruit snack, and quite possibly part of why they do not feel identical at the same potency.</p>

<h2>Minnesota menus do not tell you this</h2>
<p>We price 7,343 product listings across the state. The number that mention terpenes anywhere in the listing is 22, and most of those are gummies advertising terpenes added back in, not flower publishing a lab profile. Call it three listings in a thousand.</p>
<p>That is not shops hiding something. Full terpene panels cost money on top of the required potency testing, and in a market this young most operators are not paying for them yet. It does mean the data-driven approach that works for price does not work here. You cannot filter a menu by myrcene in Minnesota in 2026. You have to use your nose and your budtender.</p>

<h2>The six you will actually run into</h2>
<ul>
  <li><strong>Myrcene.</strong> Earthy, musky, a little like ripe mango. The most common terpene in cannabis.</li>
  <li><strong>Limonene.</strong> Citrus peel. Bright and sharp, common in the lemon and haze lineages.</li>
  <li><strong>Caryophyllene.</strong> Black pepper and clove. Peppery heat on the nose.</li>
  <li><strong>Pinene.</strong> Pine and rosemary. Clean and sappy.</li>
  <li><strong>Linalool.</strong> Lavender, faintly floral and soapy.</li>
  <li><strong>Terpinolene.</strong> Hard to pin down, usually described as fruity and herbal with an almost chemical edge.</li>
</ul>
<p>You will smell two or three of these dominating any given jar, and once you have named them a few times you will start recognizing them instantly. That skill is worth more at the counter than any number on a label.</p>

<h2>What the science honestly supports</h2>
<p>Here is where most cannabis writing goes wrong, so let us be straight. The popular claim is the entourage effect: terpenes shaping and steering the effects of THC. It is a plausible idea with real laboratory support and genuinely thin human evidence. Controlled studies in people are few, small, and not consistent.</p>
<p>What is solid: caryophyllene binds a cannabinoid receptor directly, which is actual pharmacology rather than marketing. What is shakier than the internet suggests: the confident charts telling you myrcene makes flower sedating and limonene makes it energizing. Those come mostly from lab work on isolated compounds at doses far above what is in a joint, and they get repeated as fact because they are tidy.</p>
<p>So treat terpenes as a reliable guide to <em>flavor and aroma</em>, which they definitely determine, and as a loose, interesting hint about effect. That is a smaller claim than you will hear in a shop, and it is the honest one. The same caution applies to the indica and sativa labels, which we took apart in <a href="/blog/indica-sativa-hybrid-minnesota/">indica, sativa and hybrid</a>.</p>

<h2>How to shop when nobody lists the numbers</h2>
<p>Three moves, in order of usefulness.</p>
<p><strong>Ask to smell it.</strong> Many Minnesota shops keep sniff jars behind the counter and will hand one over if you ask. If a jar smells like hay, wet cardboard or nothing at all, the terpenes are gone and the flower is old, whatever the THC number says. Potency survives storage far better than aroma does, which is exactly why the number on the label can look great on a mediocre jar.</p>
<p><strong>Describe a smell, not a strain name.</strong> "I want something citrusy and bright" gets a budtender working with you. Naming a strain you saw online gets you whatever they have with that name on it, and strain names in this industry are not controlled in any meaningful way.</p>
<p><strong>Buy a terpene-forward format.</strong> If flavor is what you are after, live resin and live rosin are made from fresh-frozen plants specifically to preserve aroma that normal drying loses. We track 300 such listings statewide right now. The format is explained in our <a href="/blog/concentrates-dabs-minnesota/">concentrates guide</a>, or <a href="/products/concentrate/">browse concentrates here</a>.</p>

<h2>Terpenes are fragile, so your storage matters</h2>
<p>Terpenes are volatile. Heat, light and air drive them off, and a jar left on a sunny windowsill or in a hot car loses its smell long before it loses its potency. That is most of what people mean when they say weed went stale. Cool, dark, airtight, and the method is in <a href="/blog/how-to-store-cannabis-minnesota/">how to store cannabis</a>. A Minnesota winter is actually kind to flower as long as you are not cycling it in and out of a freezing car.</p>

<h2>The one sentence version</h2>
<p>Terpenes are why cannabis smells like anything, they are probably part of why two jars at the same THC feel different, Minnesota menus almost never publish them, and until that changes the jar that smells best to you is the most reliable signal on the shelf. Use your nose, then use <a href="/cheapest-cannabis-twin-cities/">the price tracker</a> so you are not paying metro-premium money for it.</p>
`,
    related: [
      { href: '/blog/thc-percentage-myth-minnesota/', label: 'The THC percentage myth' },
      { href: '/blog/indica-sativa-hybrid-minnesota/', label: 'Indica, sativa and hybrid' },
      { href: '/products/flower/', label: 'Browse flower' },
    ],
  },

  {
    slug: 'minnesota-cannabis-numbers-november-2026',
    title: 'Minnesota cannabis by the numbers: the cheapest eighth in the state is an independent',
    dek: 'Last month’s $2 dip in the median eighth is already gone. But the lowest eighth price we can find now belongs to a single store in Minneapolis, undercutting all sixteen chain locations in Minnesota.',
    date: '2026-11-09',
    updated: '2026-11-09',
    category: 'Market watch',
    read: 5,
    body: `
<p>Once a month we write down what our own data says about Minnesota's legal market. No predictions, just what is on the shelves and what it costs, from our tracking as of early November 2026. Where we could not verify a number we left it out.</p>

<h2>The dip lasted exactly one month</h2>
<p>Last month we told you the median eighth had finally moved, from fifty dollars down to $48, and we said two dollars is not a crash. It was not even a trend. The median eighth in Minnesota today is $50, across 1,733 priced listings.</p>
<p>So four months of this reads: about $50 in August, $49.97 in September, $48 in October, $50 now. The middle of this market is not falling. It is sitting on fifty dollars and wobbling by pennies, and anyone telling you legal weed is getting cheaper in Minnesota is not looking at the middle of the shelf.</p>
<p>The edges moved a little. The ninetieth percentile eighth was $60 in September and $56 last month, and today it is just under $58, so the expensive end bounced back too. The tenth percentile is $40, which is exactly where it has sat every month we have measured it. Nothing in this market has been as stable as its floor. All the medians live on our <a href="/minnesota-cannabis-prices/">price page</a>.</p>

<h2>The cheapest eighth in Minnesota is a one store shop</h2>
<p>This is the change worth reading twice, because it reverses what we told you last month.</p>
<p>The lowest median eighth at any dispensary we can price belongs to Unanimous Cannabis in Minneapolis, at $38. No RISE and no Green Goods in the state matches it. The two independents in Edina, Edina Canna and Minnesota Canna, both run $42 and beat every one of the eight RISE locations. My Dealer in Bayport, a single storefront, also runs $42.</p>
<p>Last month the headline was that the chains were the cheap ones and it was not close. That is now too simple, and the reason is that the two chains do not behave alike. Green Goods really does run close to one price list: six of its eight Minnesota stores sit at exactly $40 and the other two at $41.89. RISE does not. Its eight stores run from $44 in Brooklyn Park up to $48 in St. Cloud, Mankato and Willmar, in three visible tiers.</p>
<p>So the corrected version is this. Green Goods is the cheap chain. RISE is a mid priced chain that looks cheap next to the expensive independents. And the single best eighth price in Minnesota is at a shop with one location and about fifty listings on its menu. One honest caveat: that $38 median rests on a handful of jars, so it is a thinner number than the chain medians, which stand on thirty or forty each. Check it live on the <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> before you drive.</p>

<h2>The expensive end is still entirely independent</h2>
<p>Seven shops run a median eighth of $60 or more: Voyager Cannabis Co in Mankato and Lake Superior Dispensary in Duluth at $65, Hempire in Rochester at $61.99, then Black Bear in Winona, Irie Cannabis in Minneapolis, Flame &amp; Flora in Prior Lake and Nativecare in West St. Paul, all at $60. Every one of the seven is an independent.</p>
<p>Put that beside the paragraph above and you get the real shape of this market. Independents hold both ends of it. The cheapest eighth in Minnesota and the dearest eighth in Minnesota are both single store shops, $27 apart, and nothing about either storefront tells you which one you walked into. Chains are the middle.</p>

<h2>Independents are drifting further apart, not closer together</h2>
<p>Of the 789 products sold at three or more shops, 359 carry an identical price everywhere they appear. Last month that was 357 of 621, so the pool of widely stocked products grew by a quarter while the identical half barely moved.</p>
<p>Split it by who is selling. RISE stocks 317 products at three or more of its own stores and 229 cost the same at every one. Green Goods stocks 259 and 228 match. Two statewide price lists, and that is most of what looks like convergence from the outside.</p>
<p>Take both chains out and it falls apart. Of the 293 products carried at three or more independent shops, fourteen are priced the same at all of them. Fourteen. And the spread on the rest is widening: the median gap on an independent product that varies at all is $6.39, up from $5 last month, and the widest single gap we can find is $42.50, up from $27.</p>
<p>The advice sharpens rather than changes. Comparing two branches of the same chain is a waste of your afternoon. Comparing two independents is the best paid ten minutes in this hobby, and it paid better this month than last. That is what the <a href="/price-spread-index/">price spread index</a> is for.</p>

<h2>We took eight shops off the map</h2>
<p>We now hold 144 dispensary records, down from 152, and 138 of them clear our bar for confirmed operating, down from 146. Nothing closed in a hurry. Eight records did not hold up under checking and came out, which is what a monthly audit is for. A directory that only ever grows is a directory nobody is checking.</p>
<p>Of the shops that remain, 88 publish a menu we can actually read and price. Behind those sit 7,478 products and 12,231 priced listings, up from roughly 11,000 a month ago, across 91 cities. The map got slightly smaller and the data behind it got noticeably deeper, which is the trade we want every time. <a href="/dispensaries/">The directory</a> has every shop and <a href="/open-now/">open now</a> says who is selling this minute.</p>

<h2>Carts kept growing, and the labeling finally got better</h2>
<p>Cartridges were 49 products statewide in August, 242 in September, 454 last month and 775 today. Still the fastest growing shelf on the site by a wide margin, now 1,363 priced listings deep.</p>
<p>Two months running we complained that this shelf was being sold without stating how much oil was in the thing. That has turned around. Of the 1,363 cartridge listings we can price today, 37 do not state a size. Last month we counted 81 on a smaller shelf. So the shelf roughly doubled and the unlabeled count fell by more than half. Credit where it is due: menu software caught up.</p>
<p>The size penalty is still real and still worth the arithmetic. The median half gram cart is $52 and the median full gram is $69.99. Per gram that is about $104 against $70, so the full gram is roughly two thirds the price for the same oil. Check the size, then the price, every time. The method is in <a href="/blog/vape-cartridges-minnesota/">the cartridge buying guide</a>, or <a href="/products/cartridge/">browse carts here</a>.</p>

<h2>What we would actually do with this</h2>
<p>Put the fifty dollar rule of thumb back in your pocket, because that is what an ordinary eighth costs again. Over $58 and you are in the top tenth of this market, so know what the extra buys. Stop assuming the chain is the cheap one: Green Goods usually is, RISE is middling, and the best and worst eighth prices in Minnesota are both independents. If you shop independents, actually compare two of them, because the gap between them is worth more this month than last. And buy the full gram cart.</p>
<p>The fundamentals are in <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a> and <a href="/blog/thc-percentage-myth-minnesota/">why the THC number is a bad filter</a>. We will run these again next month and tell you what moved.</p>
`,
    related: [
      { href: '/price-spread-index/', label: 'Price spread index' },
      { href: '/minnesota-cannabis-prices/', label: 'Minnesota price medians' },
      { href: '/cheapest-cannabis-twin-cities/', label: 'Cheapest cannabis tracker' },
    ],
  },

  {
    slug: 'luverne-dispensaries-minnesota',
    title: 'Luverne dispensaries and the three menus we can compare',
    dek: 'Coastless has the lower median eighth and the higher cartridge price. At High Fidelity the low end of the edible menu tells only part of the story.',
    date: '2026-11-23',
    updated: '2026-12-21',
    category: 'Buying smart',
    read: 2,
    claims: [
      ['High Fidelity edible minimum falls below its median', 'catLo:high-fidelity:edible', '<', 'cat:high-fidelity:edible'],
      ['The Flower Shop edibles run below High Fidelity', 'cat:the-flower-shop-mn-llc:edible', '<', 'cat:high-fidelity:edible'],
      ['Coastless edibles run below High Fidelity', 'cat:coastless:edible', '<', 'cat:high-fidelity:edible'],
      ['Coastless eighths run below High Fidelity', 'eighth:coastless', '<', 'eighth:high-fidelity'],
      ['The Flower Shop and High Fidelity tie on eighths', 'eighth:the-flower-shop-mn-llc', '==', 'eighth:high-fidelity'],
      ['The Flower Shop quarter beats eighth per gram', 'pergram:the-flower-shop-mn-llc:7', '<', 'pergram:the-flower-shop-mn-llc:3.5'],
      ['The Flower Shop half ounce beats quarter per gram', 'pergram:the-flower-shop-mn-llc:14', '<', 'pergram:the-flower-shop-mn-llc:7'],
      ['The Flower Shop ounce beats half ounce per gram', 'pergram:the-flower-shop-mn-llc:28', '<', 'pergram:the-flower-shop-mn-llc:14'],
      ['The Flower Shop ounce exceeds the lowest state shop median', 'size:the-flower-shop-mn-llc:28', '>', 'stateCheapestSize:28'],
      ['High Fidelity cartridges run below The Flower Shop', 'cat:high-fidelity:cartridge', '<', 'cat:the-flower-shop-mn-llc:cartridge'],
      ['The Flower Shop and Coastless cartridges match', 'cat:coastless:cartridge', '==', 'cat:the-flower-shop-mn-llc:cartridge'],
      ['The Flower Shop cartridges run above the state median', 'cat:the-flower-shop-mn-llc:cartridge', '>', 'stateCat:cartridge'],
      ['High Fidelity cartridges run below the state median', 'cat:high-fidelity:cartridge', '<', 'stateCat:cartridge'],
      ['High Fidelity cartridges run below Coastless', 'cat:high-fidelity:cartridge', '<', 'cat:coastless:cartridge'],
      ['The Flower Shop and High Fidelity tie on pre-rolls', 'cat:high-fidelity:pre-roll', '==', 'cat:the-flower-shop-mn-llc:pre-roll'],
      ['All three pre-roll medians tie', 'cat:coastless:pre-roll', '==', 'cat:high-fidelity:pre-roll'],
      ['Coastless cartridges run above the state median', 'cat:coastless:cartridge', '>', 'stateCat:cartridge'],
      ['The Flower Shop lists fewer concentrates than Coastless', 'catN:the-flower-shop-mn-llc:concentrate', '<', 'catN:coastless:concentrate'],
      ['The Flower Shop lists fewer concentrates than High Fidelity', 'catN:the-flower-shop-mn-llc:concentrate', '<', 'catN:high-fidelity:concentrate'],
    ],
    body: `
<p>Our <a href="/luverne-cannabis-dispensaries/">Luverne directory</a> includes four shops. We have {{listings:high-fidelity|170}} priced listings for High Fidelity on West Main Street, {{listings:coastless|279}} for Coastless on South Kniss Avenue and {{listings:the-flower-shop-mn-llc|264}} for The Flower Shop. We don’t have current prices for Green Grass, so the comparisons here cover those first three menus.</p>

<h2>The low end and the middle</h2>
<p>The first price you see when you sort <a href="/cheapest-edible-luverne/">Luverne edibles</a> from low to high can give a very different impression from the middle of a menu. At High Fidelity the lowest price we see is {{catLo:high-fidelity:edible|$5}}. The median across {{catN:high-fidelity:edible|44}} listings is {{cat:high-fidelity:edible|$24}}.</p>
<p>The Flower Shop has an edible median of {{cat:the-flower-shop-mn-llc:edible|$16}} and Coastless comes in at {{cat:coastless:edible|$20}}. Both are lower than the High Fidelity median. Check how many pieces come in each package before comparing individual listings.</p>

<h2>How flower prices change with weight</h2>
<p>Coastless has the lowest median eighth of the three at {{eighth:coastless|$45}}. High Fidelity and The Flower Shop tie at {{eighth:high-fidelity|$50}}. The statewide median rounds to {{stateEighth|$50}}.</p>
<p>The Flower Shop gives us four sizes to compare. An eighth works out to {{pergram:the-flower-shop-mn-llc:3.5|$14.29}} a gram. The quarter at {{size:the-flower-shop-mn-llc:7|$85}} comes to {{pergram:the-flower-shop-mn-llc:7|$12.14}} a gram, the half ounce at {{size:the-flower-shop-mn-llc:14|$165}} comes to {{pergram:the-flower-shop-mn-llc:14|$11.79}} and the ounce at {{size:the-flower-shop-mn-llc:28|$300}} comes to {{pergram:the-flower-shop-mn-llc:28|$10.71}}. The unit price drops each time, though the ounce still runs above the lowest shop median we can measure statewide, {{stateCheapestSize:28|$220}}. The <a href="/cheapest-flower-luverne/">flower listings</a> show the individual prices behind those figures.</p>

<h2>Where the order changes</h2>
<p>Cartridges run {{cat:high-fidelity:cartridge|$60}} at High Fidelity, with The Flower Shop and Coastless both sitting at {{cat:coastless:cartridge|$65}}. Coastless has the lowest median eighth of the three and sits at the top of the cartridge shelf, which is a good reminder that one shelf does not set the price of another. The statewide figure is {{stateCat:cartridge|$62.83}}, so High Fidelity is the only one of the three under it. Package weight matters more than a few cents either way, as the <a href="/blog/vape-cartridges-minnesota/">cartridge guide</a> explains.</p>
<p>Pre-rolls have gone flat across all three. High Fidelity, The Flower Shop and Coastless all sit at {{cat:high-fidelity:pre-roll|$16}}, which is about as close to a settled price as any shelf in Minnesota gets. On that one the drive makes no difference at all. Concentrates go in a different order again, {{cat:the-flower-shop-mn-llc:concentrate|$35}} at The Flower Shop across {{catN:the-flower-shop-mn-llc:concentrate|3}} listings, {{cat:coastless:concentrate|$55}} at Coastless across {{catN:coastless:concentrate|13}} and {{cat:high-fidelity:concentrate|$70}} at High Fidelity across {{catN:high-fidelity:concentrate|12}}. The Flower Shop has the fewest listings here, so a single change can move its median quickly.</p>
`,
    related: [
      { href: '/luverne-cannabis-dispensaries/', label: 'Luverne dispensaries' },
      { href: '/cheapest-edible-luverne/', label: 'Cheapest edibles in Luverne' },
      { href: '/cheapest-flower-luverne/', label: 'Cheapest flower in Luverne' },
    ],
  },

  {
    slug: 'st-cloud-dispensaries-minnesota',
    title: 'St. Cloud dispensaries and the menus along I-94',
    dek: 'St. Cloud and Monticello land within {{gapEighth:leafline-labs-st-cloud:altitude-dispensary|$1}} of each other on the median eighth. The comparison changes when you look at ounces, cartridges or the drinks cooler.',
    date: '2026-11-30',
    updated: '2026-12-21',
    category: 'Buying smart',
    read: 2,
    claims: [
      ['Becker is publishing prices again', 'listings:great-cannabis-llc', '>=', 50],
      ['Becker pre-rolls run below the state median', 'cat:great-cannabis-llc:pre-roll', '<', 'stateCat:pre-roll'],
      ['Becker edibles run below the state median', 'cat:great-cannabis-llc:edible', '<', 'stateCat:edible'],
      ['Becker cartridges run above the state median', 'cat:great-cannabis-llc:cartridge', '>', 'stateCat:cartridge'],
      ['Waabigwan Mashkiki has more reviews than RISE', 'reviews:waabigwan-mashkiki-saint-cloud', '>', 'reviews:leafline-labs-st-cloud'],
      ['St. Cloud and Monticello eighths stay within $5', 'gapEighth:leafline-labs-st-cloud:altitude-dispensary', '<=', 5],
      ['St. Cloud ounces run lower than Monticello', 'size:leafline-labs-st-cloud:28', '<', 'size:altitude-dispensary:28'],
      ['RISE quarter beats eighth per gram', 'pergram:leafline-labs-st-cloud:7', '<', 'pergram:leafline-labs-st-cloud:3.5'],
      ['RISE half ounce beats quarter per gram', 'pergram:leafline-labs-st-cloud:14', '<', 'pergram:leafline-labs-st-cloud:7'],
      ['RISE ounce beats half ounce per gram', 'pergram:leafline-labs-st-cloud:28', '<', 'pergram:leafline-labs-st-cloud:14'],
      ['Monticello cartridges run below the state median', 'cat:altitude-dispensary:cartridge', '<', 'stateCat:cartridge'],
      ['St. Cloud cartridges run above the state median', 'cat:leafline-labs-st-cloud:cartridge', '>', 'stateCat:cartridge'],
      ['St. Michael cartridges run above the state median', 'cat:the-cannabis-co:cartridge', '>', 'stateCat:cartridge'],
      ['Lowest RISE beverage listing exceeds the state median', 'catLo:leafline-labs-st-cloud:beverage', '>', 'stateCat:beverage'],
      ['St. Michael lists more edibles', 'catN:the-cannabis-co:edible', '>', 'catN:leafline-labs-st-cloud:edible'],
      ['St. Michael edible median is lower', 'cat:the-cannabis-co:edible', '<', 'cat:leafline-labs-st-cloud:edible'],
      ['St. Cloud tinctures run below the state median', 'cat:leafline-labs-st-cloud:tincture', '<', 'stateCat:tincture'],
      ['St. Cloud pre-rolls run below the state median', 'cat:leafline-labs-st-cloud:pre-roll', '<', 'stateCat:pre-roll'],
    ],
    body: `
<p>Two entries on the <a href="/st-cloud-cannabis-dispensaries/">St. Cloud dispensary page</a> point to 141 33rd Avenue South. RISE lists (320) 443-6250 and Waabigwan Mashkiki lists (320) 204-1555. Check the name along with the address if you’re making plans.</p>
<p>Waabigwan Mashkiki has more Google reviews, {{reviews:waabigwan-mashkiki-saint-cloud|994}} against {{reviews:leafline-labs-st-cloud|605}} for RISE. But the only St. Cloud menu we can price is RISE, with {{listings:leafline-labs-st-cloud|338}} listings. That leaves a big hole in any citywide price comparison.</p>

<h2>Where the tie ends</h2>
<p>The median eighth is {{eighth:leafline-labs-st-cloud|$50}} at RISE St. Cloud and {{eighth:altitude-dispensary|$49}} at Altitude in Monticello, a difference of {{gapEighth:leafline-labs-st-cloud:altitude-dispensary|$1}}. The statewide figure rounds to {{stateEighth|$50}}. Look at ounces and St. Cloud comes in lower, {{size:leafline-labs-st-cloud:28|$275}} against {{size:altitude-dispensary:28|$336}} at Altitude.</p>
<p>At RISE the median price per gram drops at every step. It goes from {{pergram:leafline-labs-st-cloud:3.5|$14.29}} on an eighth to {{pergram:leafline-labs-st-cloud:7|$11.43}} on a quarter, {{pergram:leafline-labs-st-cloud:14|$10.71}} on a half ounce and {{pergram:leafline-labs-st-cloud:28|$9.82}} on an ounce. The <a href="/cheapest-flower-st-cloud/">St. Cloud flower page</a> shows which products make up those groups.</p>

<h2>Three different cartridge menus</h2>
<p>Altitude in <a href="/monticello-cannabis-dispensaries/">Monticello</a> has a cartridge median of {{cat:altitude-dispensary:cartridge|$60}}, below the Minnesota median of {{stateCat:cartridge|$64}}. The other two run higher than the statewide figure. RISE is at {{cat:leafline-labs-st-cloud:cartridge|$65}} and The Cannabis Co. in St. Michael at {{cat:the-cannabis-co:cartridge|$72}}. Great Cannabis in <a href="/becker-cannabis-dispensaries/">Becker</a> is the fourth shop on this stretch, and its menu is readable again after a quiet spell: {{listings:great-cannabis-llc|152}} priced listings. It does not publish flower pack weights we can read, so there is no eighth to line up against the others, but the rest of the store prices cheap. Pre-rolls run {{cat:great-cannabis-llc:pre-roll|$14.99}} against the statewide {{stateCat:pre-roll|$16.99}}, and edibles {{cat:great-cannabis-llc:edible|$18.99}} against {{stateCat:edible|$23}}. Cartridges are the exception at {{cat:great-cannabis-llc:cartridge|$69.99}}. Check the oil weight on the <a href="/blog/vape-cartridges-minnesota/">cartridge label</a> before comparing prices.</p>

<h2>What a drink listing buys you</h2>
<p>The lowest beverage price we see at RISE is {{catLo:leafline-labs-st-cloud:beverage|$18}}, above the statewide beverage median of {{stateCat:beverage|$7}}. That’s a package price. It tells us very little about what a single can costs. St. Michael has {{catN:the-cannabis-co:beverage|45}} drink listings at a median of {{cat:the-cannabis-co:beverage|$6}}. Check the number of cans in each pack.</p>
<p>For edibles, <a href="/st-michael-cannabis-dispensaries/">St. Michael</a> has both more listings and a lower median, {{cat:the-cannabis-co:edible|$19.99}} across {{catN:the-cannabis-co:edible|50}} against {{cat:leafline-labs-st-cloud:edible|$35}} across {{catN:leafline-labs-st-cloud:edible|46}} at RISE. Back in St. Cloud, tinctures run {{cat:leafline-labs-st-cloud:tincture|$25}}, below the statewide {{stateCat:tincture|$40}}, and pre-rolls run {{cat:leafline-labs-st-cloud:pre-roll|$15}}, under the statewide {{stateCat:pre-roll|$16.99}}. One menu can sit high on one shelf and low on the next, which is why we compare a category at a time.</p>
`,
    related: [
      { href: '/st-cloud-cannabis-dispensaries/', label: 'St. Cloud dispensaries' },
      { href: '/cheapest-flower-st-cloud/', label: 'Cheapest flower in St. Cloud' },
      { href: '/blog/luverne-dispensaries-minnesota/', label: 'Luverne guide' },
    ],
  },
  {
    slug: 'burnsville-eagan-dispensaries-minnesota',
    title: 'Burnsville, Eagan and Prior Lake dispensaries by package size',
    dek: 'Burnsville and Eagan start at the same price for an eighth. A quarter tells a different story, especially once you add Prior Lake.',
    date: '2026-12-07',
    updated: '2026-12-21',
    category: 'Buying smart',
    read: 2,
    claims: [
      ['Burnsville and Eagan tie on eighths', 'eighth:green-goods-burnsville', '==', 'eighth:leafline-labs-eagan'],
      ['Burnsville quarter runs lower', 'size:green-goods-burnsville:7', '<', 'size:leafline-labs-eagan:7'],
      ['Burnsville half ounce runs lower', 'size:green-goods-burnsville:14', '<', 'size:leafline-labs-eagan:14'],
      ['Burnsville ounce runs lower', 'size:green-goods-burnsville:28', '<', 'size:leafline-labs-eagan:28'],
      ['Burnsville quarter beats eighth per gram', 'pergram:green-goods-burnsville:7', '<', 'pergram:green-goods-burnsville:3.5'],
      ['Burnsville half ounce beats quarter per gram', 'pergram:green-goods-burnsville:14', '<', 'pergram:green-goods-burnsville:7'],
      ['Burnsville ounce beats half ounce per gram', 'pergram:green-goods-burnsville:28', '<', 'pergram:green-goods-burnsville:14'],
      ['Eagan quarter beats eighth per gram', 'pergram:leafline-labs-eagan:7', '<', 'pergram:leafline-labs-eagan:3.5'],
      ['Eagan half ounce beats quarter per gram', 'pergram:leafline-labs-eagan:14', '<', 'pergram:leafline-labs-eagan:7'],
      ['Eagan ounce beats half ounce per gram', 'pergram:leafline-labs-eagan:28', '<', 'pergram:leafline-labs-eagan:14'],
      ['Flame and Flora quarter now beats its eighth per gram', 'pergram:flame-flora:7', '<', 'pergram:flame-flora:3.5'],
      ['Flame and Flora has the highest eighth in this guide', 'eighth:flame-flora', '>', 'eighth:leafline-labs-eagan'],
      ['Flame and Flora eighths run above Burnsville', 'eighth:flame-flora', '>', 'eighth:green-goods-burnsville'],
      ['Flame and Flora eighths run above Lakeville', 'eighth:flame-flora', '>', 'eighth:mn-thc-co-2'],
      ['Aurora still prices enough flower to read', 'catN:aurora-cannabis-prior-lake:flower', '>=', 5],
      ['Eagan and Burnsville cartridges match', 'cat:leafline-labs-eagan:cartridge', '==', 'cat:green-goods-burnsville:cartridge'],
      ['Prior Lake carts run below the state median', 'cat:flame-flora:cartridge', '<', 'stateCat:cartridge'],
      ['Burnsville carts run above the state median', 'cat:green-goods-burnsville:cartridge', '>', 'stateCat:cartridge'],
      ['Eagan tinctures run below Burnsville', 'cat:leafline-labs-eagan:tincture', '<', 'cat:green-goods-burnsville:tincture'],
      ['Prior Lake and Eagan edibles match', 'cat:flame-flora:edible', '==', 'cat:leafline-labs-eagan:edible'],
      ['Burnsville edibles run above Eagan', 'cat:green-goods-burnsville:edible', '>', 'cat:leafline-labs-eagan:edible'],
      ['Burnsville edibles run above the state median', 'cat:green-goods-burnsville:edible', '>', 'stateCat:edible'],
      ['Prior Lake edibles run below Burnsville', 'cat:flame-flora:edible', '<', 'cat:green-goods-burnsville:edible'],
      ['Lakeville pre-rolls run below the state median', 'cat:mn-thc-co-2:pre-roll', '<', 'stateCat:pre-roll'],
      ['Burnsville pre-rolls run below the state median', 'cat:green-goods-burnsville:pre-roll', '<', 'stateCat:pre-roll'],
      ['Savage pre-rolls run below the state median', 'cat:green-leaf-depot:pre-roll', '<', 'stateCat:pre-roll'],
      ['Prior Lake pre-rolls run above Burnsville', 'cat:flame-flora:pre-roll', '>', 'cat:green-goods-burnsville:pre-roll'],
      ['Prior Lake pre-rolls run above the state median', 'cat:flame-flora:pre-roll', '>', 'stateCat:pre-roll'],
    ],
    body: `
<p>Green Goods on Burnhaven Drive and RISE on Town Centre Drive have a lot of prices to sort through, {{listings:green-goods-burnsville|235}} in Burnsville and {{listings:leafline-labs-eagan|313}} in Eagan. Here’s a way to narrow that down. Pick one weight and read across the two menus before moving to the next size.</p>

<h2>Where two equal prices split</h2>
<p>An eighth runs {{eighth:green-goods-burnsville|$50}} at <a href="/cheapest-flower-burnsville/">Green Goods Burnsville</a> and {{eighth:leafline-labs-eagan|$50}} at <a href="/cheapest-flower-eagan/">RISE Eagan</a>. That’s a tie. The statewide median rounds to {{stateEighth|$50}}.</p>
<ul>
  <li>At seven grams, Burnsville runs {{size:green-goods-burnsville:7|$70}} and Eagan runs {{size:leafline-labs-eagan:7|$80}}.</li>
  <li>At fourteen grams, Burnsville runs {{size:green-goods-burnsville:14|$120}} and Eagan runs {{size:leafline-labs-eagan:14|$150}}.</li>
  <li>At twenty-eight grams, Burnsville runs {{size:green-goods-burnsville:28|$220}} and Eagan runs {{size:leafline-labs-eagan:28|$275}}.</li>
</ul>
<p>Burnsville comes in lower at each of those three sizes. At both shops, the median price per gram falls with each step up. By the ounce it’s {{pergram:green-goods-burnsville:28|$7.86}} in Burnsville and {{pergram:leafline-labs-eagan:28|$9.82}} in Eagan.</p>

<h2>The two Prior Lake menus</h2>
<p>At Flame &amp; Flora on Credit Union Drive the eighth runs {{eighth:flame-flora|$60}}, or {{pergram:flame-flora:3.5|$17.14}} a gram, which is the highest eighth in this guide. The quarter runs {{size:flame-flora:7|$100}}, or {{pergram:flame-flora:7|$14.29}} a gram. That gap used to be nothing. It is worth real money now, though the quarter median here rests on the fewest prices we will publish one from, so treat it as this week's reading rather than a settled policy.</p>
<p>Aurora Cannabis on Anna Trail is not publishing pack weights we can read at the moment, so there is no eighth to put beside that. Across the {{listings:aurora-cannabis-prior-lake|34}} listings it does price, the flower median is {{cat:aurora-cannabis-prior-lake:flower|$42}}. That is a mix of pack sizes rather than a like-for-like eighth, so read it as a rough level for the store and not a shelf price.</p>

<h2>Where the order changes</h2>
<p>Cartridges run {{cat:flame-flora:cartridge|$60}} at Flame &amp; Flora, with Eagan and Burnsville both landing on {{cat:leafline-labs-eagan:cartridge|$65}}. The statewide median is {{stateCat:cartridge|$62.83}}, so Flame &amp; Flora is the only one of the three under it and the two big menus have converged on the same number. Compare the same weight and device type before drawing conclusions from a few dollars’ difference.</p>
<p>Tinctures run lower in Eagan, {{cat:leafline-labs-eagan:tincture|$34}} against {{cat:green-goods-burnsville:tincture|$49}} in Burnsville. Edibles have bunched up: Flame &amp; Flora and Eagan both sit at {{cat:flame-flora:edible|$25}}, with Burnsville above them at {{cat:green-goods-burnsville:edible|$30}}. All three are over the statewide {{stateCat:edible|$23}}, so the south metro is not where you come for cheap gummies.</p>
<p>Pre-rolls fill in another part of the south metro map, and this is the shelf that has moved most since autumn. Three of these four now sit under the statewide {{stateCat:pre-roll|$16.99}}: Green Goods Burnsville at {{cat:green-goods-burnsville:pre-roll|$12}}, MN THC Co. in <a href="/lakeville-cannabis-dispensaries/">Lakeville</a> at {{cat:mn-thc-co-2:pre-roll|$14}} and Green Leaf Depot in <a href="/savage-cannabis-dispensaries/">Savage</a> at {{cat:green-leaf-depot:pre-roll|$15}}. Flame &amp; Flora is the outlier at {{cat:flame-flora:pre-roll|$32}}, well over double the Burnsville median. A single and a multipack each count once here, so check the package count too.</p>
`,
    related: [
      { href: '/burnsville-cannabis-dispensaries/', label: 'Burnsville dispensaries' },
      { href: '/eagan-cannabis-dispensaries/', label: 'Eagan dispensaries' },
      { href: '/prior-lake-cannabis-dispensaries/', label: 'Prior Lake dispensaries' },
      { href: '/blog/how-to-save-money-minnesota-dispensaries/', label: 'How to actually save money' },
    ],
  },
  {
    slug: 'woodbury-oakdale-dispensaries-minnesota',
    title: 'Woodbury, Oakdale and Bayport dispensaries by the gram',
    dek: 'Two of these three east metro menus come out even on the price per gram for a quarter. Bayport is the one that breaks away, and the order shuffles again on cartridges, edibles and tinctures.',
    date: '2026-12-14',
    updated: '2026-12-21',
    category: 'Buying smart',
    read: 2,
    claims: [
      ['Oakdale and Woodbury quarters tie per gram', 'pergram:terrace-high-dispensary:7', '==', 'pergram:green-goods-woodbury:7'],
      ['Bayport quarters cost more per gram than Woodbury', 'pergram:my-dealer-bayport:7', '>', 'pergram:green-goods-woodbury:7'],
      ['Woodbury and Bayport eighths tie', 'eighth:green-goods-woodbury', '==', 'eighth:my-dealer-bayport'],
      ['Oakdale quarter beats eighth per gram', 'pergram:terrace-high-dispensary:7', '<', 'pergram:terrace-high-dispensary:3.5'],
      ['Bayport quarter beats eighth per gram', 'pergram:my-dealer-bayport:7', '<', 'pergram:my-dealer-bayport:3.5'],
      ['Woodbury quarter beats eighth per gram', 'pergram:green-goods-woodbury:7', '<', 'pergram:green-goods-woodbury:3.5'],
      ['Woodbury half ounce beats quarter per gram', 'pergram:green-goods-woodbury:14', '<', 'pergram:green-goods-woodbury:7'],
      ['Woodbury ounce no longer beats the half ounce per gram', 'pergram:green-goods-woodbury:28', '>', 'pergram:green-goods-woodbury:14'],
      ['Bayport cartridges now run below Oakdale', 'cat:my-dealer-bayport:cartridge', '<', 'cat:terrace-high-dispensary:cartridge'],
      ['Bayport carts run below the state median', 'cat:my-dealer-bayport:cartridge', '<', 'stateCat:cartridge'],
      ['Oakdale carts run below the state median', 'cat:terrace-high-dispensary:cartridge', '<', 'stateCat:cartridge'],
      ['Woodbury carts run above the state median', 'cat:green-goods-woodbury:cartridge', '>', 'stateCat:cartridge'],
      ['Oakdale edibles run below Bayport', 'cat:terrace-high-dispensary:edible', '<', 'cat:my-dealer-bayport:edible'],
      ['Bayport edibles run below Woodbury', 'cat:my-dealer-bayport:edible', '<', 'cat:green-goods-woodbury:edible'],
      ['Oakdale tinctures run below Bayport', 'cat:terrace-high-dispensary:tincture', '<', 'cat:my-dealer-bayport:tincture'],
      ['Bayport tinctures run below Woodbury', 'cat:my-dealer-bayport:tincture', '<', 'cat:green-goods-woodbury:tincture'],
      ['Woodbury pre-rolls run below Oakdale', 'cat:green-goods-woodbury:pre-roll', '<', 'cat:terrace-high-dispensary:pre-roll'],
      ['Woodbury pre-rolls run below Bayport', 'cat:green-goods-woodbury:pre-roll', '<', 'cat:my-dealer-bayport:pre-roll'],
      ['Green Canopy has more drink listings than Oakdale', 'catN:green-canopy-inc:beverage', '>', 'catN:terrace-high-dispensary:beverage'],
      ['Bayport has more drink listings than Oakdale', 'catN:my-dealer-bayport:beverage', '>', 'catN:terrace-high-dispensary:beverage'],
      ['Bayport has a readable topical shelf', 'catN:my-dealer-bayport:topical', '>=', 3],
      ['White Bear Lake is publishing prices again', 'listings:the-lakes-dispensary', '>=', 20],
      ['White Bear Lake cartridges run above the state median', 'cat:the-lakes-dispensary:cartridge', '>', 'stateCat:cartridge'],
      ['White Bear Lake has the highest cartridge median in this group', 'cat:the-lakes-dispensary:cartridge', '>', 'cat:green-goods-woodbury:cartridge'],
    ],
    body: `
<p>From Bielenberg Drive in Woodbury to Third Street in Bayport, you can see three different flower menus and end up doing almost exactly the same math. The trick is to compare the same weight and carry the division out to the cent.</p>

<h2>Three quarters side by side</h2>
<ul>
  <li>Green Goods in <a href="/woodbury-cannabis-dispensaries/">Woodbury</a> runs {{eighth:green-goods-woodbury|$50}} for an eighth and {{size:green-goods-woodbury:7|$70}} for a quarter, or {{pergram:green-goods-woodbury:7|$10.00}} per gram at the larger size.</li>
  <li>Terrace High in <a href="/oakdale-cannabis-dispensaries/">Oakdale</a> runs {{eighth:terrace-high-dispensary|$49.99}} and {{size:terrace-high-dispensary:7|$69.99}}. The quarter works out to {{pergram:terrace-high-dispensary:7|$10.00}} per gram.</li>
  <li>My Dealer in <a href="/bayport-cannabis-dispensaries/">Bayport</a> runs {{eighth:my-dealer-bayport|$50}} and {{size:my-dealer-bayport:7|$80}}. That’s {{pergram:my-dealer-bayport:7|$11.43}} per gram for the quarter.</li>
</ul>
<p>Woodbury and Oakdale land on the same price per gram at the quarter, close enough that the cents do not matter. Bayport used to make it three. It does not anymore: the eighth there still matches Woodbury at {{eighth:my-dealer-bayport|$50}}, but the quarter has moved up to {{size:my-dealer-bayport:7|$80}} and now costs more per gram than the same jar in Woodbury. All three shops do still reward the step up from an eighth to a quarter. At Green Goods the unit price keeps falling to {{pergram:green-goods-woodbury:14|$8.57}} a gram for a half ounce, and then it stops. The ounce works out to {{pergram:green-goods-woodbury:28|$9.82}} a gram, which is more than the half ounce, so as the menu stands two half ounces beat one ounce. That ounce median rests on the fewest prices of any step here, so it may settle back, but today the biggest jar is not the best buy.</p>

<h2>Cartridge prices spread out</h2>
<p>Bayport comes in below Oakdale on cartridges, {{cat:my-dealer-bayport:cartridge|$40}} against {{cat:terrace-high-dispensary:cartridge|$54.99}}. That order has now swapped twice since we first ran these numbers, which is worth knowing if you picked a shop on an older one. Both still fall below the statewide {{stateCat:cartridge|$62.83}}, and Woodbury at {{cat:green-goods-woodbury:cartridge|$70}} comes in above it. The Lakes in <a href="/white-bear-lake-cannabis-dispensaries/">White Bear Lake</a> belongs in this group too, and it is reading again after a quiet spell, with {{listings:the-lakes-dispensary|50}} priced listings. It publishes no flower pack weights we can read, so it stays out of the per-gram table above, but its cartridges run {{cat:the-lakes-dispensary:cartridge|$70.11}}, over the statewide line and the highest of this group. The <a href="/cheapest-cartridge-oakdale/">Oakdale listings</a> are a good place to see why the amount of oil matters when comparing two packages.</p>

<h2>Where Oakdale comes in lower</h2>
<p>For edibles, Terrace High runs {{cat:terrace-high-dispensary:edible|$15.99}} against {{cat:my-dealer-bayport:edible|$20}} at My Dealer and {{cat:green-goods-woodbury:edible|$31}} at Green Goods. Tinctures follow the same order at {{cat:terrace-high-dispensary:tincture|$29.99}}, {{cat:my-dealer-bayport:tincture|$45}} and {{cat:green-goods-woodbury:tincture|$59}}. Woodbury has the lower pre-roll median of these three, {{cat:green-goods-woodbury:pre-roll|$15}} against {{cat:terrace-high-dispensary:pre-roll|$27.99}} in Oakdale and {{cat:my-dealer-bayport:pre-roll|$23}} in Bayport.</p>

<h2>What we can see along the St. Croix</h2>
<p>Green Canopy in Lakeland Shores has {{listings:green-canopy-inc|278}} priced listings, including {{catN:green-canopy-inc:beverage|60}} drinks. Bayport has grown a cooler to match it, at {{catN:my-dealer-bayport:beverage|61}} listings, and both run well ahead of Oakdale at {{catN:terrace-high-dispensary:beverage|34}}. If drinks are the reason you are driving, those are the two coolers to compare. A multipack counts once in these counts, just like a single can.</p>
<p>Bayport has a topical median of {{cat:my-dealer-bayport:topical|$25}} across {{catN:my-dealer-bayport:topical|12}} listings. Green Goods Woodbury is not pricing topicals at all at the moment, so there is nothing to set against it. We also lack current menu prices for Legacy in Woodbury and Silver Therapeutics in <a href="/stillwater-cannabis-dispensaries/">Stillwater</a>. Those gaps limit how much we can say about the whole east metro.</p>
`,
    related: [
      { href: '/bayport-cannabis-dispensaries/', label: 'Bayport dispensaries' },
      { href: '/woodbury-cannabis-dispensaries/', label: 'Woodbury dispensaries' },
      { href: '/oakdale-cannabis-dispensaries/', label: 'Oakdale dispensaries' },
      { href: '/cheapest-cartridge-bayport/', label: 'Cheapest carts in Bayport' },
    ],
  },
  {
    slug: 'moorhead-dispensaries-minnesota',
    title: 'Moorhead and Breckenridge dispensaries, from flower to the drinks cooler',
    dek: 'Green Goods lists more products overall. Green Apple has more drink listings. Here’s where the two menus make a fair comparison possible.',
    date: '2026-12-21',
    updated: '2026-12-21',
    category: 'Buying smart',
    read: 2,
    claims: [
      ['Moorhead has more priced listings', 'listings:minnesota-medical-solutions-moorhead', '>', 'listings:green-apple-cannabis'],
      ['Breckenridge has more drink listings', 'catN:green-apple-cannabis:beverage', '>', 'catN:minnesota-medical-solutions-moorhead:beverage'],
      ['Moorhead quarter beats eighth per gram', 'pergram:minnesota-medical-solutions-moorhead:7', '<', 'pergram:minnesota-medical-solutions-moorhead:3.5'],
      ['Moorhead half ounce beats quarter per gram', 'pergram:minnesota-medical-solutions-moorhead:14', '<', 'pergram:minnesota-medical-solutions-moorhead:7'],
      ['Moorhead ounce beats half ounce per gram', 'pergram:minnesota-medical-solutions-moorhead:28', '<', 'pergram:minnesota-medical-solutions-moorhead:14'],
      ['Moorhead cartridges run under the state median', 'cat:minnesota-medical-solutions-moorhead:cartridge', '<', 'stateCat:cartridge'],
      ['Breckenridge cartridges run above Moorhead', 'cat:green-apple-cannabis:cartridge', '>', 'cat:minnesota-medical-solutions-moorhead:cartridge'],
      ['Breckenridge cartridges run over the state median', 'cat:green-apple-cannabis:cartridge', '>', 'stateCat:cartridge'],
      ['Moorhead pre-rolls run below the state median', 'cat:minnesota-medical-solutions-moorhead:pre-roll', '<', 'stateCat:pre-roll'],
      ['Breckenridge pre-rolls run below the state median', 'cat:green-apple-cannabis:pre-roll', '<', 'stateCat:pre-roll'],
      ['Moorhead pre-rolls run below Breckenridge', 'cat:minnesota-medical-solutions-moorhead:pre-roll', '<', 'cat:green-apple-cannabis:pre-roll'],
      ['Moorhead topical sample is small', 'catN:minnesota-medical-solutions-moorhead:topical', '<=', 10],
      ['Breckenridge topical sample is small', 'catN:green-apple-cannabis:topical', '<=', 10],
    ],
    body: `
<p>Green Goods at 800 30th Avenue South in <a href="/moorhead-cannabis-dispensaries/">Moorhead</a> has {{listings:minnesota-medical-solutions-moorhead|227}} priced listings. Green Apple Cannabis at 73 Minnesota Avenue in <a href="/breckenridge-cannabis-dispensaries/">Breckenridge</a> has {{listings:green-apple-cannabis|124}}. That’s a bigger menu in Moorhead, but look at the drinks and the order reverses.</p>

<h2>What’s in the cooler</h2>
<p>Green Apple has {{catN:green-apple-cannabis:beverage|30}} beverage listings at a median of {{cat:green-apple-cannabis:beverage|$7.95}}. Green Goods has {{catN:minnesota-medical-solutions-moorhead:beverage|3}} at {{cat:minnesota-medical-solutions-moorhead:beverage|$25}}. The statewide median is {{stateCat:beverage|$7}}.</p>
<p>A single can, a bottle and a multipack all count as one listing apiece. If you’re comparing two packs, divide each price by the number of cans, then check the can size. The <a href="/cheapest-beverage-breckenridge/">Breckenridge drink listings</a> show how much the package prices vary.</p>

<h2>Flower by weight in Moorhead</h2>
<p>The median eighth at Green Goods is {{eighth:minnesota-medical-solutions-moorhead|$50}} across {{eighthN:minnesota-medical-solutions-moorhead|24}} listings. For context, the statewide median rounds to {{stateEighth|$50}}. We don’t have enough comparable eighths at Green Apple to put a local figure beside it. A price across every size of flower would mix several different weights together.</p>
<p>On the <a href="/cheapest-flower-moorhead/">Moorhead menu</a>, the price per gram drops at each step. An eighth works out to {{pergram:minnesota-medical-solutions-moorhead:3.5|$14.29}} a gram. The quarter runs {{size:minnesota-medical-solutions-moorhead:7|$70}}, or {{pergram:minnesota-medical-solutions-moorhead:7|$10.00}} a gram. The half ounce is {{size:minnesota-medical-solutions-moorhead:14|$120}}, or {{pergram:minnesota-medical-solutions-moorhead:14|$8.57}} a gram. The ounce is {{size:minnesota-medical-solutions-moorhead:28|$220}}, or {{pergram:minnesota-medical-solutions-moorhead:28|$7.86}} a gram.</p>

<h2>What else lines up</h2>
<p>Cartridges have pulled apart, and this is now the clearest reason to pick one town over the other. Moorhead runs {{cat:minnesota-medical-solutions-moorhead:cartridge|$50}} against {{cat:green-apple-cannabis:cartridge|$69.99}} in Breckenridge, which puts Moorhead well under the statewide {{stateCat:cartridge|$62.83}} and Breckenridge clearly over it. If carts are what you came for, cross the river. Pre-rolls lean the same way by a smaller margin, {{cat:minnesota-medical-solutions-moorhead:pre-roll|$12}} in Moorhead against {{cat:green-apple-cannabis:pre-roll|$15}} in Breckenridge, with both still under the statewide {{stateCat:pre-roll|$16.99}}. On that shelf either town is a good outcome.</p>
<p>Topicals are especially sensitive to a change in stock. We have {{catN:minnesota-medical-solutions-moorhead:topical|3}} prices in Moorhead and {{catN:green-apple-cannabis:topical|10}} in Breckenridge, with medians of {{cat:minnesota-medical-solutions-moorhead:topical|$40}} and {{cat:green-apple-cannabis:topical|$39.95}}. Check the container size and the actual item before relying on that gap.</p>
<p>For questions about the North Dakota line, see the <a href="/blog/traveling-with-cannabis-minnesota/">travel guide</a> and <a href="/minnesota-cannabis-laws/">Minnesota rules</a>. This price comparison covers Minnesota menus only.</p>
`,
    related: [
      { href: '/moorhead-cannabis-dispensaries/', label: 'Moorhead dispensaries' },
      { href: '/breckenridge-cannabis-dispensaries/', label: 'Breckenridge dispensaries' },
      { href: '/cheapest-flower-moorhead/', label: 'Cheapest flower in Moorhead' },
      { href: '/blog/how-to-save-money-minnesota-dispensaries/', label: 'How to actually save money' },
    ],
  },
  {
    slug: 'brainerd-baxter-dispensaries-minnesota',
    title: 'Brainerd and Baxter dispensaries and the flower prices on the way north',
    dek: 'Hinckley has a lower median eighth than Baxter. At a quarter ounce the order switches. Here’s the arithmetic behind that change.',
    date: '2026-12-28',
    updated: '2026-12-28',
    category: 'Buying smart',
    read: 2,
    claims: [
      ['Hinckley has a lower median eighth than Baxter', 'eighth:lake-leaf-cultivation-1', '<', 'eighth:rise-baxter'],
      ['Baxter is above the lowest shop median', 'eighth:rise-baxter', '>', 'stateCheapestSize:3.5'],
      ['Hinckley quarter costs less per gram than its eighth', 'pergram:lake-leaf-cultivation-1:7', '<', 'pergram:lake-leaf-cultivation-1:3.5'],
      ['Baxter quarter costs less per gram than Hinckley', 'pergram:rise-baxter:7', '<', 'pergram:lake-leaf-cultivation-1:7'],
      ['Baxter quarter beats eighth per gram', 'pergram:rise-baxter:7', '<', 'pergram:rise-baxter:3.5'],
      ['Baxter half ounce beats quarter per gram', 'pergram:rise-baxter:14', '<', 'pergram:rise-baxter:7'],
      ['Baxter ounce beats half ounce per gram', 'pergram:rise-baxter:28', '<', 'pergram:rise-baxter:14'],
      ['Onamia pre-rolls run below the state median', 'cat:lake-leaf-dispensary:pre-roll', '<', 'stateCat:pre-roll'],
      ['Hinckley pre-rolls run below the state median', 'cat:lake-leaf-cultivation-1:pre-roll', '<', 'stateCat:pre-roll'],
      ['Baxter pre-rolls run above the state median', 'cat:rise-baxter:pre-roll', '>', 'stateCat:pre-roll'],
      ['Baxter tinctures run below the state median', 'cat:rise-baxter:tincture', '<', 'stateCat:tincture'],
      ['Baxter edibles run above the state median', 'cat:rise-baxter:edible', '>', 'stateCat:edible'],
    ],
    body: `
<p>If you’re looking at dispensaries around the Brainerd lakes, the most useful comparison may be with a place you passed on the way up. We have {{listings:rise-baxter|357}} priced listings for RISE at 14091 Baxter Drive. Our coverage gets thinner after that.</p>
<p>Pine Mountain Ventures on Edgewood Drive in Baxter and MN Roots on County Road 3 in <a href="/crosslake-cannabis-dispensaries/">Crosslake</a> are in our directory. We don’t have current prices for either one. That leaves us with a detailed picture of RISE and little basis for ranking the whole lakes area.</p>

<h2>The eighth and the quarter tell different stories</h2>
<p>Lake Leaf on Lucky Trail in <a href="/hinckley-cannabis-dispensaries/">Hinckley</a> has a median eighth of {{eighth:lake-leaf-cultivation-1|$45}}, or {{gapEighth:lake-leaf-cultivation-1:rise-baxter|$2}} less than the {{eighth:rise-baxter|$50}} median at RISE Baxter. The Minnesota median rounds to {{stateEighth|$50}}, and the lowest shop median we can measure statewide is {{stateCheapestSize:3.5|$38}}.</p>
<p>At seven grams, Lake Leaf runs {{size:lake-leaf-cultivation-1:7|$85}}, or {{pergram:lake-leaf-cultivation-1:7|$12.14}} a gram, a little under the {{pergram:lake-leaf-cultivation-1:3.5|$12.86}} a gram its eighth works out to. RISE runs {{size:rise-baxter:7|$80}} for a quarter, or {{pergram:rise-baxter:7|$11.43}} a gram, down from {{pergram:rise-baxter:3.5|$14.29}} at the eighth. Both menus reward the bigger jar. RISE just drops further, and that is where Baxter slips under Hinckley.</p>
<p>The <a href="/cheapest-flower-baxter/">Baxter flower listings</a> keep going. A half ounce runs {{size:rise-baxter:14|$150}}, or {{pergram:rise-baxter:14|$10.71}} a gram, and an ounce runs {{size:rise-baxter:28|$275}}, or {{pergram:rise-baxter:28|$9.82}} a gram. Each size has a lower unit price than the one before it. The strain and brand can change along the way.</p>

<h2>Two Lake Leaf menus along the drive</h2>
<p>Lake Leaf in <a href="/onamia-cannabis-dispensaries/">Onamia</a> has its own menu. We count {{listings:lake-leaf-dispensary|27}} priced listings there and {{listings:lake-leaf-cultivation-1|36}} in Hinckley. Pre-roll medians run {{cat:lake-leaf-dispensary:pre-roll|$16}} in Onamia and {{cat:lake-leaf-cultivation-1:pre-roll|$16}} in Hinckley. Both sit below the statewide {{stateCat:pre-roll|$17.94}}, while Baxter at {{cat:rise-baxter:pre-roll|$22}} sits above it. Compare the number of rolls and total weight in each pack.</p>

<h2>A closer look at Baxter</h2>
<p>Tinctures at RISE come in below the state median, {{cat:rise-baxter:tincture|$30}} against {{stateCat:tincture|$42}}. Edibles are above it at {{cat:rise-baxter:edible|$25}} against {{stateCat:edible|$20.38}}. Cartridges run {{cat:rise-baxter:cartridge|$65}} across {{catN:rise-baxter:cartridge|95}} listings against {{stateCat:cartridge|$64.99}} statewide. That last comparison covers a mix of weights, so the <a href="/cheapest-cartridge-baxter/">individual cartridge prices</a> tell you more about a particular size.</p>
`,
    related: [
      { href: '/baxter-cannabis-dispensaries/', label: 'Baxter dispensaries' },
      { href: '/crosslake-cannabis-dispensaries/', label: 'Crosslake dispensaries' },
      { href: '/cheapest-flower-baxter/', label: 'Cheapest flower in Baxter' },
      { href: '/blog/cannabis-winter-minnesota/', label: 'Cannabis and a Minnesota winter' },
    ],
  },
  {
    slug: 'minnesota-cannabis-numbers-december-2026',
    title: 'Minnesota cannabis by the numbers for December 2026',
    dek: 'What does a statewide eighth price tell you about your town? A look at four RISE locations, two Green Goods menus and the limits of a statewide median.',
    date: '2026-12-14',
    updated: '2026-12-21',
    category: 'Market watch',
    read: 2,
    claims: [
      ['Lowest shop median falls below the statewide median', 'stateCheapestSize:3.5', '<', 'stateEighth'],
      ['Eagan and St. Cloud tie on eighths', 'eighth:leafline-labs-eagan', '==', 'eighth:leafline-labs-st-cloud'],
      ['Mankato and Eagan tie on eighths', 'eighth:rise-mankato', '==', 'eighth:leafline-labs-eagan'],
      ['Eagan and Baxter tie on eighths', 'eighth:leafline-labs-eagan', '==', 'eighth:rise-baxter'],
      ['Burnsville and Blaine tie on eighths', 'eighth:green-goods-burnsville', '==', 'eighth:green-goods-blaine'],
      ['Burnsville and Blaine ounces tie', 'size:green-goods-burnsville:28', '==', 'size:green-goods-blaine:28'],
      ['That tied ounce is the lowest shop ounce median in the state', 'size:green-goods-blaine:28', '==', 'stateCheapestSize:28'],
      ['Blaine ounce costs less per gram than the half ounce', 'pergram:green-goods-blaine:28', '<', 'pergram:green-goods-blaine:14'],
      ['Green Goods Duluth and Blaine eighths now match', 'eighth:green-goods-duluth', '==', 'eighth:green-goods-blaine'],
      ['The cheapest shop eighth undercuts Green Goods', 'stateCheapestSize:3.5', '<', 'eighth:green-goods-duluth'],
      ['The cheapest shop eighth undercuts RISE', 'stateCheapestSize:3.5', '<', 'eighth:rise-mankato'],
    ],
    body: `
<p>Our Minnesota directory has {{shopCount|146}} dispensary records. Only a portion of those have menus we can price, and the shops with the most listings have the most influence on a statewide figure. That matters when you’re trying to place your own town on the map.</p>
<p>This December guide uses figures that refresh with our catalog. The numbers below can change after publication. They describe the menus we can see, so they won’t tell you what sold last month or what shoppers paid at the register.</p>

<h2>Two ways to read the price of an eighth</h2>
<p>Put all the priced 3.5 gram flower listings together and the middle price rounds to {{stateEighth|$50}}. Now group the same weight by shop, leave out shops with fewer than three prices and take the middle price at each remaining shop. The lowest of those shop medians is {{stateCheapestSize:3.5|$38}}.</p>
<p>Those two numbers answer different questions. One describes a typical listing in our statewide data. The other tells you how low the middle of a single menu goes. A shop can have individual eighths for less than either number.</p>

<h2>What geography misses</h2>
<p>Look at four RISE menus. We get {{eighth:leafline-labs-eagan|$50}} in Eagan, {{eighth:leafline-labs-st-cloud|$50}} in <a href="/blog/st-cloud-dispensaries-minnesota/">St. Cloud</a>, {{eighth:rise-baxter|$50}} in Baxter and {{eighth:rise-mankato|$50}} in <a href="/blog/mankato-dispensaries-minnesota/">Mankato</a>. Four towns with very little in common, and one median eighth across all of them. When we first published this guide Mankato was the holdout, sitting a few dollars under the rest. It has since come up to the line. That is the thing to watch: within a chain, the address is starting to tell you less about the price, not more.</p>
<p>Now stay in the metro and look at Green Goods. The Burnsville and Blaine eighths tie at {{eighth:green-goods-burnsville|$50}}, and so do the ounces, at {{size:green-goods-burnsville:28|$220}} apiece. That is not a coincidence either. Every Green Goods menu we can price now carries the same ounce median, and it happens to be the lowest ounce median we measure at any shop in the state. In <a href="/blog/blaine-dispensaries-minnesota/">Blaine</a> that ounce works out to {{pergram:green-goods-blaine:28|$7.86}} a gram against {{pergram:green-goods-blaine:14|$8.57}} for the half ounce, so the biggest jar is finally the best unit price there. A month ago it was the worst.</p>
<p>It would be easy to read those two together as head office taking over the menu, and when this first went out there was one clear exception: Green Goods held the same ounce everywhere while its Duluth eighth sat well under the Blaine number. That exception has since closed. Duluth now reads {{eighth:green-goods-duluth|$50}} against {{eighth:green-goods-blaine|$50}} in Blaine, so the eighth has been brought into line with the bulk price too. That is the thing to track from here: not whether chains are converging, but how long each shelf takes to follow the others.</p>
<p>And for a shop still cutting against all of it, the lowest shop eighth median on the board is {{stateCheapestSize:3.5|$38}}, well under the statewide {{stateEighth|$50}} and under anything either chain is charging.</p>

<h2>Where the comparison gets harder</h2>
<p>The statewide cartridge median is {{stateCat:cartridge|$64.99}}. Unlike that eighth figure, it includes several package sizes. A half gram and a full gram can sit next to each other in the same list. The same issue comes up with a {{stateCat:beverage|$7}} beverage median that counts singles and multipacks together.</p>
<p>For a closer look, the <a href="/minnesota-cannabis-prices/">Minnesota price page</a> gives the statewide context. The <a href="/price-spread-index/">price spread index</a> narrows the question to products we can match across shops. That’s the comparison to use when you already have a particular item in mind.</p>
`,
    related: [
      { href: '/minnesota-cannabis-prices/', label: 'Minnesota price medians' },
      { href: '/price-spread-index/', label: 'Price spread index' },
      { href: '/cheapest-cannabis-twin-cities/', label: 'Cheapest cannabis tracker' },
      { href: '/weed-deals-twin-cities/', label: 'Twin Cities weed deals' },
    ],
  },
  {
    slug: 'north-metro-dispensaries-minnesota',
    title: 'Roseville, Fridley and Mounds View dispensaries, shelf by shelf',
    dek: 'Six storefronts in one short loop of the north metro, and all six have a priced menu this week. The cheapest eighth, the cheapest cartridge and the cheapest edible are not at the same address, and the edible shelf splits this loop three to one.',
    date: '2027-01-04',
    updated: '2027-01-04',
    category: 'Buying smart',
    read: 4,
    claims: [
      ['Mounds View eighths run below the state median', 'eighth:marawanna', '<', 'stateEighth'],
      ['New Brighton eighths run below the state median', 'eighth:lucky-strains-cannabis-dispensary', '<', 'stateEighth'],
      ['Roseville eighths sit no higher than the state median', 'eighth:frostbite-dispensary', '<=', 'stateEighth'],
      ['Little Canada eighths run above the state median', 'eighth:feelin-mn', '>', 'stateEighth'],
      ['HighRx eighths run above the state median', 'eighth:highrx', '>', 'stateEighth'],
      ['Roseville has the deepest eighth bench on the loop', 'eighthN:frostbite-dispensary', '>', 'eighthN:feelin-mn'],
      ['Mounds View has few eighths', 'eighthN:marawanna', '<=', 14],
      ['New Brighton has few eighths', 'eighthN:lucky-strains-cannabis-dispensary', '<=', 10],
      ['Roseville cartridges run below the state median', 'cat:frostbite-dispensary:cartridge', '<', 'stateCat:cartridge'],
      ['HighRx cartridges run below the state median', 'cat:highrx:cartridge', '<', 'stateCat:cartridge'],
      ['Little Canada cartridges run below the state median', 'cat:feelin-mn:cartridge', '<', 'stateCat:cartridge'],
      ['Fridley Dispensary cartridges run above the state median', 'cat:jens-consulting-llc-dba-fridley-dispensary:cartridge', '>', 'stateCat:cartridge'],
      ['Mounds View cartridges run above the state median', 'cat:marawanna:cartridge', '>', 'stateCat:cartridge'],
      ['Mounds View has the highest cartridge median we can price here', 'cat:marawanna:cartridge', '>', 'cat:jens-consulting-llc-dba-fridley-dispensary:cartridge'],
      ['New Brighton cartridges are too thin to price', 'catN:lucky-strains-cannabis-dispensary:cartridge', '<=', 2],
      ['Roseville has a deep cartridge bench', 'catN:frostbite-dispensary:cartridge', '>=', 40],
      ['New Brighton edibles run below the state median', 'cat:lucky-strains-cannabis-dispensary:edible', '<', 'stateCat:edible'],
      ['Little Canada edibles run below the state median', 'cat:feelin-mn:edible', '<', 'stateCat:edible'],
      ['Roseville edibles run above the state median', 'cat:frostbite-dispensary:edible', '>', 'stateCat:edible'],
      ['New Brighton edibles run below Roseville', 'cat:lucky-strains-cannabis-dispensary:edible', '<', 'cat:frostbite-dispensary:edible'],
      ['New Brighton drinks run below the state median', 'cat:lucky-strains-cannabis-dispensary:beverage', '<', 'stateCat:beverage'],
      ['Mounds View has the deepest cooler on the loop', 'catN:marawanna:beverage', '>', 'catN:feelin-mn:beverage'],
      ['HighRx has a readable menu', 'listings:highrx', '>=', 50],
      ['Fridley Dispensary has a readable menu again', 'listings:jens-consulting-llc-dba-fridley-dispensary', '>=', 50],
      ['Roseville pre-rolls sit no higher than the state median', 'cat:frostbite-dispensary:pre-roll', '<=', 'stateCat:pre-roll'],
      ['Fridley Dispensary pre-rolls run above the state median', 'cat:jens-consulting-llc-dba-fridley-dispensary:pre-roll', '>', 'stateCat:pre-roll'],
      ['Little Canada pre-rolls run above the state median', 'cat:feelin-mn:pre-roll', '>', 'stateCat:pre-roll'],
      ['Mounds View pre-rolls run above the state median', 'cat:marawanna:pre-roll', '>', 'stateCat:pre-roll'],
      ['HighRx pre-rolls run above the state median', 'cat:highrx:pre-roll', '>', 'stateCat:pre-roll'],
      ['Roseville pre-rolls run below HighRx', 'cat:frostbite-dispensary:pre-roll', '<', 'cat:highrx:pre-roll'],
      ['Roseville has the most priced listings on the loop', 'listings:frostbite-dispensary', '>', 'listings:feelin-mn'],
    ],
    body: `
<p>Five cities, six storefronts, and you can drive the whole loop on a long lunch break. Roseville, Fridley, Little Canada, Mounds View and New Brighton sit close enough together that most people up here have all of them in range. All six have a menu we can price this week, which has not been true for a while, and the thing worth knowing before you pick one is that none of them is cheapest at everything. The lowest eighth, the lowest cartridge and the lowest edible sit at three different addresses, and the loop's two cheapest eighths come off its two shortest eighth lists.</p>

<h2>The cheapest eighths are on the shortest eighth lists</h2>
<ul>
  <li>marawanna in <a href="/mounds-view-cannabis-dispensaries/">Mounds View</a> runs {{eighth:marawanna|$45}}.</li>
  <li>Lucky Strains in <a href="/new-brighton-cannabis-dispensaries/">New Brighton</a> runs {{eighth:lucky-strains-cannabis-dispensary|$45}}.</li>
  <li>Frostbite in <a href="/roseville-cannabis-dispensaries/">Roseville</a> runs {{eighth:frostbite-dispensary|$49.99}}.</li>
  <li>Feelin&rsquo; MN in <a href="/little-canada-cannabis-dispensaries/">Little Canada</a> runs {{eighth:feelin-mn|$53.12}}.</li>
  <li>HighRx in <a href="/fridley-cannabis-dispensaries/">Fridley</a> runs {{eighth:highrx|$55}}.</li>
</ul>
<p>The two lowest numbers also sit on the thinnest evidence. The Mounds View median comes from {{eighthN:marawanna|10}} priced eighth listings and New Brighton from {{eighthN:lucky-strains-cannabis-dispensary|6}}. Frostbite comes from {{eighthN:frostbite-dispensary|53}}. A median built on six jars can move the week one of them sells out, so read the short lists as a starting point and the long one as a trend. The statewide median rounds to {{stateEighth|$50}}, and Frostbite is sitting just about on it. So the longest menu on this loop is also the most ordinary one on price, and the only two shops here that come in meaningfully under the state are doing it on a handful of jars apiece.</p>

<h2>Cartridges put a different store in front</h2>
<p>Roseville comes in lowest on cartridges at {{cat:frostbite-dispensary:cartridge|$59.99}}, with HighRx at {{cat:highrx:cartridge|$60}} and Feelin&rsquo; MN at {{cat:feelin-mn:cartridge|$60}} a rounding error behind. All three are under the statewide median of {{stateCat:cartridge|$62.83}}. Above the line sit Fridley Dispensary at {{cat:jens-consulting-llc-dba-fridley-dispensary:cartridge|$70.01}} and Mounds View, which had the loop's lowest eighth, carrying the highest cartridge median we can price here at {{cat:marawanna:cartridge|$74.99}}.</p>
<p>So the store that wins your flower order loses your cart order, and by about fifteen dollars a unit. If cartridges are most of what you buy, start with the <a href="/cheapest-cartridge-roseville/">Roseville listings</a> and check the oil weight before anything else, because a half gram and a full gram land side by side on nearly every menu. The <a href="/blog/vape-cartridges-minnesota/">cartridge guide</a> covers what is actually on the label. Lucky Strains is the one shop we cannot price here: it has {{catN:lucky-strains-cannabis-dispensary:cartridge|2}} cartridge listings, under the three we require before publishing a median.</p>

<h2>Edibles and the drinks cooler</h2>
<p>Lucky Strains has the lowest edible median on the loop at {{cat:lucky-strains-cannabis-dispensary:edible|$10}}, then Feelin&rsquo; MN at {{cat:feelin-mn:edible|$17.99}}, HighRx at {{cat:highrx:edible|$18}}, marawanna at {{cat:marawanna:edible|$19.99}}, Fridley Dispensary at {{cat:jens-consulting-llc-dba-fridley-dispensary:edible|$20.02}} and Frostbite at {{cat:frostbite-dispensary:edible|$29.99}}. That is the full reversal: the Roseville menu that wins on cartridges comes in last on gummies, and at roughly triple the cheapest shelf on the loop. The statewide edible median is {{stateCat:edible|$23}}, so five of these six are under it and Roseville is the lone shop clearly over. Three to one across one loop makes this the shelf that should decide your stop if gummies are the habit.</p>
<p>Drinks follow the edible order more than the flower order. New Brighton runs {{cat:lucky-strains-cannabis-dispensary:beverage|$5}}, under the statewide {{stateCat:beverage|$7}}, and Mounds View {{cat:marawanna:beverage|$6.99}}. The Mounds View cooler is also the deepest of the group, with {{catN:marawanna:beverage|48}} priced drink listings against {{catN:feelin-mn:beverage|41}} in Little Canada, so it is a real part of that store rather than an afterthought. Keep in mind that a multipack counts once in these numbers, the same as a single can. <a href="/blog/thc-drinks-minnesota/">THC drinks</a> gets into why the per can math is the one that matters.</p>

<h2>Fridley has two shops and both are readable again</h2>
<p>HighRx on University Avenue and Fridley Dispensary on Highway 65 are minutes apart, and for a stretch of last autumn only one of them published prices we could read. Both are back: {{listings:highrx|94}} priced listings at HighRx and {{listings:jens-consulting-llc-dba-fridley-dispensary|94}} at Fridley Dispensary. They split the shelves cleanly. HighRx is the cheaper cartridge by a wide margin and the cheaper edible. Fridley Dispensary is the cheaper pre-roll of the two and runs a cheaper drinks cooler. Neither is the cheap option on this loop overall, so if Fridley is simply your closest stop, pick between them by the shelf you actually came for. Both are listed with hours and addresses on the <a href="/fridley-cannabis-dispensaries/">Fridley dispensary page</a>.</p>
<p>Pre-rolls are where almost everybody up here is expensive. Frostbite is the only shop here at or under the statewide {{stateCat:pre-roll|$16.99}}, running {{cat:frostbite-dispensary:pre-roll|$16.99}}. Then it climbs: Fridley Dispensary {{cat:jens-consulting-llc-dba-fridley-dispensary:pre-roll|$18.36}}, Feelin&rsquo; MN {{cat:feelin-mn:pre-roll|$22.06}}, Lucky Strains {{cat:lucky-strains-cannabis-dispensary:pre-roll|$22.50}}, marawanna {{cat:marawanna:pre-roll|$24.20}} and HighRx {{cat:highrx:pre-roll|$25}}. That is close to fifty percent across a fifteen minute drive, so the roll count and the total weight in the pack matter more here than on any other shelf in this guide.</p>

<h2>How to actually use this</h2>
<p>Pick the shelf you buy most and let it choose the store, not the other way round. On this stretch of the north metro that means Roseville for cartridges and pre-rolls, New Brighton for edibles and drinks, Mounds View or New Brighton for a cheap eighth if a short menu does not bother you, and either Fridley shop if Fridley is simply where you are. Anything running a promotion that week shows up on <a href="/weed-deals-twin-cities/">Twin Cities weed deals</a>, and <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a> covers the part prices alone will not tell you.</p>
`,
    related: [
      { href: '/roseville-cannabis-dispensaries/', label: 'Roseville dispensaries' },
      { href: '/fridley-cannabis-dispensaries/', label: 'Fridley dispensaries' },
      { href: '/mounds-view-cannabis-dispensaries/', label: 'Mounds View dispensaries' },
      { href: '/cheapest-cartridge-roseville/', label: 'Cheapest carts in Roseville' },
    ],
  },
  {
    slug: 'willmar-morton-dispensaries-minnesota',
    title: 'Willmar and Morton dispensaries, from the eighth to the ounce',
    dek: 'RISE Willmar prices flower in clean steps all the way to an ounce. Off The Path in Morton barely prices flower at all, and still comes in far lower on cartridges.',
    date: '2027-01-11',
    updated: '2027-01-11',
    category: 'Buying smart',
    read: 3,
    claims: [
      ['Willmar quarter beats eighth per gram', 'pergram:rise-willmar:7', '<', 'pergram:rise-willmar:3.5'],
      ['Willmar half ounce beats quarter per gram', 'pergram:rise-willmar:14', '<', 'pergram:rise-willmar:7'],
      ['Willmar ounce beats half ounce per gram', 'pergram:rise-willmar:28', '<', 'pergram:rise-willmar:14'],
      ['Willmar eighths sit at the state median', 'eighth:rise-willmar', '==', 'stateEighth'],
      ['Morton cartridges run below Willmar', 'cat:off-the-path-cannabis-dispensary:cartridge', '<', 'cat:rise-willmar:cartridge'],
      ['Morton cartridges run below the state median', 'cat:off-the-path-cannabis-dispensary:cartridge', '<', 'stateCat:cartridge'],
      ['Morton has a deep cartridge bench', 'catN:off-the-path-cannabis-dispensary:cartridge', '>=', 30],
      ['Morton concentrates run below Willmar', 'cat:off-the-path-cannabis-dispensary:concentrate', '<', 'cat:rise-willmar:concentrate'],
      ['Morton eighths run below Willmar', 'eighth:off-the-path-cannabis-dispensary', '<', 'eighth:rise-willmar'],
      ['Morton has enough eighths to price', 'eighthN:off-the-path-cannabis-dispensary', '>=', 8],
      ['Willmar edibles run below Morton', 'cat:rise-willmar:edible', '<', 'cat:off-the-path-cannabis-dispensary:edible'],
      ['Willmar pre-rolls run below Morton', 'cat:rise-willmar:pre-roll', '<', 'cat:off-the-path-cannabis-dispensary:pre-roll'],
      ['Willmar pre-rolls run below the state median', 'cat:rise-willmar:pre-roll', '<', 'stateCat:pre-roll'],
      ['Morton pre-rolls run above the state median', 'cat:off-the-path-cannabis-dispensary:pre-roll', '>', 'stateCat:pre-roll'],
      ['Morton drinks run below Willmar', 'cat:off-the-path-cannabis-dispensary:beverage', '<', 'cat:rise-willmar:beverage'],
      ['Morton has more drink listings than Willmar', 'catN:off-the-path-cannabis-dispensary:beverage', '>', 'catN:rise-willmar:beverage'],
      ['Willmar has few drink listings', 'catN:rise-willmar:beverage', '<=', 10],
    ],
    body: `
<p>Willmar sits in Kandiyohi County and Morton down in Renville County, and the two menus out there could hardly be built more differently. RISE on First Street South prices flower in clean steps from an eighth to an ounce. Off The Path on County Road 24 prices {{listings:off-the-path-cannabis-dispensary|309}} listings and still barely gives us enough flower to work with. Both are worth the drive, for completely different reasons.</p>

<h2>Willmar has a real price ladder</h2>
<ul>
  <li>An eighth runs {{eighth:rise-willmar|$50}}, or {{pergram:rise-willmar:3.5|$14.29}} a gram.</li>
  <li>A quarter runs {{size:rise-willmar:7|$80}}, or {{pergram:rise-willmar:7|$11.43}} a gram.</li>
  <li>A half ounce runs {{size:rise-willmar:14|$150}}, or {{pergram:rise-willmar:14|$10.71}} a gram.</li>
  <li>An ounce runs {{size:rise-willmar:28|$275}}, or {{pergram:rise-willmar:28|$9.82}} a gram.</li>
</ul>
<p>Every step up lowers the price per gram, which is less common around here than you would expect. Plenty of Minnesota menus flatten out at the quarter and hand you nothing for buying more. The eighth itself is not the draw: at {{eighth:rise-willmar|$50}} it lands right on the statewide median of {{stateEighth|$50}}, which is as ordinary as a price gets. Everything below the eighth is where this menu earns the drive. If you buy flower in any volume and you are out that way, check it before you point the car at the metro. The <a href="/cheapest-flower-willmar/">Willmar flower listings</a> carry the current numbers.</p>

<h2>Morton is a cartridge store with flower attached</h2>
<p>Off The Path has {{catN:off-the-path-cannabis-dispensary:cartridge|71}} priced cartridge listings with a median of {{cat:off-the-path-cannabis-dispensary:cartridge|$48.55}}. Willmar sits at {{cat:rise-willmar:cartridge|$65}} and the statewide figure is {{stateCat:cartridge|$64.99}}. That is a wide gap for one category, and it rests on a deep list rather than a handful of prices. Concentrates run the same direction, {{cat:off-the-path-cannabis-dispensary:concentrate|$48.55}} in Morton against {{cat:rise-willmar:concentrate|$80}} in Willmar. Weigh the oil before you celebrate, as always. The <a href="/cheapest-cartridge-morton/">Morton cartridge listings</a> show the package sizes side by side.</p>
<p>Flower is where Morton goes quiet. The eighth is the one pack size we can price out there, at {{eighth:off-the-path-cannabis-dispensary|$48.55}} across {{eighthN:off-the-path-cannabis-dispensary|14}} listings, and it comes in just under the Willmar eighth at {{eighth:rise-willmar|$50}}. Above the eighth the Morton menu stops publishing pack sizes we can read, so if you are buying a quarter or more, Willmar is the only one of these two we can compare for you at all.</p>

<h2>Where Willmar takes the rest</h2>
<p>Edibles run {{cat:rise-willmar:edible|$25}} in Willmar against {{cat:off-the-path-cannabis-dispensary:edible|$33.98}} in Morton. Pre-rolls split further: {{cat:rise-willmar:pre-roll|$15}} in Willmar against {{cat:off-the-path-cannabis-dispensary:pre-roll|$36.89}} in Morton. Willmar comes in under the statewide {{stateCat:pre-roll|$16.99}} and Morton runs more than double it, so a pre-roll habit is the one thing you should not drive to Morton to feed.</p>
<p>Drinks are the odd category. The Morton median is {{cat:off-the-path-cannabis-dispensary:beverage|$8.75}} across {{catN:off-the-path-cannabis-dispensary:beverage|69}} listings. Willmar reads {{cat:rise-willmar:beverage|$25}} across {{catN:rise-willmar:beverage|4}}. That is not RISE charging triple for a can. It is a handful of listings, most of them multipacks, and a multipack counts once in our medians exactly like a single can does. <a href="/blog/thc-drinks-minnesota/">THC drinks</a> explains why you want the per can price before you compare two coolers.</p>

<h2>Worth the drive, or not</h2>
<p>Buying cartridges or concentrates, Morton is the stop and it is not close. Buying flower, especially in volume, Willmar has the better structure and the only complete ladder of the two. Store details are on the <a href="/willmar-cannabis-dispensaries/">Willmar</a> and <a href="/morton-cannabis-dispensaries/">Morton</a> pages, and the guides for <a href="/blog/st-cloud-dispensaries-minnesota/">St. Cloud</a> and <a href="/blog/moorhead-dispensaries-minnesota/">Moorhead</a> cover the next towns over. For the statewide baseline behind every number here, the <a href="/minnesota-cannabis-prices/">Minnesota price medians</a> page is the place to start.</p>
`,
    related: [
      { href: '/willmar-cannabis-dispensaries/', label: 'Willmar dispensaries' },
      { href: '/morton-cannabis-dispensaries/', label: 'Morton dispensaries' },
      { href: '/cheapest-cartridge-morton/', label: 'Cheapest carts in Morton' },
      { href: '/blog/st-cloud-dispensaries-minnesota/', label: 'St. Cloud guide' },
    ],
  },
  {
    slug: 'west-metro-dispensaries-minnesota',
    title: 'Hopkins, Golden Valley, New Hope and Chaska: where the eighth stops mattering',
    dek: 'Five priced menus in one loop of the west metro, and two of them sit exactly on the state median eighth with a third a dollar over. Everything that actually separates these shops is on the other shelves.',
    date: '2027-01-18',
    updated: '2027-01-18',
    category: 'Buying smart',
    read: 4,
    claims: [
      ['New Hope eighths sit no higher than a dollar over the state median', 'eighth:rise-new-hope', '<=', 51],
      ['Hopkins Dispensary eighths sit no higher than a dollar over the state median', 'eighth:hopkis-dispensary', '<=', 51],
      ['Chaska eighths sit within two dollars of the state median', 'eighth:higher-place', '<=', 52],
      ['Lake Daze eighths run above the state median', 'eighth:lake-daze', '>', 'stateEighth'],
      ['Golden Valley eighths run above the state median', 'eighth:twin-cities-high-llc', '>', 'stateEighth'],
      ['Hopkins Dispensary quarters cost more per gram than its eighths', 'pergram:hopkis-dispensary:7', '>', 'pergram:hopkis-dispensary:3.5'],
      ['Hopkins Dispensary quarters cost more per gram than its half ounces', 'pergram:hopkis-dispensary:7', '>', 'pergram:hopkis-dispensary:14'],
      ['Hopkins Dispensary quarters cost more per gram than its ounces', 'pergram:hopkis-dispensary:7', '>', 'pergram:hopkis-dispensary:28'],
      ['Hopkins Dispensary quarters are no better per gram than single grams', 'pergram:hopkis-dispensary:7', '>=', 'pergram:hopkis-dispensary:1'],
      ['New Hope quarters beat eighths per gram', 'pergram:rise-new-hope:7', '<', 'pergram:rise-new-hope:3.5'],
      ['New Hope half ounces beat quarters per gram', 'pergram:rise-new-hope:14', '<', 'pergram:rise-new-hope:7'],
      ['New Hope ounces beat half ounces per gram', 'pergram:rise-new-hope:28', '<', 'pergram:rise-new-hope:14'],
      ['Chaska cartridges run below the state median', 'cat:higher-place:cartridge', '<', 'stateCat:cartridge'],
      ['New Hope cartridges run above the state median', 'cat:rise-new-hope:cartridge', '>', 'stateCat:cartridge'],
      ['Golden Valley cartridges run above Hopkins Dispensary', 'cat:twin-cities-high-llc:cartridge', '>', 'cat:hopkis-dispensary:cartridge'],
      ['Hopkins Dispensary cartridges run above the state median', 'cat:hopkis-dispensary:cartridge', '>', 'stateCat:cartridge'],
      ['Golden Valley cartridges run above the state median', 'cat:twin-cities-high-llc:cartridge', '>', 'stateCat:cartridge'],
      ['New Hope has a deep cartridge bench', 'catN:rise-new-hope:cartridge', '>=', 60],
      ['Lake Daze has almost no priced cartridges', 'catN:lake-daze:cartridge', '<=', 2],
      ['Chaska pre-rolls run below the state median', 'cat:higher-place:pre-roll', '<', 'stateCat:pre-roll'],
      ['Golden Valley pre-rolls run above Chaska', 'cat:twin-cities-high-llc:pre-roll', '>', 'cat:higher-place:pre-roll'],
      ['Golden Valley pre-rolls run above the state median', 'cat:twin-cities-high-llc:pre-roll', '>', 'stateCat:pre-roll'],
      ['Chaska concentrates run below the state median', 'cat:higher-place:concentrate', '<', 'stateCat:concentrate'],
      ['New Hope concentrates run above Chaska', 'cat:rise-new-hope:concentrate', '>', 'cat:higher-place:concentrate'],
      ['Chaska drinks run below the state median', 'cat:higher-place:beverage', '<', 'stateCat:beverage'],
      ['Chaska has the deepest drinks cooler we can price here', 'catN:higher-place:beverage', '>', 'catN:lake-daze:beverage'],
      ['Lake Daze edibles run below the state median', 'cat:lake-daze:edible', '<', 'stateCat:edible'],
      ['Lake Daze has a deep edible shelf', 'catN:lake-daze:edible', '>=', 40],
      ['New Hope edibles run above the state median', 'cat:rise-new-hope:edible', '>', 'stateCat:edible'],
      ['Hopkins Dispensary edible prices are too thin to lean on', 'catN:hopkis-dispensary:edible', '<=', 15],
      ['New Hope has the most priced listings on this loop', 'listings:rise-new-hope', '>', 'listings:higher-place'],
      ['Lake Daze carries the highest rating on this loop', 'rating:lake-daze', '>', 'rating:rise-new-hope'],
    ],
    body: `
<p>Five dispensaries sit inside one easy loop of the west metro. Two in Hopkins, one in Golden Valley, one in New Hope, one down in Chaska. All five have a menu we can price this week, which is rarer than it sounds out here. And the thing worth knowing before you pick one is that the number most people shop on, the price of an eighth, barely separates them at all. Two of the five land exactly on the statewide median and a third is a dollar over. Everything that actually distinguishes these stores is on the shelves nobody compares.</p>

<h2>The eighth tells you almost nothing here</h2>
<ul>
  <li>Hopkins Dispensary in <a href="/hopkins-cannabis-dispensaries/">Hopkins</a> runs {{eighth:hopkis-dispensary|$50}}.</li>
  <li>RISE in <a href="/new-hope-cannabis-dispensaries/">New Hope</a> runs {{eighth:rise-new-hope|$50}}.</li>
  <li>higherplace in <a href="/chaska-cannabis-dispensaries/">Chaska</a> runs {{eighth:higher-place|$51.06}}.</li>
  <li>Lake Daze in Hopkins runs {{eighth:lake-daze|$54}}.</li>
  <li>Twin Cities High in <a href="/golden-valley-cannabis-dispensaries/">Golden Valley</a> runs {{eighth:twin-cities-high-llc|$60}}.</li>
</ul>
<p>The statewide median rounds to {{stateEighth|$50}}. So the first three are sitting right on the state number, and the two above it are asking a premium for the same package size. That is a real spread if eighths are all you buy, but it is also the smallest spread in this whole guide. Pick your shop on the eighth alone and you are making the decision on the one shelf where these five stores mostly agree.</p>

<h2>Buying up a size does not always save you money</h2>
<p>Here is the finding that surprised us. At Hopkins Dispensary, the quarter is the worst flower buy on the menu. An eighth works out to {{pergram:hopkis-dispensary:3.5|$14.29}} a gram. The quarter, at {{size:hopkis-dispensary:7|$112.06}}, works out to {{pergram:hopkis-dispensary:7|$16.01}} a gram. That is more per gram than the eighth, and it is no better than buying single grams at {{pergram:hopkis-dispensary:1|$16.01}} apiece. The menu only starts rewarding you at the half ounce, {{pergram:hopkis-dispensary:14|$13.59}} a gram, and the ounce, {{pergram:hopkis-dispensary:28|$11.61}}.</p>
<p>RISE in New Hope does it the way you expect. Every step up lowers the price per gram: {{pergram:rise-new-hope:3.5|$14.29}} at an eighth, {{pergram:rise-new-hope:7|$11.43}} at a quarter, {{pergram:rise-new-hope:14|$10.71}} at a half ounce, {{pergram:rise-new-hope:28|$9.82}} at an ounce. Same starting eighth as Hopkins Dispensary, completely different ladder above it.</p>
<p>The lesson is not "Hopkins Dispensary is expensive." It is that the bigger jar is a habit, not a rule, and on some Minnesota menus the habit costs you money. Do the division at the counter. Total price divided by grams, every time. Our <a href="/blog/how-to-save-money-minnesota-dispensaries/">guide to saving money at Minnesota dispensaries</a> covers the rest of that arithmetic, and the <a href="/cheapest-flower-hopkins/">Hopkins flower listings</a> carry the current numbers.</p>

<h2>Chaska quietly wins most of the store</h2>
<p>higherplace does not have the cheapest eighth on this loop, and it wins almost everything else. Cartridges run {{cat:higher-place:cartridge|$60.79}} against a statewide {{stateCat:cartridge|$62.83}}, and it is the only shop here under that line. RISE sits at {{cat:rise-new-hope:cartridge|$68}}, Hopkins Dispensary at {{cat:hopkis-dispensary:cartridge|$73}}, Twin Cities High at {{cat:twin-cities-high-llc:cartridge|$75}}. Check the oil weight before you celebrate any of those, because a half gram and a full gram sit side by side on nearly every cart menu in the state. The <a href="/blog/vape-cartridges-minnesota/">cartridge guide</a> covers what is really on the label, and the <a href="/cheapest-cartridge-chaska/">Chaska cartridge listings</a> show the package sizes together.</p>
<p>Pre-rolls land far apart. higherplace runs {{cat:higher-place:pre-roll|$15.40}}, under the statewide {{stateCat:pre-roll|$16.99}}. Twin Cities High runs {{cat:twin-cities-high-llc:pre-roll|$35}}. Roll count and total pack weight explain some of that and not all of it. Concentrates go the same direction, {{cat:higher-place:concentrate|$52.68}} in Chaska against {{cat:rise-new-hope:concentrate|$80}} in New Hope and a statewide {{stateCat:concentrate|$70}}. The drinks cooler, too: {{cat:higher-place:beverage|$5.67}} across {{catN:higher-place:beverage|17}} priced listings, the deepest cooler we can price on this loop.</p>

<h2>What each shop is actually for</h2>
<p>Lake Daze is the edible stop. {{catN:lake-daze:edible|67}} priced gummy listings with a median of {{cat:lake-daze:edible|$18}}, under the statewide {{stateCat:edible|$23}}, and it carries the highest Google rating of the five. It also has almost no cartridges we can price, so do not drive there for oil.</p>
<p>RISE is the deep bench. {{listings:rise-new-hope|339}} priced listings, {{catN:rise-new-hope:cartridge|102}} of them cartridges, and the only flower ladder in the group that rewards every single step up. It pays for that range on the small stuff: edibles run {{cat:rise-new-hope:edible|$25}}, over the state line.</p>
<p>Hopkins Dispensary reads cheap on edibles at {{cat:hopkis-dispensary:edible|$5.50}}, but that median sits on only {{catN:hopkis-dispensary:edible|10}} listings that run from a few dollars to fifty, so it is a hint rather than a promise. We publish it with the sample size attached for exactly that reason.</p>

<h2>How to actually use this</h2>
<p>Let the shelf you buy most pick the store. Carts, pre-rolls, concentrates or drinks, drive to Chaska. Edibles, Lake Daze in Hopkins. Flower in any real volume, RISE in New Hope, and check the <a href="/cheapest-flower-new-hope/">New Hope flower listings</a> first. Buying eighths and nothing else, go to whichever of the five is closest, because on that shelf you are splitting hairs. Anything running a promotion shows up on <a href="/weed-deals-twin-cities/">Twin Cities weed deals</a>, the statewide baseline behind every number here lives on <a href="/minnesota-cannabis-prices/">Minnesota price medians</a>, and the <a href="/blog/north-metro-dispensaries-minnesota/">north metro guide</a> covers the next loop over.</p>
`,
    related: [
      { href: '/hopkins-cannabis-dispensaries/', label: 'Hopkins dispensaries' },
      { href: '/chaska-cannabis-dispensaries/', label: 'Chaska dispensaries' },
      { href: '/new-hope-cannabis-dispensaries/', label: 'New Hope dispensaries' },
      { href: '/cheapest-cartridge-chaska/', label: 'Cheapest carts in Chaska' },
    ],
  },

  {
    slug: 'cannabis-migraines-minnesota',
    title: 'Cannabis and migraines: what Minnesotans actually report',
    dek: 'Migraine is one of the most common reasons people walk into a dispensary here. Here is what tends to get reached for, what to stay realistic about, and the habit most people say they regret.',
    date: '2027-01-25',
    updated: '2027-01-25',
    category: 'Wellness',
    read: 6,
    body: `
<p>Ask a budtender what people come in asking about and migraine lands near the top of the list, right behind sleep and anxiety. That makes sense. Migraine is common, the good prescription options do not work for everyone, and a lot of Minnesotans had already tried cannabis for it before the shops were legal. What follows is the honest version: what people report, what the realistic expectation is, and the habit that comes up again and again when people describe an attempt going badly.</p>

<h2>Two different jobs, and they need different products</h2>
<p>People use cannabis for migraine in two completely different ways, and mixing them up is most of why a first attempt disappoints.</p>
<p>The first job is <strong>the attack itself</strong>, when it has already started. That is an emergency, and emergencies need something fast. Inhaled cannabis, flower or a cartridge, arrives in minutes, which is why it is what most people reach for mid-attack. An edible that takes two hours to show up is the wrong tool for a headache that is peaking in twenty minutes.</p>
<p>The second job is <strong>the background</strong>: the frequency, the prodrome, the neck and shoulder tension that a lot of people recognize as a warning. People using cannabis with that in mind tend to describe low steady doses and longer formats, which usually means a <a href="/blog/cannabis-tinctures-minnesota/">tincture</a> or a low-dose edible rather than something you smoke during a workday. Whether that actually changes how often migraines arrive is not something we can tell you, and it is a question for a doctor. Our <a href="/blog/microdosing-cannabis-minnesota/">microdosing guide</a> gets into what a barely-there dose is actually for.</p>

<h2>Why less is genuinely more here</h2>
<p>This is the part that gets people. With most symptoms, taking more is at worst wasteful. With head pain it can backfire. Large THC doses can bring on nausea, disorientation and a pounding, pressurized feeling that is very hard to tell apart from the migraine you were trying to treat. Plenty of people describe taking too much during an attack and ending up with a worse evening than if they had done nothing.</p>
<p>So the practical advice runs opposite to instinct: use the smallest amount that does something, and stop there. If you are inhaling, that is one or two inhales, then wait ten minutes before deciding. If you are eating something, that is 2.5mg, and the full two hour wait from our <a href="/blog/edibles-dosing-guide-minnesota/">edibles dosing guide</a> with no stacking. Chasing relief with a bigger dose is how a bad migraine becomes a bad migraine plus <a href="/blog/greening-out-minnesota/">greening out</a>.</p>

<h2>What people reach for</h2>
<ul>
  <li><strong>Something balanced rather than the strongest thing in the case.</strong> A lot of people managing head pain prefer a product with CBD in it alongside the THC, because CBD tends to soften the head change. The <a href="/blog/cbd-vs-thc-minnesota/">CBD and THC guide</a> explains the difference properly.</li>
  <li><strong>A low-THC, fast format.</strong> For the attack, something you can take a very small amount of and stop. That is easier with flower or a cart than with a gummy you have already swallowed.</li>
  <li><strong>A dark room and water anyway.</strong> Nobody reports cannabis replacing the basics. It tends to sit alongside them.</li>
</ul>
<p>Skip the high-THC arms race entirely. The number on the label is a lab figure, not a measure of how well something will work, and for this in particular the strongest jar in the case is rarely the right one. We wrote about <a href="/blog/thc-percentage-myth-minnesota/">why THC percentage is not potency</a> because it is the single most expensive misunderstanding on a dispensary menu.</p>

<h2>The rebound problem, said plainly</h2>
<p>Anyone who gets migraines has heard of medication overuse headache: treat too often with the same thing and the headaches get more frequent, not less. There is no good reason to assume cannabis is exempt from that pattern, and some people who use it daily for migraine describe exactly that drift. If you are reaching for it most days, that is worth raising with a doctor, and a <a href="/blog/tolerance-break-minnesota/">tolerance break</a> is worth knowing how to do before you need one.</p>

<h2>The honest part</h2>
<p>Migraine research on cannabis is thin and a lot of what exists is survey data, which means we are mostly describing what people say rather than what has been proven. Some people find it genuinely changes a bad day. Some find it does nothing. Some find it makes the nausea worse. All three are normal outcomes and you will not know which one you are until you try it carefully, at a small dose, on a day when you have nowhere to be.</p>
<p>Migraine is also a real neurological condition that deserves a real doctor, especially if yours are new, changing, or coming with symptoms you have not had before. Cannabis is not a substitute for that conversation, and it can interact with medication you are already taking. Bring it up rather than working around it.</p>
<p>If you do want to try something, start with a low-dose product and a shop you can ask questions at. Compare what is on the shelves on our <a href="/products/">product pages</a>, find the shops near you on the <a href="/dispensaries/">Minnesota dispensary list</a>, and check <a href="/weed-deals-twin-cities/">current deals</a> before you pay full price to find out whether it helps.</p>
`,
    related: [
      { href: '/blog/cannabis-for-pain-minnesota/', label: 'Cannabis for pain' },
      { href: '/blog/microdosing-cannabis-minnesota/', label: 'Microdosing cannabis' },
      { href: '/blog/cbd-vs-thc-minnesota/', label: 'CBD vs THC' },
      { href: '/blog/edibles-dosing-guide-minnesota/', label: 'Edibles dosing guide' },
    ],
  },
];
