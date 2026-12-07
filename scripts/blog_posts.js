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
    title: 'Albert Lea dispensaries: a real guide to all six shops',
    dek: 'A town of 18,000 people somehow has six licensed cannabis shops. Here is who they are, why they clustered here, and what to know before you go.',
    date: '2026-09-07',
    updated: '2026-09-07',
    category: 'Buying smart',
    read: 7,
    body: `
<p>Albert Lea has six licensed cannabis dispensaries. For a town of about 18,000 people, that is a genuinely strange number, and it is one of the more interesting things happening in Minnesota cannabis right now. Minneapolis has 18 shops and more than twenty times the population. Something else is going on here, and it is worth understanding before you shop.</p>

<h2>Why six shops landed in a town this size</h2>
<p>Two reasons, and neither one is an accident. Albert Lea sits right where I-35 crosses I-90, so a lot of people pass through without planning to. More importantly, it is roughly twenty miles north of the Iowa line, and Iowa has not legalized adult-use cannabis. If you live in Mason City or Clear Lake, the nearest legal dispensary is in Minnesota, and Albert Lea is the first exit worth taking. Border towns get border business.</p>
<p>The other half of the story is Minnesota's microbusiness license, written so that small local operators could grow and sell their own cannabis instead of the whole market going to a few large companies. Outstate Minnesota is where that idea actually worked. All six shops in Albert Lea are microbusinesses, and all six are newly licensed.</p>

<h2>The six shops</h2>
<ul>
  <li><strong>Aficionados</strong>, 2006 E Main Street</li>
  <li><strong>Big Dream Organics</strong>, 1039 S Broadway Avenue</li>
  <li><strong>Black Husky LLC</strong>, 2706 Ekko Avenue</li>
  <li><strong>The Matchbox Dispensary</strong>, 2316 Hendrickson Road</li>
  <li><strong>Mountain Sight Vision LLC</strong>, 2400 Myers Road</li>
  <li><strong>The Smoking Tree</strong>, 2718 Bridge Avenue</li>
</ul>
<p>They are spread across town rather than lined up on one strip, so which one is closest depends on where in Albert Lea you are starting. Maps and whatever menu data each shop has published sit on our <a href="/albert-lea-cannabis-dispensaries/">Albert Lea dispensary page</a>.</p>

<h2>Shopping a microbusiness is different, in a good way</h2>
<p>A microbusiness grows what it sells, usually in small batches, and that has real consequences at the counter. The selection is narrower than a big metro shop and it rotates, so the strain you loved last month may simply be gone. In exchange, the flower is often fresher than anything that traveled through a distributor, the person helping you may have grown it himself, and the price is frequently better because nobody in the middle took a cut.</p>
<p>So change your question. Instead of asking for a brand you saw in Minneapolis, ask what they grew themselves and what just came out of cure. That is the good stuff, and it is the whole reason to shop a place like this instead of a chain.</p>

<h2>Call before you drive</h2>
<p>Here is the practical warning. Most of the Albert Lea shops have not published their hours anywhere we can find, which is normal for businesses this new. Do not assume anyone is open at nine on a Sunday night. Find a phone number and call, or check the shop's own site, before you drive across town or up from Iowa. Bring cash while you are at it, for the reasons in our <a href="/blog/first-time-dispensary-guide-minnesota/">first-visit guide</a>.</p>

<h2>Ask one question at the counter</h2>
<p>Minnesota has two kinds of THC on shelves: adult-use cannabis from a licensed dispensary, and hemp-derived THC, which has been legal here since 2022 and is sold in a lot of places. Both are legal. They are not the same thing, and the second one is usually milder while sometimes carrying the first one's price. If you want actual adult-use cannabis, ask plainly whether what you are holding is adult-use or hemp-derived. Nobody will be offended, and it is the easiest way to avoid going home with the wrong product. Our <a href="/blog/cbd-vs-thc-minnesota/">CBD and THC explainer</a> covers the difference properly.</p>

<h2>What you should expect to pay</h2>
<p>We do not have live daily price tracking for Albert Lea the way we do for the metro, because these shops publish less menu data. Use the statewide picture instead. The median eighth of flower in Minnesota runs right around $50, and honest listings bottom out near $30. Our <a href="/minnesota-cannabis-prices/">Minnesota price medians</a> page keeps that current. If a shop is well above $50 for an ordinary eighth, it is fair to ask what makes it worth the difference, and it is fair to walk.</p>
<p>One local advantage worth using: with six shops in one small town, comparison shopping is a ten-minute errand instead of a highway trip. Almost nowhere else in Minnesota is that true, and it is the same trick that saves metro shoppers real money in <a href="/blog/how-to-save-money-minnesota-dispensaries/">our savings guide</a>.</p>

<h2>Coming down from the metro</h2>
<p>Honestly, no, do not drive ninety minutes to Albert Lea just to buy weed. The metro has far better price competition, and our <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> will find you a better eighth closer to home. But if you are already heading down I-35, or you are visiting family, it is a genuinely good stop. Small-batch flower from the person who grew it is something the big shops cannot sell you.</p>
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
    title: 'Richfield, Edina and south Minneapolis: the dispensary guide',
    dek: 'Eleven shops inside a fifteen minute drive, and a twelve dollar gap on the exact same jar. Here is the whole corridor, and where the cheap flower actually is.',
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
<p>Edina has the cheapest flower in the south metro. Not the small shops, not the microbusinesses. Edina.</p>
<p>Across the eighths currently listed on our tracker, Edina Canna's median price is $42 and Minnesota Canna's is $42. The statewide median eighth in Minnesota right now sits at $50. Holy Smokes medians $50. Lake Daze in Hopkins medians $52.</p>
<p>The clearest way to see it is one product. A 3.5g jar of Purple Ice Water is on the shelf at four shops in this corridor at the same time: $42 at Edina Canna, $42 at Minnesota Canna, $50 at Holy Smokes, $54 at Lake Daze. Same jar, same week, twelve dollars apart, eight miles apart. That is a 29 percent difference for driving a little further.</p>

<h2>Why the same jar costs twelve dollars more three miles away</h2>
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
    title: 'Brooklyn Park and the northwest metro: where to actually shop',
    dek: 'Seven shops, the latest hours in Minnesota, and one Golden Valley store quietly running forty dollar eighths. An honest look at the northwest side.',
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
<p><strong>Twin Cities High</strong>, 7702 Olson Memorial Highway in <a href="/golden-valley-cannabis-dispensaries/">Golden Valley</a>, (612) 590-0563, takes debit and does curbside. This one earns a note for two reasons. It lists hours until 11:59pm, one of only two shops in the whole state open until midnight. And on price it is the quiet winner out here, which we will get to.</p>

<h2>Maple Grove and Champlin, with a warning</h2>
<p><strong>Fullmelt Factory</strong>, (612) 703-3265, and <strong>Splitrock Farms</strong>, (763) 260-1696, both list 13777 Grove Drive in <a href="/maple-grove-cannabis-dispensaries/">Maple Grove</a>. Two licenses at one address usually means a shared building or co-located operations, and it also means your map app will not tell you which door to use. Fullmelt runs about noon to 9pm. Splitrock's hours vary and have shown as closed. Call both before you drive.</p>
<p><strong>Splitrock Farms Dispensary</strong> in <a href="/champlin-cannabis-dispensaries/">Champlin</a>, 11991 Business Park Boulevard, is newly licensed with no hours posted yet. Same advice.</p>
<p>That is the honest state of the northwest side. Several of these are young microbusinesses still getting their basics online, which is exactly what we ran into writing up <a href="/blog/albert-lea-dispensaries-minnesota/">Albert Lea</a>. Newly licensed does not mean bad. It means call ahead.</p>

<h2>The price story out here</h2>
<p>Across the eighths currently listed on our tracker, Twin Cities High medians $40, with listings running $35 to $50. URBAN GREEN medians $49, running $47 to $52. The statewide median eighth in Minnesota sits right at $50.</p>
<p>So Twin Cities High is about nine dollars under the state median and nine dollars under its nearest neighbor. From Brooklyn Park or New Hope that is a fifteen minute drive for real money, and it is the same arithmetic that makes <a href="/blog/richfield-edina-dispensaries-minnesota/">the south metro corridor</a> worth comparing shop to shop.</p>
<p>One caveat, and it is a real one. The two RISE stores and the Maple Grove pair publish little or no menu data, so we cannot price them for you. That is not a knock on the shops. Chains and brand new microbusinesses both tend to keep menus inside their own systems. It does mean the picture out here is thinner than the metro core, and you should call or check their own sites rather than assume. Live numbers for what we can see are on the <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> and <a href="/minnesota-cannabis-prices/">Minnesota price medians</a> pages.</p>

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
    title: 'Buying a vape cartridge in Minnesota without overpaying',
    dek: 'The median half gram cart costs $58.25. The median full gram costs $64.00. That six dollar gap is the most expensive thing on a Minnesota dispensary menu, and almost nobody catches it.',
    date: '2026-10-05',
    updated: '2026-10-05',
    category: 'Buying smart',
    read: 7,
    body: `
<p>Cartridges were an afterthought in Minnesota until about a month ago. In August we could find 49 of them in the entire state. There are more than 400 now. The shelf filled in fast, which is good news, and it also means a lot of people are about to buy their first cart from a menu that is genuinely confusing on purpose.</p>
<p>Here is what our price tracking says about how to do it without getting worked.</p>

<h2>The size is the whole game</h2>
<p>Start here, because nothing else on this page will save you as much money.</p>
<p>Across every cartridge listing we track, the median half gram costs $58.25 and the median full gram costs $60. Read that twice. Under two dollars more buys you twice the oil. Per gram, the half gram works out to about $117 and the full gram to $60. The small one is close to double the price of the big one for the same thing.</p>
<p>The two gram carts that have started appearing are cheaper still, a median of $110, which is $55 a gram. So the size ladder runs the way it does with flower, the bigger you buy the less each gram costs, though the step from one gram to two saves you far less than the step from a half gram to a full one.</p>
<p>This is the same arithmetic that makes a quarter cheaper than two eighths, which we walked through in <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a>. It just bites harder on carts.</p>

<h2>Fifty one listings do not tell you the size at all</h2>
<p>Now the annoying part. Of the cartridge listings on our tracker, 71 show no weight whatsoever. They are listed as "each" and nothing more. Plenty of others use four different spellings of the same size, so you will see 1g, 1 g, 1 Grams and 1 Milliliters on menus in the same city.</p>
<p>That is not shops being sneaky, it is mostly menu software and rushed data entry. But the effect on you is the same. A $45 cart is a bargain at a gram and a bad deal at a half gram, and the menu will happily not tell you which one it is.</p>
<p>So ask. "Is this a half or a full gram" is a completely normal question and the budtender will answer it in two seconds. Ask it before you ask anything about strain or flavor.</p>

<h2>What a cart should cost</h2>
<p>The median cartridge in Minnesota is $60. A quarter of them are under $52 and a quarter are over $65. The cheap tail runs well under $20 on clearance and small listings, and the top ten percent start around $78.</p>
<p>If you are being quoted much past $65 for a single gram, you are in the top quarter of the market and you should have a reason for being there, like a live resin or rosin cart rather than a standard distillate. Under about $30 a gram, look closely at what it actually is before you assume you found a deal.</p>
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
<p>Ask the size before you ask anything else. Buy the full gram, because the half gram is close to double per gram. Expect to pay around $60. Call ahead, because a quarter of the menus we track have no carts on them at all. And check the price at more than one independent shop, since the spread on identical products is still wide, as our <a href="/blog/minnesota-cannabis-numbers-september-2026/">September numbers</a> showed.</p>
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
    title: 'Rochester dispensaries: two shops, and a $22 gap on the same eighth',
    dek: 'The third biggest city in Minnesota has exactly two licensed shops. One is where you buy flower, the other is where you buy everything else, and the price data makes it obvious which is which.',
    date: '2026-10-12',
    updated: '2026-10-12',
    category: 'Buying smart',
    read: 7,
    body: `
<p>Rochester is the third biggest city in Minnesota. It has the Mayo Clinic, it has around 120,000 people, and it has exactly two licensed cannabis dispensaries. Two. That is fewer than Albert Lea, a town a fifth its size an hour down I-90.</p>
<p>The upside of a two shop town is that comparison shopping takes about ninety seconds. Here is what our price data actually says about them, and it is not subtle.</p>

<h2>The two shops</h2>
<p><strong>Green Goods Rochester</strong>, 3456 E Circle Drive NE, (507) 481-3140, Sunday through Wednesday 10am to 8pm and Thursday through Saturday 10am to 9pm. This is the medical and adult-use location on the northeast side, part of the statewide Green Goods chain. It has 680 Google reviews at a 4.6 average, which is more than ten times the review record of the only other shop in town.</p>
<p><strong>Hempire</strong>, 3135 Superior Dr NW Suite B, (507) 281-4367, over on the northwest side near the highway. Newer and much smaller, 59 reviews at a 4.5 average. It takes debit cards, which is rarer than it should be in this business, and does online ordering. Its posted hours keep moving around in our data, so call before you drive over.</p>
<p>Both are listed on our <a href="/rochester-cannabis-dispensaries/">Rochester dispensary page</a>.</p>

<h2>The flower gap is enormous</h2>
<p>This is the whole reason to read this page. Every eighth of flower we have on file at Hempire is priced at $61.99. Not roughly, exactly, straight across the menu. Green Goods Rochester sells most of its eighths at $40, a few in the low forties, and the occasional one at $50.</p>
<p>That is a $22 difference on the same unit, in the same city, ten minutes apart. For scale, the median eighth across every dispensary we track in Minnesota sits at $49, so Hempire is running roughly 27 percent above the state middle and Green Goods is well below it.</p>
<p>You do not have to take our word for it. Hempire's own Google reviews include a one star that opens with that exact price, and a two star from someone who said the staff were lovely and the prices made her leave without buying anything. If flower is what you came for, you drive to E Circle Drive. Live numbers are on <a href="/cheapest-flower-rochester/">cheapest flower in Rochester</a>.</p>

<h2>Hempire earns its keep on everything else</h2>
<p>A $22 gap on flower is not the whole story.</p>
<p>Hempire carries nine THC beverages, from $7.99 singles up to $40 multipacks. Green Goods Rochester carries two, both at $25. If you are shopping for seltzers, and a lot of Minnesota is, that is not close.</p>
<p>Edibles are closer to a wash than the flower gap would lead you to expect. Hempire lists 68 of them at a $24.99 median, Green Goods 67 at $25, and both run from about four dollars up past seventy. Pre-rolls are where Green Goods pulls ahead, nine listings at a $31 median against Hempire's four at $44.99, though both sit well above the $17 median statewide.</p>
<p>It posts the best service score in town as well, and review after review says the same thing: the staff take real time with you. That is worth something if this is new to you, and our <a href="/blog/first-time-dispensary-guide-minnesota/">first time guide</a> covers what to ask at the counter.</p>

<h2>Call ahead about carts</h2>
<p>Worth knowing before you make the trip. Between them, these two shops have four cartridges on the menu. Four, in a city of 120,000. Green Goods Rochester has two, at $42 and $45. Hempire has two, both at $75.01. The median cart statewide is $60, so once again one shop is comfortably under the middle and the other is well over it.</p>
<p>So if you vape, call first, every time. Green Goods reviewers have raised cart shortages more than once, and a menu that thin can empty out between our scrape and your drive.</p> This is not a Rochester problem specifically, it is the patchy cart coverage we went through in the <a href="/blog/vape-cartridges-minnesota/">cartridge buying guide</a>. But with two shops in town, you have no backup plan.</p>

<h2>You are not paying an outstate premium here</h2>
<p>Here is the surprise. Northern Minnesota shoppers reliably pay more than the metro does, which we wrote about in the <a href="/blog/duluth-dispensaries-minnesota/">Duluth guide</a>. Rochester does not work that way at the chain.</p>
<p>Green Goods stocks 109 of the same products in Rochester and Minneapolis, and 97 of them carry the identical price in both cities. The chain sets a number and holds it across all eight of its Minnesota locations. Where Rochester does differ it is usually an edible, and usually the pricier side, so it is worth a look at <a href="/cheapest-edible-rochester/">cheapest edibles in Rochester</a> before you stock up on gummies.</p>
<p>The lesson is bigger than Rochester. At a chain, driving to another location to compare buys you nothing, because the price is the price. At independents it is worth real money, which is why the <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> pays off most in the metro.</p>

<h2>If you are willing to drive</h2>
<p>Forty one miles east, <a href="/winona-cannabis-dispensaries/">Winona</a> has two shops, and Winona Dispensary is among the best reviewed in southern Minnesota. About the same distance northeast, Island Peži in <a href="/welch-cannabis-dispensaries/">Welch</a> is a tribal operation, running under its own sovereign regulations. Mn THC Co in <a href="/dundas-cannabis-dispensaries/">Dundas</a> is forty five miles north, right off the highway if you are heading to the Cities anyway.</p>
<p>And an hour southwest on I-90 is <a href="/albert-lea-cannabis-dispensaries/">Albert Lea</a>, which has six dispensaries for 18,000 people and all the price pressure that comes with it. We covered that town in the <a href="/blog/albert-lea-dispensaries-minnesota/">Albert Lea guide</a>. If you are making a real run of it, that is where the competition actually lives.</p>

<h2>The short version</h2>
<p>Flower, pre-rolls and the cheaper carts at Green Goods, drinks and unhurried help at Hempire, call ahead either way because four carts is the whole town's supply, and do not assume outstate means overpaying, because on flower in this town it does not. Prices move, so check the <a href="/rochester-cannabis-dispensaries/">Rochester page</a> the morning you go, and the <a href="/tax-calculator/">tax calculator</a> for the real out the door number.</p>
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
    title: 'Mankato dispensaries: two shops, opposite bargains, and a $40 eighth that ties the cheapest in Minnesota',
    dek: 'Two shops you can walk into, and the cheaper one depends entirely on what you came for. Flower at the chain, edibles and topicals at the microbusiness, and a bulk ladder whose first step up has stopped paying anything at all.',
    date: '2026-10-26',
    updated: '2026-12-07',
    category: 'Buying smart',
    read: 7,
    // Checked on every build. A token fixes a number; these catch an argument
    // that has quietly reversed, which is what actually went wrong here.
    claims: [
      ['the eighth gap between the two shops is still worth the drive', 'gapEighth:rise-mankato:voyager-cannabis-co', '>=', 8],
      ['RISE is the cheaper shop on eighths', 'eighth:rise-mankato', '<', 'eighth:voyager-cannabis-co'],
      ['the RISE Mankato eighth ties the cheapest shop median in the state', 'eighth:rise-mankato', '==', 'stateCheapestSize:3.5'],
      ['size ladder: the quarter is now the dead rung, saving nothing per gram over the eighth', 'pergram:rise-mankato:7', '==', 'pergram:rise-mankato:3.5'],
      ['size ladder: the half ounce now beats the quarter per gram, the dead rung is gone', 'pergram:rise-mankato:14', '<', 'pergram:rise-mankato:7'],
      ['size ladder: the ounce is still the cheapest rung per gram', 'pergram:rise-mankato:28', '<', 'pergram:rise-mankato:7'],
      ['size ladder: the ounce beats the half ounce per gram', 'pergram:rise-mankato:28', '<', 'pergram:rise-mankato:14'],
      ['Voyager owns the edible shelf', 'cat:voyager-cannabis-co:edible', '<', 'cat:rise-mankato:edible'],
      ['even Voyager dearest topical undercuts RISE median', 'catHi:voyager-cannabis-co:topical', '<', 'cat:rise-mankato:topical'],
      ['RISE carries more drinks than Voyager', 'catN:rise-mankato:beverage', '>', 'catN:voyager-cannabis-co:beverage'],
      ['the two Mankato shops are priced level on carts', 'gap:rise-mankato:voyager-cannabis-co:cartridge', '<=', 5],
      ['both Mankato shops sit over the state median on carts', 'cat:rise-mankato:cartridge', '>', 'stateCat:cartridge'],
      ['RISE sits above the state median on pre-rolls', 'cat:rise-mankato:pre-roll', '>', 'stateCat:pre-roll'],
      ['Voyager now sits level with or above the state median on pre-rolls', 'cat:voyager-cannabis-co:pre-roll', '>=', 'stateCat:pre-roll'],
      ['RISE Mankato still lists a single can at or under the state median drink price', 'catLo:rise-mankato:beverage', '<=', 'stateCat:beverage'],
      ['Voyager is the cheaper shop on pre-rolls', 'cat:voyager-cannabis-co:pre-roll', '<', 'cat:rise-mankato:pre-roll'],
      ['the two Mankato shops still overlap on almost nothing', 'overlap:rise-mankato:voyager-cannabis-co', '<', 5],
      ['RISE Mankato still the most reviewed shop south of the metro', 'reviews:rise-mankato', '>', 'reviews:minnesota-medical-solutions-rochester'],
    ],
    body: `
<p>Mankato has a state university, roughly 45,000 people, and three cannabis listings on our map. Two of them are places you can actually walk into. The price gap between those two is one of the widest we have found in any city this size, and the surprise is that it runs in opposite directions depending on what is on your list.</p>

<h2>The two shops, and the third listing</h2>
<p><strong>RISE Dispensary Mankato</strong>, 1 Sioux Rd Suite 100, (507) 405-0369, Monday through Saturday 9am to 9pm and Sunday 10am to 8pm. Medical and adult-use, part of the statewide RISE chain. It has {{reviews:rise-mankato|over 1,300}} Google reviews at a {{rating:rise-mankato|4.8}} average, which makes it the most reviewed dispensary anywhere south of the Twin Cities, by roughly double the next one down.</p>
<p><strong>Voyager Cannabis Co</strong>, 1889 Madison Avenue, (507) 779-7013. A microbusiness, newly licensed, {{reviews:voyager-cannabis-co|about 70}} reviews at a {{rating:voyager-cannabis-co|4.8}} average. Our data lists its hours as check website, which is our way of saying they move around, so call before you drive over.</p>
<p>There is a third entry on our <a href="/mankato-cannabis-dispensaries/">Mankato dispensary page</a>, Crafty Canna Mist LLC on Sioux Road. It shares Voyager's phone number and website, so it reads as the same operation under its license name rather than a third storefront. Shop Mankato as a two shop town.</p>

<h2>Flower: a {{gapEighth:rise-mankato:voyager-cannabis-co|$15}} gap on the same unit</h2>
<p>This is the headline. The eighths we have on file at RISE Mankato run a median of {{eighth:rise-mankato|$40}} across {{eighthN:rise-mankato|48}} listings, from {{eighthLo:rise-mankato|$22}} up to {{eighthHi:rise-mankato|$65}}. Voyager's eighths sit at a median of {{eighth:voyager-cannabis-co|$55}}, from {{eighthLo:voyager-cannabis-co|$30}} up to {{eighthHi:voyager-cannabis-co|$65}}, across {{eighthN:voyager-cannabis-co|46}} listings, which is now about as deep a shelf as RISE's, so this is two full menus being compared rather than a hunch.</p>
<p>The median eighth across the {{shopCount|146}} dispensaries we track in Minnesota is {{stateEighth|$50}}. RISE sits {{gapEighth:rise-mankato:voyager-cannabis-co|$15}} under Voyager and ten dollars under that state middle, which puts it level with the cheapest shop median anywhere in Minnesota. Voyager runs a few dollars over the market. If flower is the errand, that is not a close call. Live numbers are on <a href="/cheapest-flower-mankato/">cheapest flower in Mankato</a>.</p>

<h2>The dead rung has moved, and it is now the first step</h2>
<p>This is the most useful arithmetic on the page, and it keeps changing. At RISE the ladder runs {{size:rise-mankato:3.5|$40}} for an eighth, a median of {{size:rise-mankato:7|$80}} for a seven gram, {{size:rise-mankato:14|$150}} for a half ounce and {{size:rise-mankato:28|$275}} for a full ounce.</p>
<p>Per gram that is {{pergram:rise-mankato:3.5|$11.43}} at the eighth, {{pergram:rise-mankato:7|$11.43}} at the quarter, {{pergram:rise-mankato:14|$10.71}} at the half ounce and {{pergram:rise-mankato:28|$9.82}} at the ounce. Read the first two numbers again, because they are the same number. The quarter here costs exactly what two eighths cost, so the first step up the board now buys you nothing but a bigger jar.</p>
<p>That is the second time this ladder has grown a dead rung in three months, and it has moved. In October the half ounce was the bad one, dearer per gram than the quarter below it. A repricing fixed that, and the eighth then fell to {{size:rise-mankato:3.5|$40}}, which flattened the step above it instead. We are leaving both on the record rather than quietly deleting them, because a shop that reprices this often will do it again.</p>
<p>What that leaves is a board worth climbing only if you climb a long way. From the eighth to the ounce you save about a dollar sixty a gram, which is roughly fourteen percent, and you are carrying home eight times as much flower through furnace season to get it. This is the honest version of a volume discount: real, but much smaller than the word discount suggests, and smaller here than almost anywhere because the entry price is already at the state floor. There is not much room underneath a $40 eighth. Buy the size you will actually finish, not the size with the best per-gram number. The general version is in <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a>, and the keeping-it-fresh half is in the <a href="/blog/how-to-store-cannabis-minnesota/">storage guide</a>.</p>
<p>One warning, and we mean it. This ladder moves. The quarter here has swung between $70 and $80 inside a month, which is enough to change which step is the smart one, and the half ounce and ounce listings are thin enough that a single new jar shifts the median. Do the division on the day, with the shelf in front of you, rather than trusting this paragraph.</p>

<h2>Voyager owns the edible shelf</h2>
<p>Flip the story and Voyager wins, by more than it used to. Its edibles run a median of {{cat:voyager-cannabis-co:edible|$15}}, from {{catLo:voyager-cannabis-co:edible|$3}} to {{catHi:voyager-cannabis-co:edible|$60}}. RISE's run a median of {{cat:rise-mankato:edible|$30}}, from {{catLo:rise-mankato:edible|$7}} to {{catHi:rise-mankato:edible|$120}}. The state median is {{stateCat:edible|$21}}, so one shop in this town is well under the market on gummies and the other is well over it.</p>
<p>Topicals go the same way, and harder. Voyager's run from {{catLo:voyager-cannabis-co:topical|$5}} to {{catHi:voyager-cannabis-co:topical|$10}} against a {{cat:rise-mankato:topical|$35}} median at RISE, so the dearest balm at the microbusiness still undercuts the middle of the chain's shelf. A microbusiness making its own product can price like that and a national chain working through distribution cannot. If gummies or a balm are the reason you are going out, the trip to Madison Avenue pays for itself. Current numbers are on <a href="/cheapest-edible-mankato/">cheapest edibles in Mankato</a>, and our <a href="/blog/edibles-dosing-guide-minnesota/">edibles dosing guide</a> covers how to actually take them.</p>
<p>Drinks need a word of explanation rather than a median. RISE's drink listings come out at {{cat:rise-mankato:beverage|$18}}, which is not what a drink costs there. It is what happens when half of a {{catN:rise-mankato:beverage|six}} listing shelf is single cans and the other half is ten packs and a 500mg bottle: on an even-length list the middle value lands on the cheapest multipack rather than on a can. The single 12oz cans here are {{catLo:rise-mankato:beverage|$7}}, right on the {{stateCat:beverage|$7}} state median, and Voyager's few listings sit near the same place. So drinks are a wash on price at both, and the thing worth comparing is pack size, not the headline number. Our <a href="/blog/thc-drinks-minnesota/">THC drinks guide</a> has what to look for on the label.</p>

<h2>Carts and pre-rolls, shop by shop</h2>
<p>RISE has {{catN:rise-mankato:cartridge|99}} cartridges at a {{cat:rise-mankato:cartridge|$75}} median, against a {{stateCat:cartridge|$65}} state middle. Voyager has {{catN:voyager-cannabis-co:cartridge|22}}, spanning {{catLo:voyager-cannabis-co:cartridge|$35}} to {{catHi:voyager-cannabis-co:cartridge|$90}}. The two shops are priced level on carts as of this week, both of them over the state middle, so there is no cart bargain in this town and Voyager's shelf is thin to judge a shop on either way. Either way, ask whether it is a half or a full gram before you ask anything else, for the reasons in the <a href="/blog/vape-cartridges-minnesota/">cartridge guide</a>.</p>
<p>Pre-rolls flipped in the autumn and have now largely flipped back, which is exactly the risk we warned about here. RISE lists {{catN:rise-mankato:pre-roll|68}} of them at a median of {{cat:rise-mankato:pre-roll|$25}}, over the {{stateCat:pre-roll|$20}} median statewide. Voyager lists {{catN:voyager-cannabis-co:pre-roll|14}} at {{cat:voyager-cannabis-co:pre-roll|$20}}, which is level with the state middle and only {{gap:rise-mankato:voyager-cannabis-co:pre-roll|$5}} under the chain across town. In November that gap was more than half the price and this page said so. It is five dollars now. Voyager is still the cheaper pre-roll in Mankato, but it is a tie-breaker rather than a reason to drive, and a shelf of fourteen listings is exactly the kind that moves overnight. What you are actually buying is in the <a href="/blog/pre-rolls-minnesota/">pre-roll guide</a>.</p>

<h2>You basically cannot price match item for item</h2>
<p>One honest limit on all of this. Across every product we track, these two shops overlap on {{overlap:rise-mankato:voyager-cannabis-co|two}} items. That is up from none at all and it is still effectively nothing, so you cannot walk in with a screenshot from the other menu and ask them to match it, the way you can with two metro independents carrying the same Grasslandz gummies.</p>
<p>That is why the numbers above are medians by category rather than product by product. It also tells you something real: these two are not competing on price so much as stocking different shelves in the same town.</p>

<h2>If you are willing to drive</h2>
<p>Eleven miles north on 169, <a href="/st-peter-cannabis-dispensaries/">St. Peter</a> has Healing Harvest, {{reviews:healing-harvest|185}} reviews at a {{rating:healing-harvest|4.9}} average. Twenty five miles west, <a href="/new-ulm-cannabis-dispensaries/">New Ulm</a> has 4 North. Neither moves the math much on its own.</p>
<p>Forty six miles east is <a href="/albert-lea-cannabis-dispensaries/">Albert Lea</a>, which has six dispensaries serving 18,000 people and all the price pressure that comes with it. We wrote that town up in the <a href="/blog/albert-lea-dispensaries-minnesota/">Albert Lea guide</a>. If you are making a real trip of it, that is where the competition actually lives.</p>

<h2>The short version</h2>
<p>Flower at RISE, where the eighth is as cheap as anything in Minnesota. Edibles and topicals at Voyager, and those are not close. Pre-rolls at Voyager too, but by five dollars now rather than half the price. Call Voyager about hours before you drive over. At RISE, skip the quarter: it costs exactly what two eighths cost, so either stay at the eighth or go to the half ounce. Prices move constantly, so look at the <a href="/mankato-cannabis-dispensaries/">Mankato page</a> the morning you go, and the <a href="/tax-calculator/">tax calculator</a> for the real out the door number.</p>
`,
    related: [
      { href: '/mankato-cannabis-dispensaries/', label: 'Mankato dispensaries' },
      { href: '/cheapest-flower-mankato/', label: 'Cheapest flower in Mankato' },
      { href: '/blog/albert-lea-dispensaries-minnesota/', label: 'Albert Lea guide' },
    ],
  },

  {
    slug: 'blaine-dispensaries-minnesota',
    title: 'Blaine dispensaries: three shops, and the cheapest ounce in Minnesota',
    dek: 'Three licensed shops, one of them running an ounce that ties for the cheapest in Minnesota. The other two publish nothing we can read right now, so here is what we can actually stand behind and what you need to call and ask.',
    date: '2026-11-02',
    updated: '2026-11-02',
    category: 'Buying smart',
    read: 7,
    claims: [
      ['Green Goods Blaine now sits level with or over the state median eighth', 'eighth:green-goods-blaine', '>=', 'stateEighth'],
      ['the ounce here still ties for the cheapest in the state', 'size:green-goods-blaine:28', '==', 'stateCheapestSize:28'],
      ['Green Goods ounce ladder still descends per gram', 'pergram:green-goods-blaine:28', '<', 'pergram:green-goods-blaine:14'],
      ['Green Goods Blaine edibles run over the state median', 'cat:green-goods-blaine:edible', '>', 'stateCat:edible'],
      ['Green Goods Blaine tinctures run over the state median', 'cat:green-goods-blaine:tincture', '>', 'stateCat:tincture'],
      ['Green Goods Blaine tinctures are no longer double the market', 'cat:green-goods-blaine:tincture', '<', 80],
      ['Green Goods Blaine carts sit level with the state median, not well over it', 'cat:green-goods-blaine:cartridge', '<=', 70],
      ['Green Goods Blaine concentrates sit at or under the state median', 'cat:green-goods-blaine:concentrate', '<=', 'stateCat:concentrate'],
      ['Green Goods still barely stocks drinks', 'catN:green-goods-blaine:beverage', '<', 5],
      ['Loon Leaf is still the best rated shop in Blaine', 'rating:loon-leaf', '>', 'rating:lucid-leaf-2'],
      ['Green Goods still has the most reviews in town', 'reviews:green-goods-blaine', '>', 'reviews:loon-leaf'],
    ],
    body: `
<p>Blaine has three licensed dispensaries, which is more than most suburbs its size. One of them publishes a deep menu we can read every day. The other two publish nothing we can read at all right now, and one of those two was readable as recently as a few weeks ago.</p>
<p>So this guide is shorter than it was in the autumn, on purpose. We have pulled every price we used to quote for Blaine Dispensary, because its menu has gone dark again and quoting a shop's last known prices as though they were today's is the one thing this site is not willing to do. What is left is one shop we can stand behind completely, two phone numbers, and a genuinely good reason to live up here if you buy flower in bulk.</p>

<h2>The three shops</h2>
<p><strong>Green Goods Blaine</strong>, 672 County Highway 10, (763) 400-4777, 10am to 8pm. Medical and adult-use, part of the eight location Green Goods chain. It has {{reviews:green-goods-blaine|around 940}} Google reviews at a {{rating:green-goods-blaine|4.4}} average, the most reviews and the lowest rating of the three, which usually just means it has been open the longest. Deepest menu in town at {{listings:green-goods-blaine|close to 200}} priced listings.</p>
<p><strong>Blaine Dispensary</strong>, 1536 NE 125th Avenue, (763) 703-4202, 10am to 9pm, {{reviews:lucid-leaf-2|about 90}} reviews at a {{rating:lucid-leaf-2|4.8}} average. Independent, online ordering, and open latest in town, which on a weeknight is the most useful thing about it. Its menu went dark in the autumn, came back for a few weeks, and has gone dark again, so we have no prices for it today. It is well liked and it is open late. Call it.</p>
<p><strong>Loon Leaf</strong>, 8700 University Ave NE, (763) 215-8828, 10am to 6pm, {{reviews:loon-leaf|about 140}} reviews at a {{rating:loon-leaf|4.9}} average. Best rated shop in Blaine and the one we have never been able to price. It closes at six, earlier than anywhere else in town, so it is the easiest one to accidentally drive to after work and find shut.</p>
<p>Geography matters. Green Goods and Loon Leaf are less than a mile apart on the west side near Highway 10. Blaine Dispensary is about six miles east. All three are on our <a href="/blaine-cannabis-dispensaries/">Blaine dispensary page</a>.</p>

<h2>Flower: the eighth here is no longer the bargain</h2>
<p>Green Goods runs a median eighth of {{eighth:green-goods-blaine|$50}} across {{eighthN:green-goods-blaine|18}} listings, against a statewide median eighth of {{stateEighth|$50}}. When we first wrote this guide that number was $41.89 and a genuine discount. It is now level with the market, so the eighth is not the reason to shop here. The reason is further up the board, and we would rather update this paragraph than leave a discount on the page that the shelf stopped offering.</p>
<p>We cannot tell you today whether either of the other two shops in town beats it, and we are not going to guess from an old menu. Live numbers are on <a href="/cheapest-flower-blaine/">cheapest flower in Blaine</a>, and the reason not to shop by the THC number on the label is in <a href="/blog/thc-percentage-myth-minnesota/">the THC percentage myth</a>.</p>

<h2>The cheapest ounce in the state is sitting in Blaine</h2>
<p>This is the find, and it has held steady all autumn while everything else in this guide moved. Green Goods Blaine's size ladder runs {{size:green-goods-blaine:3.5|$41.89}} for an eighth, {{size:green-goods-blaine:7|$70}} for a seven gram, {{size:green-goods-blaine:14|$120}} for a half ounce and {{size:green-goods-blaine:28|$220}} for a full ounce.</p>
<p>Per gram that is {{pergram:green-goods-blaine:3.5|$14.29}}, then {{pergram:green-goods-blaine:7|$10.00}}, then {{pergram:green-goods-blaine:14|$8.57}}, then {{pergram:green-goods-blaine:28|$7.86}}. That last number ties for the lowest ounce price at any dispensary in Minnesota we can price, across every shop with enough ounce listings to measure. Buying one ounce instead of eight separate eighths cuts nearly half off what you pay per gram, which is a steeper volume discount than most Minnesota shops offer at any size. Because the eighth here went up while the ounce held, that gap is wider now than it was in the autumn, not narrower.</p>
<p>One honest asterisk. Green Goods charges the same {{size:green-goods-blaine:28|$220}} at all eight of its Minnesota locations, so this is a chain price rather than a Blaine price. Nobody should drive across the metro for it. The point is that if you already live up here, the cheapest flower in the state by volume is a few minutes away.</p>
<p>Only buy the ounce if you will actually get through it, which means reading the <a href="/blog/how-to-store-cannabis-minnesota/">storage guide</a> first, especially heading into furnace season.</p>

<h2>What else is worth buying there, shelf by shelf</h2>
<p>A chain is never cheap across the board, and this one is a clean example. Same store, same sign, same day, and the shelves land all over the market.</p>
<ul>
  <li><strong>Pre-rolls: yes.</strong> {{catN:green-goods-blaine:pre-roll|14}} listings at a {{cat:green-goods-blaine:pre-roll|$12}} median against {{stateCat:pre-roll|$20}} statewide. That is the best value in the store after the ounce. <a href="/blog/pre-rolls-minnesota/">The pre-roll guide</a> covers what separates a good one from a bad one.</li>
  <li><strong>Concentrates: quietly yes.</strong> {{cat:green-goods-blaine:concentrate|$65}} against {{stateCat:concentrate|$70}} statewide. It was level with the market in the autumn and has drifted under it. Thin shelf at {{catN:green-goods-blaine:concentrate|8}} listings, so check before you drive. <a href="/blog/concentrates-dabs-minnesota/">What dabs actually are</a>.</li>
  <li><strong>Cartridges: level.</strong> {{cat:green-goods-blaine:cartridge|$65}} across {{catN:green-goods-blaine:cartridge|34}} listings against a {{stateCat:cartridge|$64.97}} state median. Dead on the market, so buy one if you need one and do not cross town for it. <a href="/blog/vape-cartridges-minnesota/">The cart guide</a>.</li>
  <li><strong>Edibles: no.</strong> {{cat:green-goods-blaine:edible|$26}} across {{catN:green-goods-blaine:edible|49}} listings against {{stateCat:edible|$22.50}} statewide. Not outrageous, but you can do better a few miles away. <a href="/blog/edibles-dosing-guide-minnesota/">Start with the dosing guide</a> if edibles are new to you.</li>
  <li><strong>Tinctures: no, though it has improved.</strong> {{cat:green-goods-blaine:tincture|$59}} against {{stateCat:tincture|$49}} statewide. That shelf was running at over double the market earlier in the year and has come most of the way back, which is worth knowing if you wrote it off. Still over the middle. <a href="/blog/cannabis-tinctures-minnesota/">What tinctures are for</a>.</li>
  <li><strong>Drinks: barely a shelf.</strong> {{catN:green-goods-blaine:beverage|two}} listings we can price. If a <a href="/blog/thc-drinks-minnesota/">THC drink</a> is the errand, this is not the shop.</li>
</ul>

<h2>The two shops we cannot price, and why we say so</h2>
<p>Loon Leaf has never published anything we can read. Its {{rating:loon-leaf|4.9}} across {{reviews:loon-leaf|143}} reviews is the best rating in Blaine by a clear margin, and people do not leave that score for a shop that overcharges them, but a rating is not a price. Call them.</p>
<p>Blaine Dispensary is the harder case, because we did have its menu and now we do not. It went dark in the autumn, came back for a few weeks, and has gone again. We could have left its old numbers on this page with a note. We took them off instead, and the reason is worth stating plainly: a price with a disclaimer next to it is still a price, and people act on it. A shop that stopped publishing is a shop we cannot help you compare, and pretending otherwise would cost you a drive.</p>
<p>This is not unique to Blaine. Fewer than half the {{shopCount|146}} licensed dispensaries we track publish a menu we can read at all, and a batch of them went quiet in the middle of November for reasons on the platform side rather than anything the shops themselves did. Where that has happened, you will find a phone number here instead of a number with a dollar sign. If either shop starts publishing again, it will show up on the <a href="/blaine-cannabis-dispensaries/">Blaine page</a> within a day and in this guide the week after.</p>

<h2>Ten minutes gets you a lot more</h2>
<p>Blaine sits in the densest cluster of dispensaries outside Minneapolis. <a href="/fridley-cannabis-dispensaries/">Fridley</a> is under two miles south with two shops, <a href="/anoka-cannabis-dispensaries/">Anoka</a> is seven miles west, and <a href="/brooklyn-park-cannabis-dispensaries/">Brooklyn Park</a> is five miles southwest with Urban Green and a RISE, which we covered in the <a href="/blog/brooklyn-park-dispensaries-minnesota/">Brooklyn Park guide</a>. Mounds View and New Brighton each add one within a few miles.</p>
<p>Twenty of the dispensaries we track sit within ten miles of Blaine, so comparison shopping costs you almost nothing up here. That is where the <a href="/weed-deals-twin-cities/">deals page</a>, <a href="/open-now/">open now</a> and the <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> earn their keep, and it is the opposite of the <a href="/blog/mankato-dispensaries-minnesota/">two shop towns</a> where you take what you get.</p>

<h2>The short version</h2>
<p>Flower, pre-rolls and concentrates at Green Goods, and buy the ounce if you will genuinely finish it, because it ties for the cheapest in Minnesota. Carts there are level with the market, so buy one if you need one. Skip its edibles and tinctures and buy those at one of the twenty dispensaries within ten miles of here. Call Loon Leaf and Blaine Dispensary rather than trusting any published price for either, ours included, because we are not publishing one. Check the <a href="/blaine-cannabis-dispensaries/">Blaine page</a> the morning you go, and the <a href="/tax-calculator/">tax calculator</a> before you decide what you can afford.</p>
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
    title: 'Luverne dispensaries: four shops in a town of 5,000, and not one of them is cheap on flower',
    dek: 'Minnesota’s far southwest corner has four licensed dispensaries inside a few blocks. Three publish menus we can read, and the pattern is strange: the cheapest carts in town, a five dollar edible shelf, and flower that costs more than it does in the metro.',
    date: '2026-11-23',
    updated: '2026-11-23',
    category: 'Buying smart',
    read: 7,
    claims: [
      ['High Fidelity edible shelf still starts at or under $5', 'catLo:high-fidelity:edible', '<=', 5],
      ['High Fidelity still lists a deep edible shelf', 'catN:high-fidelity:edible', '>=', 20],
      ['Coastless is the cheapest of the three on eighths', 'eighth:high-fidelity', '>', 'eighth:coastless'],
      ['Flower Shop is no dearer than High Fidelity on eighths', 'eighth:the-flower-shop-mn-llc', '<=', 'eighth:high-fidelity'],
      ['the Luverne ounce costs well over the cheapest in the state', 'size:the-flower-shop-mn-llc:28', '>', 'stateCheapestSize:28'],
      ['Flower Shop size ladder still pays per gram', 'pergram:the-flower-shop-mn-llc:28', '<', 'pergram:the-flower-shop-mn-llc:3.5'],
      ['Flower Shop has the deepest menu in town', 'listings:the-flower-shop-mn-llc', '>', 'listings:high-fidelity'],
      ['High Fidelity is cheapest in town on carts', 'cat:high-fidelity:cartridge', '<', 'cat:coastless:cartridge'],
      ['High Fidelity carts beat the state median', 'cat:high-fidelity:cartridge', '<', 'stateCat:cartridge'],
      ['High Fidelity drinks sit under the state middle', 'cat:high-fidelity:beverage', '<', 'stateCat:beverage'],
      ['Coastless is at or under High Fidelity on concentrates', 'cat:coastless:concentrate', '<=', 'cat:high-fidelity:concentrate'],
      ['Coastless concentrates beat the state median', 'cat:coastless:concentrate', '<', 'stateCat:concentrate'],
      ['High Fidelity concentrates now run over the state median', 'cat:high-fidelity:concentrate', '>', 'stateCat:concentrate'],
      ['Coastless undercuts High Fidelity on concentrates by at least ten dollars', 'gap:coastless:high-fidelity:concentrate', '>=', 10],
      ['High Fidelity and The Flower Shop still match on pre-rolls', 'cat:high-fidelity:pre-roll', '==', 'cat:the-flower-shop-mn-llc:pre-roll'],
      ['Coastless still the dearest in town on pre-rolls', 'cat:coastless:pre-roll', '>', 'cat:high-fidelity:pre-roll'],
    ],
    body: `
<p>Luverne sits in the far southwest corner of Minnesota, about half an hour east of Sioux Falls on I-90, with fewer than 5,000 people in it. It has four licensed cannabis dispensaries. That is more than Mankato, more than Rochester, and the same number as Rochester and Winona put together.</p>
<p>Three of the four publish menus we can read, and they are genuinely different shops rather than three versions of the same one. One of them runs a five dollar edible shelf that is hard to beat anywhere outstate. None of them is anywhere near the cheapest on flower. Knowing which is which is worth a few minutes before you park.</p>

<h2>The four shops</h2>
<p><strong>High Fidelity</strong>, 206 W Main St, (507) 220-5712, 10am to 9pm. {{reviews:high-fidelity|around 120}} Google reviews at a {{rating:high-fidelity|4.8}} average, with {{listings:high-fidelity|about 150}} priced listings.</p>
<p><strong>Coastless</strong>, 1202 South Kniss Avenue, (507) 935-4030, 10am to 9pm. {{reviews:coastless|about 130}} reviews at a {{rating:coastless|4.8}} average and {{listings:coastless|roughly 120}} listings. Kniss Avenue is Highway 75, so this one is the easy in and out if you are passing through.</p>
<p><strong>The Flower Shop MN</strong>, 706 S Kniss Avenue, (507) 283-7870, 10am to 9pm. {{reviews:the-flower-shop-mn-llc|about 110}} reviews at a {{rating:the-flower-shop-mn-llc|4.7}} average and {{listings:the-flower-shop-mn-llc|well over 200}} priced listings, which is the deepest menu in town by a wide margin.</p>
<p><strong>Green Grass</strong>, 206 W Main Street, (507) 283-4220. Licensed, and that is about all we can tell you. It publishes nothing we can price and has a single Google review, and its address is the same one High Fidelity uses, which usually means a shared building or a license in transition. Call before you count on it.</p>
<p>All three readable shops close at nine, which is late for a town this size and a real convenience if you are driving in from out of county. Live hours are on our <a href="/luverne-cannabis-dispensaries/">Luverne dispensary page</a> and <a href="/open-now/">open now</a>.</p>

<h2>The cheap end of the edible shelf is genuinely cheap</h2>
<p>High Fidelity lists {{catN:high-fidelity:edible|more than forty}} edibles, running from {{catLo:high-fidelity:edible|$5}} at the bottom up to {{catHi:high-fidelity:edible|$55}} at the top. A large block of that shelf sits right on the floor: low dose gummies and single servings at five dollars apiece, against a statewide median edible of {{stateCat:edible|$20}}. If you want to try something without putting twenty dollars behind it, that is the cheapest entry point we have found outstate.</p>
<p>One caveat, and it belongs to us rather than to the shop. High Fidelity's menu reaches us in pieces. Most days the only shelf that comes through is the edibles, and the rest of the store arrives in a full sweep every week or two. The five dollar end we see every single day and trust completely. Any median we print for this shop can shift depending on how much of the store was visible that morning, so treat the middle of its range as a direction and not a quote. The number you should actually shop on is the live one on <a href="/cheapest-edible-luverne/">cheapest edibles in Luverne</a>.</p>
<p>The other two shops are steadier to quote. The Flower Shop sits at a {{cat:the-flower-shop-mn-llc:edible|$16}} median and Coastless at {{cat:coastless:edible|$20}}, which is exactly the state middle. If you have not bought edibles before, read <a href="/blog/edibles-dosing-guide-minnesota/">the dosing guide</a> first. A five dollar gummy is only a bargain if you take the right amount of it.</p>

<h2>Flower is where Luverne stops being a bargain</h2>
<p>Nobody here is cheap on flower. Coastless runs a median eighth of {{eighth:coastless|$45}}, and both The Flower Shop and High Fidelity sit at {{eighth:high-fidelity|$50}}. The state median eighth is {{stateEighth|$50}}, so one shop in town comes in five dollars under the middle of the market and the other two sit exactly on it. For flower, Coastless is the answer and it is not a close call.</p>
<p>Buying bigger is the one flower move that pays here, and only one shop lets you make it. The Flower Shop is the only dispensary in town with a full size ladder: {{size:the-flower-shop-mn-llc:3.5|$50}} for an eighth, {{size:the-flower-shop-mn-llc:7|$85}} for a quarter, {{size:the-flower-shop-mn-llc:14|$165}} for a half ounce and {{size:the-flower-shop-mn-llc:28|$300}} for an ounce. Per gram that is {{pergram:the-flower-shop-mn-llc:3.5|$14.29}}, then {{pergram:the-flower-shop-mn-llc:7|$12.14}}, then {{pergram:the-flower-shop-mn-llc:14|$11.79}}, then {{pergram:the-flower-shop-mn-llc:28|$10.71}}. Every step up genuinely pays, which is more than a lot of Minnesota shops offer.</p>
<p>It is also an expensive ounce. The cheapest ounce at any dispensary in Minnesota we can price is {{stateCheapestSize:28|$220}}, so Luverne's best ounce costs most of a hundred dollars more than the state's best. There is no fix for that from here. The nearest Minnesota dispensary of any kind is in Pipestone, 24 miles north, and it publishes no prices either. The nearest shop with a menu we can read is about 85 miles away. Isolation is the whole explanation for the flower pricing, and it is worth understanding rather than resenting. Live numbers are on <a href="/cheapest-flower-luverne/">cheapest flower in Luverne</a>.</p>

<h2>Then the shops swap places again</h2>
<p>On most of what is not flower, the ranking changes shop by shop, which is the real argument for not just defaulting to whichever one you drove past.</p>
<ul>
  <li><strong>Cartridges:</strong> High Fidelity, and by a clear margin. {{catN:high-fidelity:cartridge|Twenty odd}} listings at a {{cat:high-fidelity:cartridge|$60}} median, against Coastless at {{cat:coastless:cartridge|$70}} and The Flower Shop at {{cat:the-flower-shop-mn-llc:cartridge|$75}}. The state median is {{stateCat:cartridge|$65}}, so one shop here sits under the market and two sit over it.</li>
  <li><strong>Drinks:</strong> High Fidelity again, {{catN:high-fidelity:beverage|thirteen}} listings at {{cat:high-fidelity:beverage|$5}} against a {{stateCat:beverage|$7}} state middle. The Flower Shop carries the deepest drinks shelf in town at {{catN:the-flower-shop-mn-llc:beverage|25}} listings, but prices them at {{cat:the-flower-shop-mn-llc:beverage|$8}}.</li>
  <li><strong>Concentrates: Coastless, and it is no longer close.</strong> Coastless lists {{catN:coastless:concentrate|24}} at {{cat:coastless:concentrate|$55}}, under the {{stateCat:concentrate|$65}} state median, while High Fidelity has moved up to {{cat:high-fidelity:concentrate|$75}}, over it. These two were priced level on this shelf a fortnight ago and are now {{gap:coastless:high-fidelity:concentrate|$20}} apart, which is the fastest reversal in this guide.</li>
  <li><strong>Pre-rolls:</strong> High Fidelity and The Flower Shop both land at {{cat:high-fidelity:pre-roll|$16}}, a dollar under the {{stateCat:pre-roll|$17}} state median. Coastless is the outlier at {{cat:coastless:pre-roll|$24}}, which makes it the one shelf where it is clearly the wrong stop.</li>
  <li><strong>Tinctures and topicals:</strong> Thin everywhere. The Flower Shop is the only shop in town with enough tinctures for us to put a median on, at {{cat:the-flower-shop-mn-llc:tincture|$50}}. Topicals we cannot price at any of the three. Call rather than drive.</li>
</ul>
<p>What you are actually buying in each of those is in the <a href="/blog/vape-cartridges-minnesota/">cartridge guide</a>, <a href="/blog/thc-drinks-minnesota/">the drinks guide</a>, <a href="/blog/concentrates-dabs-minnesota/">concentrates explained</a> and <a href="/blog/pre-rolls-minnesota/">the pre-roll guide</a>.</p>

<h2>If you are coming from across the border</h2>
<p>A good share of why a town this size supports four dispensaries is that it sits half an hour from Sioux Falls on the interstate, and South Dakota has no adult-use market. So we will say the unglamorous part plainly: buying legally in Minnesota is straightforward, and carrying it back across a state line is a separate problem that Minnesota law cannot help you with. We wrote up what actually applies in <a href="/blog/traveling-with-cannabis-minnesota/">traveling with cannabis</a>, and the Minnesota rules themselves are on <a href="/minnesota-cannabis-laws/">the laws page</a>.</p>
<p>If you are shopping Luverne as a visitor rather than a local, the <a href="/blog/first-time-dispensary-guide-minnesota/">first time guide</a> covers the ID and the counter conversation, and the <a href="/tax-calculator/">tax calculator</a> tells you what the shelf price actually becomes.</p>

<h2>The short version</h2>
<p>Carts and drinks at High Fidelity, plus the five dollar edible shelf, which is the cheapest entry point we have found outstate. Eighths and concentrates at Coastless, which has taken a clear lead on concentrates since this guide first ran. Anything bigger than an eighth at The Flower Shop, the only shop in town selling flower by the quarter, half and ounce, and the deepest menu in Luverne besides. Nobody in Luverne is cheap on flower and the ounce here costs real money, so if you are driving through on I-90 anyway, that is the purchase to make somewhere else. Call Green Grass rather than trusting any price for it, ours included. Check the <a href="/luverne-cannabis-dispensaries/">Luverne page</a> the morning you go.</p>
`,
    related: [
      { href: '/luverne-cannabis-dispensaries/', label: 'Luverne dispensaries' },
      { href: '/cheapest-edible-luverne/', label: 'Cheapest edibles in Luverne' },
      { href: '/cheapest-flower-luverne/', label: 'Cheapest flower in Luverne' },
    ],
  },

  {
    slug: 'st-cloud-dispensaries-minnesota',
    title: 'St. Cloud dispensaries: two shops at one address, and the cheap shelves are 20 miles out of town',
    dek: 'Minnesota’s third largest metro has two licensed dispensaries sharing a street address, and only one of them publishes a price. Here is what it is good at, what it badly is not, and which drive actually pays.',
    date: '2026-11-30',
    updated: '2026-11-30',
    category: 'Buying smart',
    read: 7,
    claims: [
      ['the shop with no menu has more reviews than the one with a menu', 'reviews:waabigwan-mashkiki-saint-cloud', '>', 'reviews:leafline-labs-st-cloud'],
      ['RISE St. Cloud flower sits at or under the state median eighth', 'eighth:leafline-labs-st-cloud', '<=', 'stateEighth'],
      ['RISE St. Cloud still lists a single can at or under the state median drink price', 'catLo:leafline-labs-st-cloud:beverage', '<=', 'stateCat:beverage'],
      ['RISE St. Cloud is not the cheapest eighth in the state', 'eighth:leafline-labs-st-cloud', '>', 'stateCheapestSize:3.5'],
      ['the size ladder pays at every step: quarter beats eighth', 'pergram:leafline-labs-st-cloud:7', '<', 'pergram:leafline-labs-st-cloud:3.5'],
      ['the size ladder pays at every step: half ounce beats quarter', 'pergram:leafline-labs-st-cloud:14', '<', 'pergram:leafline-labs-st-cloud:7'],
      ['the size ladder pays at every step: ounce beats half ounce', 'pergram:leafline-labs-st-cloud:28', '<', 'pergram:leafline-labs-st-cloud:14'],
      ['RISE St. Cloud runs over the state median on edibles', 'cat:leafline-labs-st-cloud:edible', '>', 'stateCat:edible'],
      ['RISE St. Cloud runs over the state median on pre-rolls', 'cat:leafline-labs-st-cloud:pre-roll', '>', 'stateCat:pre-roll'],
      ['tinctures are the one non-flower shelf that beats the market here', 'cat:leafline-labs-st-cloud:tincture', '<', 'stateCat:tincture'],
      ['Becker is cheaper than St. Cloud on edibles', 'cat:great-cannabis-llc:edible', '<', 'cat:leafline-labs-st-cloud:edible'],
      ['Becker carries a deeper edible shelf than St. Cloud', 'catN:great-cannabis-llc:edible', '>', 'catN:leafline-labs-st-cloud:edible'],
      ['St. Cloud carts run over the state median', 'cat:leafline-labs-st-cloud:cartridge', '>', 'stateCat:cartridge'],
      ['Becker carts run over the state median', 'cat:great-cannabis-llc:cartridge', '>', 'stateCat:cartridge'],
      ['Monticello carts sit at or over the state median', 'cat:altitude-dispensary:cartridge', '>=', 'stateCat:cartridge'],
      ['St. Michael carts run over the state median', 'cat:the-cannabis-co:cartridge', '>', 'stateCat:cartridge'],
      ['Monticello flower costs more than St. Cloud flower', 'eighth:altitude-dispensary', '>', 'eighth:leafline-labs-st-cloud'],
      ['St. Michael flower costs more than St. Cloud flower', 'eighth:the-cannabis-co', '>', 'eighth:leafline-labs-st-cloud'],
      ['St. Michael drinks sit under the state middle', 'cat:the-cannabis-co:beverage', '<', 'stateCat:beverage'],
    ],
    body: `
<p>St. Cloud anchors the third largest metro area in Minnesota and it has two licensed dispensaries. Both of them list the same street address. Only one publishes prices we can read.</p>
<p>That makes it one of the thinnest cities to shop at its size, and the honest answer for most of what you might want is that it is 20 to 35 miles south of here. But there is one thing the shop in town does genuinely well, and it is not the thing most people would guess.</p>

<h2>The two shops in town</h2>
<p><strong>RISE Dispensary St. Cloud</strong>, 141 33rd Avenue South, (320) 443-6250, 10am to 8pm. {{reviews:leafline-labs-st-cloud|around 580}} Google reviews at a {{rating:leafline-labs-st-cloud|4.9}} average, which is the best rating of any shop in this guide, across {{listings:leafline-labs-st-cloud|roughly 250}} priced listings. One of eight RISE locations in Minnesota.</p>
<p><strong>Waabigwan Mashkiki St. Cloud</strong>, 141 33rd Ave S, (320) 204-1555, 10am to 8pm. {{reviews:waabigwan-mashkiki-saint-cloud|nearly 1,000}} reviews at a {{rating:waabigwan-mashkiki-saint-cloud|4.7}} average. It is a tribally operated shop, and it is comfortably the most reviewed dispensary in St. Cloud, with well over half again as many reviews as the RISE. It publishes no menu we can price, so we are not going to invent one.</p>
<p>Two licensed shops listing one address is unusual and we are not going to pretend to know exactly why. It generally means a shared building or a license in transition. The practical consequence is simple: both map pins land in the same parking lot, so if you specifically want the tribal shop, call the number above rather than trusting the pin. Both are on our <a href="/st-cloud-cannabis-dispensaries/">St. Cloud dispensary page</a>.</p>

<h2>Flower: ordinary on an eighth, good if you buy bigger</h2>
<p>RISE St. Cloud runs a median eighth of {{eighth:leafline-labs-st-cloud|$48}} against a {{stateEighth|$50}} state median. That is the market exactly, and it is worth saying plainly: buying a single eighth here saves you nothing. The cheapest median eighth in Minnesota is {{stateCheapestSize:3.5|$40}}, and more than one shop is sitting on that number, so there is real money being left on the table if an eighth at a time is how you buy.</p>
<p>Where this shop earns its keep is the size ladder, and this is the part worth knowing. An eighth at {{size:leafline-labs-st-cloud:3.5|$48}} works out to {{pergram:leafline-labs-st-cloud:3.5|$13.71}} a gram. A quarter at {{size:leafline-labs-st-cloud:7|$80}} is {{pergram:leafline-labs-st-cloud:7|$11.43}}. A half ounce at {{size:leafline-labs-st-cloud:14|$150}} is {{pergram:leafline-labs-st-cloud:14|$10.71}}. An ounce at {{size:leafline-labs-st-cloud:28|$275}} is {{pergram:leafline-labs-st-cloud:28|$9.82}}.</p>
<p>Every step up pays, and the whole ladder takes nearly a third off the per gram price between the eighth and the ounce. Plenty of Minnesota shops flatten out after the quarter or never publish the bigger sizes at all, so a ladder that keeps descending is worth more than a couple of dollars off a single eighth. The catch is the obvious one: only buy the ounce if you will actually finish it, which means reading <a href="/blog/how-to-store-cannabis-minnesota/">the storage guide</a> first, and that goes double once the furnace is running. Live numbers are on <a href="/cheapest-flower-st-cloud/">cheapest flower in St. Cloud</a>.</p>

<h2>Where the shop in town stops being worth it</h2>
<p>The same store loses most of the rest of the building, and on one shelf it loses badly.</p>
<ul>
  <li><strong>Pre-rolls:</strong> {{cat:leafline-labs-st-cloud:pre-roll|$25}} median across {{catN:leafline-labs-st-cloud:pre-roll|over seventy}} listings, against {{stateCat:pre-roll|$17}} statewide. This is the widest miss in the store, and it is not a coincidence that the deepest shelf in the shop is also the one priced furthest over the market. If you buy pre-rolls by the handful, buy them literally anywhere else. <a href="/blog/pre-rolls-minnesota/">The pre-roll guide</a> explains what the extra is supposed to be paying for.</li>
  <li><strong>Edibles:</strong> {{cat:leafline-labs-st-cloud:edible|$25}} median across {{catN:leafline-labs-st-cloud:edible|about fifty}} listings, against {{stateCat:edible|$20}} statewide. A couple of dollars over the middle of the market on the shelf most people actually buy from.</li>
  <li><strong>Carts:</strong> {{cat:leafline-labs-st-cloud:cartridge|$75}} median across {{catN:leafline-labs-st-cloud:cartridge|nearly fifty}} listings, against {{stateCat:cartridge|$65}} statewide. This is the second widest miss in the store, and driving does not fix it: Becker runs {{cat:great-cannabis-llc:cartridge|$74.99}} and St. Michael {{cat:the-cannabis-co:cartridge|$72}}, both well over the state middle, and Monticello is merely level with it at {{cat:altitude-dispensary:cartridge|$65}}. So there is no cart bargain anywhere in this corridor, only degrees of paying over the odds, which is worth knowing before you drive for one. <a href="/blog/vape-cartridges-minnesota/">The cart guide</a> covers what to look at instead of price.</li>
  <li><strong>Drinks:</strong> {{catN:leafline-labs-st-cloud:beverage|six}} listings, and this one needs explaining because the shelf median lies. A single can runs {{catLo:leafline-labs-st-cloud:beverage|$7}}, right at the {{stateCat:beverage|$7}} state middle. The rest of what is on the shelf is ten packs and one 500mg bottle, so the middle of this particular list sits well above what a can actually costs. Fair price if you want one drink, almost nothing to choose from if you want a specific one.</li>
  <li><strong>Tinctures:</strong> {{cat:leafline-labs-st-cloud:tincture|$35}} median against {{stateCat:tincture|$44}} statewide. This is the one non-flower shelf here that genuinely beats the market, and almost nobody thinks to look at it. See <a href="/blog/cannabis-tinctures-minnesota/">the tincture guide</a>.</li>
</ul>

<h2>The three shops worth the drive</h2>
<p>St. Cloud sits at the top of a corridor running southeast toward the metro, and the next three dispensaries down it are all inside 35 miles. Each one beats the hometown shop at something specific.</p>
<p><strong>Great Cannabis</strong>, 14275 Bank Street in Becker, (763) 261-5286, 11am to 8pm, about 19 miles southeast. This is the edible stop and it is not close. {{catN:great-cannabis-llc:edible|Over a hundred}} edible listings at a {{cat:great-cannabis-llc:edible|$14.99}} median, which is a deeper shelf and a better price than St. Cloud and sits under the state middle besides. Skip its carts, which run {{cat:great-cannabis-llc:cartridge|$69.99}} against a {{stateCat:cartridge|$65}} state median, though as the cart section below says, that is true of every shop in this corridor. Live numbers on the <a href="/becker-cannabis-dispensaries/">Becker page</a>.</p>
<p><strong>Altitude Dispensary</strong>, 220 Sandberg Rd in Monticello, (612) 368-7103, about 25 miles southeast. Do not come here for flower: {{eighth:altitude-dispensary|$55}} an eighth and {{size:altitude-dispensary:28|$336}} an ounce, which is well over both the state median and the shop back home. Its edibles at {{cat:altitude-dispensary:edible|$15}} are worth a stop if you are already passing. The thing that will actually bite you is the hours. It closes at 6pm, so an after work run from St. Cloud does not work. <a href="/monticello-cannabis-dispensaries/">Monticello page</a>.</p>
<p><strong>The Cannabis Co.</strong>, 12246 NE 42nd Street in St. Michael, (763) 267-7834, about 35 miles southeast. The drinks stop, with {{catN:the-cannabis-co:beverage|about fifty}} beverage listings at a {{cat:the-cannabis-co:beverage|$6}} median, under the {{stateCat:beverage|$7}} state middle and the deepest drinks shelf in the corridor. Also shuts at 6pm, and its flower runs {{eighth:the-cannabis-co|$55}}, so go for the cooler and nothing else. See <a href="/blog/thc-drinks-minnesota/">the drinks guide</a>.</p>
<p>The pattern is tidy enough to remember: flower in St. Cloud if you are buying by the quarter or bigger, edibles in Becker, drinks in St. Michael, and Monticello only if you happen to be there. Two of the three close at six, which is the single most useful line in this guide. Check <a href="/open-now/">open now</a> before you commit to the drive.</p>

<h2>What this corridor teaches about chain pricing</h2>
<p>St. Cloud is a clean example of something we keep running into. One store here sits exactly on the state median for an eighth of flower and five dollars over it on pre-rolls, in the same building, under the same sign, on the same day. A chain is not cheap or expensive. It is cheap on whatever its statewide price list decided to be cheap on, and nothing about the storefront tells you which shelves those are.</p>
<p>Which is the whole argument for checking before you go instead of picking a shop and trusting it. The <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a>, the <a href="/weed-deals-twin-cities/">deals page</a> and the <a href="/price-spread-index/">price spread index</a> exist for exactly this, and the broader version is in <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a>. The same split shows up in the <a href="/blog/luverne-dispensaries-minnesota/">Luverne guide</a>, where the shop with the five dollar edible shelf and the cheapest carts in town is also one of the dearest on flower.</p>

<h2>The short version</h2>
<p>Buy flower at RISE St. Cloud only if you are buying a quarter or bigger, because the size ladder pays all the way up to the ounce. Buy its tinctures, which quietly beat the state median. Do not buy its pre-rolls, which are its deepest shelf and its worst value. Drive 19 miles to Becker for edibles and 35 to St. Michael for drinks, and remember that both Monticello and St. Michael lock up at six. Call Waabigwan Mashkiki directly if you want the tribal shop, because the address will not tell the two apart. The <a href="/st-cloud-cannabis-dispensaries/">St. Cloud page</a> has live hours, and the <a href="/tax-calculator/">tax calculator</a> turns a shelf price into what you actually hand over.</p>
`,
    related: [
      { href: '/st-cloud-cannabis-dispensaries/', label: 'St. Cloud dispensaries' },
      { href: '/cheapest-flower-st-cloud/', label: 'Cheapest flower in St. Cloud' },
      { href: '/blog/luverne-dispensaries-minnesota/', label: 'Luverne guide' },
    ],
  },
  {
    slug: 'burnsville-eagan-dispensaries-minnesota',
    title: 'Burnsville, Eagan and Prior Lake dispensaries: one ring, three completely different flower ladders',
    dek: 'Six shops across the south metro, and the only thing they agree on is that nobody is cheap on everything. The ounce swings $55 between the two chains, pre-rolls swing more than two to one, and one shop charges the same per gram whether you buy an eighth or a quarter.',
    date: '2026-12-07',
    updated: '2026-12-07',
    category: 'Buying smart',
    read: 7,
    claims: [
      ['Burnsville sits level with or just over the state median eighth', 'eighth:green-goods-burnsville', '>=', 'stateEighth'],
      ['Eagan beats the state median eighth', 'eighth:leafline-labs-eagan', '<', 'stateEighth'],
      ['Eagan is at or under Burnsville on the eighth', 'eighth:leafline-labs-eagan', '<=', 'eighth:green-goods-burnsville'],
      ['Prior Lake runs over the state median eighth', 'eighth:flame-flora', '>', 'stateEighth'],
      ['the Burnsville ounce is cheaper than the Eagan ounce', 'size:green-goods-burnsville:28', '<', 'size:leafline-labs-eagan:28'],
      ['Burnsville ladder: the quarter beats the eighth', 'pergram:green-goods-burnsville:7', '<', 'pergram:green-goods-burnsville:3.5'],
      ['Burnsville ladder: the half ounce beats the quarter', 'pergram:green-goods-burnsville:14', '<', 'pergram:green-goods-burnsville:7'],
      ['Burnsville ladder: the ounce beats the half ounce', 'pergram:green-goods-burnsville:28', '<', 'pergram:green-goods-burnsville:14'],
      ['Eagan ladder descends too: the quarter beats the eighth', 'pergram:leafline-labs-eagan:7', '<', 'pergram:leafline-labs-eagan:3.5'],
      ['Eagan ladder descends too: the ounce beats the half ounce', 'pergram:leafline-labs-eagan:28', '<', 'pergram:leafline-labs-eagan:14'],
      ['Prior Lake’s quarter saves nothing per gram over its eighth', 'pergram:flame-flora:7', '>=', 'pergram:flame-flora:3.5'],
      ['Burnsville pre-rolls beat the state median', 'cat:green-goods-burnsville:pre-roll', '<', 'stateCat:pre-roll'],
      ['Lakeville pre-rolls beat the state median', 'cat:mn-thc-co-2:pre-roll', '<', 'stateCat:pre-roll'],
      ['Prior Lake pre-rolls run over the state median', 'cat:flame-flora:pre-roll', '>', 'stateCat:pre-roll'],
      ['Prior Lake is the dearest pre-roll in the ring, over Savage', 'cat:flame-flora:pre-roll', '>', 'cat:green-leaf-depot:pre-roll'],
      ['Prior Lake drinks beat the state median', 'cat:flame-flora:beverage', '<', 'stateCat:beverage'],
      ['Lakeville drinks run over the state median', 'cat:mn-thc-co-2:beverage', '>', 'stateCat:beverage'],
      ['Prior Lake edibles sit at or under the state median', 'cat:flame-flora:edible', '<=', 'stateCat:edible'],
      ['Prior Lake is cheaper than Burnsville on edibles', 'cat:flame-flora:edible', '<', 'cat:green-goods-burnsville:edible'],
      ['Prior Lake carries a deep edible shelf', 'catN:flame-flora:edible', '>=', 40],
      ['Eagan has the dearest carts in the ring, over Burnsville', 'cat:leafline-labs-eagan:cartridge', '>', 'cat:green-goods-burnsville:cartridge'],
      ['Prior Lake carts beat the state median', 'cat:flame-flora:cartridge', '<', 'stateCat:cartridge'],
      ['the independents undercut both chains on carts', 'cat:flame-flora:cartridge', '<', 'cat:green-goods-burnsville:cartridge'],
      ['Prior Lake has the cheapest edible shelf in the ring', 'cat:flame-flora:edible', '<', 'cat:mn-thc-co-2:edible'],
      ['Burnsville edibles run over the state median', 'cat:green-goods-burnsville:edible', '>', 'stateCat:edible'],
      ['Eagan tinctures beat the state median', 'cat:leafline-labs-eagan:tincture', '<', 'stateCat:tincture'],
      ['Burnsville tinctures run over the state median', 'cat:green-goods-burnsville:tincture', '>', 'stateCat:tincture'],
      ['Eagan carts run over the state median', 'cat:leafline-labs-eagan:cartridge', '>', 'stateCat:cartridge'],
      ['Burnsville carts run over the state median too', 'cat:green-goods-burnsville:cartridge', '>', 'stateCat:cartridge'],
      ['Eagan is the most reviewed shop in the ring, over Burnsville', 'reviews:leafline-labs-eagan', '>', 'reviews:green-goods-burnsville'],
    ],
    body: `
<p>The southern suburbs are the easiest part of the metro to shop badly. Eight licensed dispensaries sit inside a twenty minute arc from Burnsville to Rosemount, six of them publish enough for a real comparison, they all look about the same from the parking lot, and the gap between the best and worst buy in that arc is bigger than the gap between Minneapolis and outstate.</p>
<p>The useful way to read this ring is not shop by shop. It is to look at what each one does to the price when you buy more, because that is where the whole difference lives.</p>

<h2>The six shops with a readable menu</h2>
<ul>
  <li><strong>Green Goods Burnsville</strong>, 14334 Burnhaven Drive, (952) 856-8603. {{reviews:green-goods-burnsville|roughly 490}} Google reviews at {{rating:green-goods-burnsville|4.5}}, across {{listings:green-goods-burnsville|over 200}} priced listings. Sun to Wed 10am to 8pm, Thu to Sat 9am to 9pm.</li>
  <li><strong>RISE Dispensary Eagan</strong>, 1340 Town Centre Dr, (651) 846-9245. {{reviews:leafline-labs-eagan|nearly 1,500}} reviews at {{rating:leafline-labs-eagan|4.5}}, the most reviewed shop in the ring by a wide margin, and {{listings:leafline-labs-eagan|over 300}} priced listings, the deepest menu out here. Listed 9am to 9pm, so it opens earliest.</li>
  <li><strong>Flame &amp; Flora</strong>, 2571 Credit Union Drive in Prior Lake, (612) 491-9459. {{reviews:flame-flora|about 140}} reviews at {{rating:flame-flora|4.6}}. Mon to Thu 10am to 8pm, Fri and Sat to 10pm.</li>
  <li><strong>Legit Cannabis</strong>, 16000 Cedar Ave in Rosemount, (612) 315-5882. {{reviews:legit-cannabis|about 200}} reviews at {{rating:legit-cannabis|4.8}}, the best rating in the ring.</li>
  <li><strong>MN THC Co.</strong>, 16085 Buck Hill Rd in Lakeville, (952) 388-1036. {{reviews:mn-thc-co-2|over 160}} reviews at {{rating:mn-thc-co-2|4.7}}.</li>
  <li><strong>Green Leaf Depot</strong>, 4126 Egan Drive in Savage, (952) 388-4269. {{reviews:green-leaf-depot|about 100}} reviews at {{rating:green-leaf-depot|4.7}}, but only {{listings:green-leaf-depot|about 35}} priced listings.</li>
</ul>
<p>One honest warning about hours before you drive anywhere. For three of these six shops, the hours we hold from two different sources disagree with each other, and Legit Rosemount is the worst of it: one source lists it closing at 10pm, which would be the latest in the ring, and the other says 9pm. Check <a href="/open-now/">open now</a> or call. This is not a thing we can fix from a desk.</p>

<h2>Flower: the ladder is the whole story</h2>
<p>All three shops with a measurable flower ladder behave completely differently once you buy more than an eighth, and that is where the money actually is.</p>
<p><strong>Green Goods Burnsville</strong> runs {{eighth:green-goods-burnsville|$50}} an eighth, which is exactly the {{stateEighth|$50}} state median, so the entry price here is nothing to write home about. What happens above it is: {{size:green-goods-burnsville:7|$70}} a quarter, {{size:green-goods-burnsville:14|$120}} a half ounce, {{size:green-goods-burnsville:28|$220}} an ounce. Per gram that is {{pergram:green-goods-burnsville:3.5|$14.29}} down to {{pergram:green-goods-burnsville:28|$7.86}}, so a gram in the biggest jar costs a bit over half what it costs in the smallest. Every rung pays and nothing in this ring descends harder.</p>
<p><strong>RISE Eagan</strong> does the reverse. It starts cheaper, {{eighth:leafline-labs-eagan|$45}} an eighth, and then flattens out: {{size:leafline-labs-eagan:28|$275}} an ounce works out to {{pergram:leafline-labs-eagan:28|$9.82}} a gram. So a {{gapEighth:leafline-labs-eagan:green-goods-burnsville|five dollar}} gap on an eighth, in Eagan's favor, turns into a fifty five dollar gap on an ounce in Burnsville's. Two shops ten miles apart, and which one is cheaper depends entirely on the size of the jar you carry out. Buy eighths in Eagan. Buy anything bigger in Burnsville.</p>
<p><strong>Flame &amp; Flora in Prior Lake</strong> is the interesting one. It runs {{eighth:flame-flora|$60}} an eighth, which is over the state median and the dearest flower in the ring, and its quarter at {{size:flame-flora:7|$120}} works out to {{pergram:flame-flora:7|$17.14}} a gram against {{pergram:flame-flora:3.5|$17.14}} for the eighth. That is the same number. Buying double saves you nothing at all here, which is rare enough that it is worth saying plainly: at this shop, there is no reason to buy more than you need. Everywhere else in Minnesota, there usually is. <a href="/blog/how-to-store-cannabis-minnesota/">The storage guide</a> matters most at the shops where the ladder does pay.</p>
<p>Live numbers are on <a href="/cheapest-flower-burnsville/">cheapest flower in Burnsville</a> and <a href="/cheapest-flower-eagan/">cheapest flower in Eagan</a>.</p>

<h2>Where each shop actually wins</h2>
<p>Nobody out here is cheap across the board, and the splits are sharp.</p>
<ul>
  <li><strong>Pre-rolls: Burnsville, and it is not close.</strong> {{cat:green-goods-burnsville:pre-roll|$15}} median against {{stateCat:pre-roll|$19}} statewide, with Lakeville right behind at {{cat:mn-thc-co-2:pre-roll|$15.99}}. Prior Lake is {{cat:flame-flora:pre-roll|$32}}, over double Burnsville and the dearest in the ring. Same product category, same twenty minute drive. <a href="/blog/pre-rolls-minnesota/">The pre-roll guide</a> explains what you are and are not paying for.</li>
  <li><strong>Drinks: Prior Lake.</strong> {{cat:flame-flora:beverage|$5}} median across {{catN:flame-flora:beverage|about forty}} listings, under the {{stateCat:beverage|$7}} state middle. Lakeville runs {{cat:mn-thc-co-2:beverage|$9.99}} on a similarly deep shelf, so the two shops closest together on the map are furthest apart on the cooler. See <a href="/blog/thc-drinks-minnesota/">the drinks guide</a>.</li>
  <li><strong>Edibles: Prior Lake, but the margin has gone.</strong> {{cat:flame-flora:edible|$20}} across {{catN:flame-flora:edible|65}} listings, which is still the cheapest edible shelf in the ring and one of the two deepest, but it is now only about a dollar under the {{stateCat:edible|$21}} state median. It was well under the market in the autumn and it is not any more, which is worth saying plainly rather than leaving the old sentence standing. Burnsville matches it for choice at {{cat:green-goods-burnsville:edible|$26}}, roughly a quarter over the market, and Eagan is the dearest deep shelf out here at {{cat:leafline-labs-eagan:edible|$35}}. Start with <a href="/blog/edibles-dosing-guide-minnesota/">the dosing guide</a> if edibles are new to you.</li>
  <li><strong>Tinctures: Eagan, and almost nobody looks.</strong> {{cat:leafline-labs-eagan:tincture|$34}} against {{stateCat:tincture|$49}} statewide, while Burnsville runs {{cat:green-goods-burnsville:tincture|$94}} on the same shelf, more than double the market. That is the single widest in-ring gap on anything, and it is a bigger spread than anything the flower board does. <a href="/blog/cannabis-tinctures-minnesota/">What tinctures are for</a>.</li>
  <li><strong>Carts: neither chain, which has changed.</strong> Both big stores now sit over the {{stateCat:cartridge|$65}} state middle: Burnsville at {{cat:green-goods-burnsville:cartridge|$70}} and Eagan at {{cat:leafline-labs-eagan:cartridge|$75}} across {{catN:leafline-labs-eagan:cartridge|97}} listings, the dearest cart shelf in the ring. The cheap carts out here are at the independents, where Prior Lake, Lakeville and Rosemount all land on {{cat:flame-flora:cartridge|$60}}. Burnsville was the narrow winner on this shelf in the autumn and it is not any more. <a href="/cheapest-cartridge-prior-lake/">Cheapest carts in Prior Lake</a>, <a href="/cheapest-cartridge-burnsville/">and in Burnsville</a>.</li>
</ul>

<h2>The two shops that cannot tell you much yet</h2>
<p><strong>Green Leaf Depot in Savage</strong> has a good rating and {{listings:green-leaf-depot|about 35}} priced listings, which is a tenth of what Eagan publishes. It lists no flower we can measure at standard sizes, and what it does publish is a mixed bag: pre-rolls under the market, carts sitting exactly on it, edibles over. Nothing against the shop; there is just not enough on the page to recommend a drive.</p>
<p><strong>Aurora Cannabis MN in Prior Lake</strong> is the eighth shop in the arc and the one we have least to say about. {{listings:aurora-cannabis-prior-lake|35}} priced listings at {{rating:aurora-cannabis-prior-lake|4.4}} on {{reviews:aurora-cannabis-prior-lake|50}} reviews. Its eighth reads {{eighth:aurora-cannabis-prior-lake|$45}}, which would undercut Flame &amp; Flora across town, but it rests on three listings, so we would call and confirm rather than drive on it. Its pre-rolls are {{cat:aurora-cannabis-prior-lake:pre-roll|$32}}, matching the dearest in the ring.</p>
<p><strong>Green Box Cannabis in Lakeville</strong> publishes nothing at all, on single digit review counts. If you are in Lakeville, MN THC Co. down the road is the one with a readable menu. Both are on the <a href="/lakeville-cannabis-dispensaries/">Lakeville page</a>, and Savage is <a href="/savage-cannabis-dispensaries/">here</a>.</p>
<p>We would rather say "we cannot price this shop" than guess. That is the same call we made in <a href="/blog/st-cloud-dispensaries-minnesota/">the St. Cloud guide</a>, where the most reviewed shop in town publishes no menu at all.</p>

<h2>The short version</h2>
<p>Buy eighths in Eagan, which is five dollars under Burnsville at that size. Buy anything from a quarter upward in Burnsville, because its ladder is the only one out here that keeps paying all the way to the ounce, and its ounce undercuts Eagan's by fifty five dollars. Buy pre-rolls in Burnsville or Lakeville and never in Prior Lake. Buy drinks and edibles in Prior Lake and do not buy its flower. Buy tinctures in Eagan. Buy carts at any of the three independents rather than either chain, which is the reverse of what this page said a month ago. In Prior Lake specifically, buy only what you need, because the quarter costs exactly what two eighths cost.</p>
<p>The ring is also a clean reminder that a chain is not a price. Two large chains sit ten miles apart here, one under the state median on an eighth and the other sitting exactly on it, and the cheaper one on eighths is fifty five dollars dearer on an ounce while the other is forty nine dollars over the market on tinctures. The <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a>, the <a href="/weed-deals-twin-cities/">deals page</a> and the <a href="/price-spread-index/">price spread index</a> recompute all of this several times a day, and the broader method is in <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money at a Minnesota dispensary</a>. The <a href="/tax-calculator/">tax calculator</a> turns any of these shelf prices into what you hand over.</p>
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
    title: 'Woodbury, Oakdale and the east metro: the cheapest counter has moved again, and three shops now land on exactly ten dollars a gram',
    dek: 'East of the river there are seven licensed dispensaries and two of them publish no prices at all. Of the five that do, Oakdale has quietly taken the cheapest carts, edibles and tinctures, the chain still owns bulk flower, and every shop out here with a measurable quarter charges almost exactly ten dollars a gram for it.',
    date: '2026-12-14',
    updated: '2026-12-14',
    claims: [
      ['Oakdale has the cheapest carts out here', 'cat:terrace-high-dispensary:cartridge', '<', 'cat:my-dealer-bayport:cartridge'],
      ['Bayport carts beat the state median', 'cat:my-dealer-bayport:cartridge', '<', 'stateCat:cartridge'],
      ['Oakdale carts beat the state median', 'cat:terrace-high-dispensary:cartridge', '<', 'stateCat:cartridge'],
      ['Woodbury carts have come back under the state median', 'cat:green-goods-woodbury:cartridge', '<', 'stateCat:cartridge'],
      ['White Bear Lake carts run over the state median', 'cat:the-lakes-dispensary:cartridge', '>', 'stateCat:cartridge'],
      ['White Bear Lake is the dearest cart shelf out here', 'cat:the-lakes-dispensary:cartridge', '>', 'cat:green-goods-woodbury:cartridge'],
      ['White Bear Lake is rated at or above Woodbury', 'rating:the-lakes-dispensary', '>=', 'rating:green-goods-woodbury'],
      ['Woodbury is the most reviewed shop out here, over White Bear Lake', 'reviews:green-goods-woodbury', '>', 'reviews:the-lakes-dispensary'],
      ['Woodbury beats the state median eighth', 'eighth:green-goods-woodbury', '<', 'stateEighth'],
      ['Bayport beats the state median eighth', 'eighth:my-dealer-bayport', '<', 'stateEighth'],
      ['Bayport has fallen behind Woodbury on the eighth but stays under ten dollars off it', 'gapEighth:my-dealer-bayport:green-goods-woodbury', '<=', 10],
      ['Woodbury ladder: the quarter beats the eighth', 'pergram:green-goods-woodbury:7', '<', 'pergram:green-goods-woodbury:3.5'],
      ['Woodbury ladder: the half ounce beats the quarter', 'pergram:green-goods-woodbury:14', '<', 'pergram:green-goods-woodbury:7'],
      ['Woodbury ladder: the ounce beats the half ounce', 'pergram:green-goods-woodbury:28', '<', 'pergram:green-goods-woodbury:14'],
      ['Bayport quarter beats its eighth per gram', 'pergram:my-dealer-bayport:7', '<', 'pergram:my-dealer-bayport:3.5'],
      ['Oakdale quarter beats its eighth per gram', 'pergram:terrace-high-dispensary:7', '<', 'pergram:terrace-high-dispensary:3.5'],
      ['Oakdale and Woodbury now land on the same price per gram at the quarter', 'pergram:terrace-high-dispensary:7', '==', 'pergram:green-goods-woodbury:7'],
      ['Bayport lands on that same quarter price per gram too', 'pergram:my-dealer-bayport:7', '==', 'pergram:green-goods-woodbury:7'],
      ['Oakdale tinctures beat the state median', 'cat:terrace-high-dispensary:tincture', '<', 'stateCat:tincture'],
      ['Woodbury tinctures sit at or over the state median', 'cat:green-goods-woodbury:tincture', '>=', 'stateCat:tincture'],
      ['Bayport tinctures run over the state median', 'cat:my-dealer-bayport:tincture', '>', 'stateCat:tincture'],
      ['Oakdale edibles beat the state median', 'cat:terrace-high-dispensary:edible', '<', 'stateCat:edible'],
      ['Bayport edibles beat the state median', 'cat:my-dealer-bayport:edible', '<', 'stateCat:edible'],
      ['Oakdale has the cheapest edibles out here', 'cat:terrace-high-dispensary:edible', '<', 'cat:my-dealer-bayport:edible'],
      ['Woodbury edibles run over the state median', 'cat:green-goods-woodbury:edible', '>', 'stateCat:edible'],
      ['Bayport drinks beat the state median', 'cat:my-dealer-bayport:beverage', '<', 'stateCat:beverage'],
      ['Green Canopy has the deepest cooler out here, over Oakdale', 'catN:green-canopy-inc:beverage', '>', 'catN:terrace-high-dispensary:beverage'],
      ['Oakdale still has a deeper cooler than Bayport', 'catN:terrace-high-dispensary:beverage', '>', 'catN:my-dealer-bayport:beverage'],
      ['Green Canopy is readable again and is the second deepest menu out here', 'listings:green-canopy-inc', '>', 'listings:terrace-high-dispensary'],
      ['Woodbury pre-rolls beat the state median', 'cat:green-goods-woodbury:pre-roll', '<', 'stateCat:pre-roll'],
      ['Woodbury has the cheapest pre-rolls out here', 'cat:green-goods-woodbury:pre-roll', '<', 'cat:terrace-high-dispensary:pre-roll'],
      ['Bayport pre-rolls run over the state median', 'cat:my-dealer-bayport:pre-roll', '>', 'stateCat:pre-roll'],
      ['Oakdale pre-rolls run over the state median', 'cat:terrace-high-dispensary:pre-roll', '>', 'stateCat:pre-roll'],
      ['Bayport topicals beat the state median', 'cat:my-dealer-bayport:topical', '<', 'stateCat:topical'],
      ['Woodbury topicals sit at or over the state median', 'cat:green-goods-woodbury:topical', '>=', 'stateCat:topical'],
    ],
    category: 'Buying smart',
    read: 8,
    body: `
<p>If you live east of the river, you have been handed a worse version of the metro's cannabis map than people in Minneapolis got. Seven licensed dispensaries from Woodbury up to White Bear Lake and out to the St. Croix, and two of them publish nothing we can price. One of those two has {{reviews:legacy-cannabis|over 300}} Google reviews, so it is clearly doing business. It just is not doing it on a readable menu.</p>
<p>What is left is still worth knowing, and it keeps moving. Through the autumn the cheapest counter out here was a corner shop in a river town of three thousand people. It is now a strip-mall shop in Oakdale, which has taken the cheapest carts, the cheapest edibles and by far the cheapest tinctures east of the river. The one thing that has not moved is bulk flower, which still belongs to the chain. And a fifth menu came back this month after going quiet in November, which is the second time this year a shop out here has returned on its own.</p>

<h2>The shops you can price</h2>
<ul>
  <li><strong>Green Goods Woodbury</strong>, 803 Bielenberg Drive, (612) 260-1222. {{reviews:green-goods-woodbury|about 780}} reviews at {{rating:green-goods-woodbury|4.5}}, {{listings:green-goods-woodbury|over 200}} priced listings. Sun to Wed 10am to 8pm, Thu to Sat to 9pm.</li>
  <li><strong>Terrace High Dispensary</strong>, 6211 Upper 51st St N in Oakdale, (651) 330-0581. {{rating:terrace-high-dispensary|4.9}} stars on only {{reviews:terrace-high-dispensary|27}} reviews, so read that rating as promising rather than proven, but {{listings:terrace-high-dispensary|over 150}} priced listings, which is a real menu.</li>
  <li><strong>My Dealer</strong>, 243 3rd St N in Bayport, (651) 323-1266. {{rating:my-dealer-bayport|5.0}} stars on {{reviews:my-dealer-bayport|23}} reviews, {{listings:my-dealer-bayport|around 130}} listings. Opens at noon, which is the thing to know.</li>
  <li><strong>The Lakes Dispensary</strong>, 1599 E County Road E in White Bear Lake, (612) 469-7688. {{reviews:the-lakes-dispensary|over 700}} reviews at {{rating:the-lakes-dispensary|4.9}}, the highest rating out here that has real review volume behind it. Only {{listings:the-lakes-dispensary|about 50}} priced listings though, and no flower we can measure.</li>
  <li><strong>Green Canopy Craft Dispensary</strong>, 177 Saint Croix Trail South in Lakeland Shores, (651) 337-2661. {{reviews:green-canopy-inc|84}} reviews at {{rating:green-canopy-inc|4.6}}, and {{listings:green-canopy-inc|173}} priced listings. This menu went dark in November and we pulled its prices out of this guide at the time. <strong>It is back</strong>, and it is the second deepest menu out here, so it is in the comparisons below. Worth knowing because it is the furthest east of all of them, right on the St. Croix.</li>
</ul>
<p>Then the two we cannot price. <strong>Legacy Cannabis Woodbury</strong>, 9891 Hudson Pl, (651) 421-4088, and <strong>Silver Therapeutics</strong>, 1778 Greeley Street S in Stillwater, (651) 342-2412, have never published a readable menu. Both are licensed and well reviewed. Call them. We are not going to invent prices for a shop that has not published any.</p>

<h2>Carts: the answer has changed twice now</h2>
<p>This is the shelf that keeps making a fool of anyone who writes it down. For most of this year the cheapest cart out here was Green Goods Woodbury. In the autumn the chain went over the market and My Dealer in Bayport took the lead. Today the cheapest is <strong>Terrace High in Oakdale</strong> at {{cat:terrace-high-dispensary:cartridge|$54.99}} across {{catN:terrace-high-dispensary:cartridge|11}} listings, Bayport has slipped to {{cat:my-dealer-bayport:cartridge|$60}}, and Woodbury has come back under the state middle at {{cat:green-goods-woodbury:cartridge|$62.83}} against {{stateCat:cartridge|$65}} statewide.</p>
<p>Three different answers in three seasons, on the same four menus. We are putting all three on the record because the pattern is the useful part: this shelf moves more than any other in the east metro, so whichever shop was cheapest last time you looked is a guess rather than a fact.</p>
<p>At the top end, The Lakes in White Bear Lake runs {{cat:the-lakes-dispensary:cartridge|$70.11}}, which makes the best rated shop out here also the dearest place in the east metro to buy a cart, by about {{gap:the-lakes-dispensary:terrace-high-dispensary:cartridge|$15}} against Oakdale. A {{rating:the-lakes-dispensary|4.9}} rating is telling you about the staff and the room, and it is telling you nothing at all about the price. That has been true through every one of these reversals.</p>
<p>Live numbers on <a href="/cheapest-cartridge-oakdale/">Oakdale</a>, <a href="/cheapest-cartridge-bayport/">Bayport</a>, <a href="/cheapest-cartridge-woodbury/">Woodbury</a> and <a href="/cheapest-cartridge-white-bear-lake/">White Bear Lake</a>, and <a href="/blog/vape-cartridges-minnesota/">the cart guide</a> covers what else to check before you pay for one.</p>

<h2>Flower: the chain owns the bulk, and nobody else out here has a ladder</h2>
<p>Green Goods Woodbury runs {{eighth:green-goods-woodbury|$40}} an eighth, under the {{stateEighth|$50}} state median, and the ladder descends the whole way: {{size:green-goods-woodbury:7|$70}} a quarter, {{size:green-goods-woodbury:14|$120}} a half, {{size:green-goods-woodbury:28|$220}} an ounce, or {{pergram:green-goods-woodbury:3.5|$11.43}} a gram down to {{pergram:green-goods-woodbury:28|$7.86}}. Nothing on this side of the river comes close in bulk. If you buy flower by the half or the ounce, that is the answer and the rest of this section is detail.</p>
<p>The entry prices have spread out since autumn. My Dealer in Bayport has drifted up to {{eighth:my-dealer-bayport|$47.90}} an eighth against the chain's {{eighth:green-goods-woodbury|$40}}, so what used to be a couple of dollars is now closer to eight. Terrace High in Oakdale is {{eighth:terrace-high-dispensary|$49.99}}, right on the state median, and Green Canopy is the dearest entry out here at {{eighth:green-canopy-inc|$50}}.</p>
<p>Then something odd happens one rung up. Only three shops out here publish a quarter we can measure, and all three land on {{pergram:green-goods-woodbury:7|$10.00}} a gram: {{size:green-goods-woodbury:7|$70}} in Woodbury, {{size:my-dealer-bayport:7|$70}} in Bayport and {{size:terrace-high-dispensary:7|$69.99}} in Oakdale, which is a penny under the other two. Three separate pricing decisions landing within a cent of each other is not a conspiracy, it is what a round number does to a market, but it is worth knowing: at the quarter it genuinely does not matter which of the three you walk into, and the eight dollar spread at the eighth simply disappears. Oakdale's quarter was dear in the autumn and is not any more.</p>
<p>Above the quarter the chain pulls away again. Oakdale can take you to a half ounce at {{size:terrace-high-dispensary:14|$124.99}}, which is {{pergram:terrace-high-dispensary:14|$8.93}} a gram, but it rests on only a handful of listings, so treat that one as soft and check it on the day. Woodbury's half ounce at {{size:green-goods-woodbury:14|$120}} is {{pergram:green-goods-woodbury:14|$8.57}} a gram on a deeper shelf, and its ounce is cheaper again. Bayport stops at the quarter altogether. The Lakes publishes no measurable flower at all. See <a href="/cheapest-flower-woodbury/">cheapest flower in Woodbury</a> and <a href="/cheapest-flower-bayport/">Bayport</a>.</p>

<h2>Everything else, shop by shop</h2>
<ul>
  <li><strong>Edibles: Oakdale, which has taken this one off Bayport.</strong> {{cat:terrace-high-dispensary:edible|$16.50}} across {{catN:terrace-high-dispensary:edible|50}} listings against {{stateCat:edible|$21}} statewide, so it now wins on price and matches on choice. Bayport has drifted up to {{cat:my-dealer-bayport:edible|$20}}, still a shade under the market. Skip Woodbury at {{cat:green-goods-woodbury:edible|$31}}, which is nearly double what Oakdale charges. <a href="/cheapest-edible-oakdale/">Live prices</a>, and the <a href="/blog/edibles-dosing-guide-minnesota/">dosing guide</a> first if you are new.</li>
  <li><strong>Tinctures: Oakdale, and it is still the best deal in this guide.</strong> {{cat:terrace-high-dispensary:tincture|$12.99}} against {{stateCat:tincture|$45}} statewide, under a third of the market on a shelf of {{catN:terrace-high-dispensary:tincture|four}} listings, so call ahead if that is the errand, while Woodbury has gone to {{cat:green-goods-woodbury:tincture|$94}}, more than double the state median, and Bayport runs {{cat:my-dealer-bayport:tincture|$60}}. The shelf nobody checks is where the real gaps hide, in both directions. <a href="/blog/cannabis-tinctures-minnesota/">What tinctures are for</a>.</li>
  <li><strong>Drinks: Bayport on price, Oakdale on depth.</strong> Bayport runs {{cat:my-dealer-bayport:beverage|$6}} across {{catN:my-dealer-bayport:beverage|about twenty}} listings, under the {{stateCat:beverage|$7}} state middle. Oakdale is a touch dearer at {{cat:terrace-high-dispensary:beverage|$7.99}} and carries {{catN:terrace-high-dispensary:beverage|35}}, but the deepest cooler out here is Green Canopy's {{catN:green-canopy-inc:beverage|52}} listings at {{cat:green-canopy-inc:beverage|$6.97}}, which lands between the two on price. If browsing a cooler is the point, that is the drive. <a href="/cheapest-beverage-bayport/">Bayport prices</a>, <a href="/cheapest-beverage-oakdale/">Oakdale prices</a>, and <a href="/blog/thc-drinks-minnesota/">the drinks guide</a>.</li>
  <li><strong>Pre-rolls: Woodbury, with White Bear Lake a dollar behind.</strong> {{cat:green-goods-woodbury:pre-roll|$15}} against {{stateCat:pre-roll|$20}} statewide, with The Lakes close at {{cat:the-lakes-dispensary:pre-roll|$16.21}} and Green Canopy next at {{cat:green-canopy-inc:pre-roll|$17.99}}. Bayport at {{cat:my-dealer-bayport:pre-roll|$23}} and Oakdale at {{cat:terrace-high-dispensary:pre-roll|$27.99}} are both over the market, which is a neat inversion: the two shops with the cheapest edibles and drinks out here have the dearest pre-rolls. <a href="/cheapest-pre-roll-woodbury/">Live prices</a> and <a href="/blog/pre-rolls-minnesota/">the pre-roll guide</a>.</li>
  <li><strong>Green Canopy, now that it is readable:</strong> nothing out here is cheapest at Green Canopy, but nothing is outrageous either. Carts {{cat:green-canopy-inc:cartridge|$68}}, edibles {{cat:green-canopy-inc:edible|$29.99}} across {{catN:green-canopy-inc:edible|70}} listings, and topicals {{cat:green-canopy-inc:topical|$47.98}}. Its tincture shelf is down to a couple of listings, which is too few for us to put a price on. It is the deepest cooler and the dearest topical shelf out here. Treat it as the convenient option if you are out on the St. Croix rather than a destination.</li>
  <li><strong>Topicals: Bayport.</strong> {{cat:my-dealer-bayport:topical|$25}} across {{catN:my-dealer-bayport:topical|nine}} listings against {{stateCat:topical|$35}} statewide, while Woodbury sits at {{cat:green-goods-woodbury:topical|$40}}, a few dollars over it. <a href="/blog/cannabis-topicals-minnesota/">What topicals actually do</a>.</li>
</ul>

<h2>The short version</h2>
<p>Oakdale is the answer to most of this guide now: cheapest carts, cheapest edibles, and tinctures at under a third of the state median. Bayport keeps drinks and topicals and is still worth the trip for those, but it has lost the carts and the edibles and it is eight dollars off the chain on an eighth. Woodbury owns bulk flower outright and pre-rolls, and nothing else. At the quarter, go wherever you already are, because the three shops that sell one all charge the same ten dollars a gram. Green Canopy out on the St. Croix is readable again and is the deepest cooler out here, but it leads on nothing else. Do not buy pre-rolls in Bayport or Oakdale, and do not buy tinctures anywhere but Oakdale.</p>
<p>Green Goods Woodbury is still the only place out here to buy flower in bulk, and its pre-rolls at {{cat:green-goods-woodbury:pre-roll|$12}} are the single best price in this guide. It is no longer the cart answer. Terrace High in Oakdale is the one to drive to for tinctures at about a quarter of the state median and for the deepest cooler, though not for flower any more. The Lakes in White Bear Lake is the best rated room in the east metro and the dearest carts, which is a combination worth sitting with.</p>
<p>And if you were planning on Legacy in Woodbury, Silver Therapeutics in Stillwater or Green Canopy in Lakeland Shores, call first, because nothing on this site can tell you what they charge today. The same pattern shows up in <a href="/blog/burnsville-eagan-dispensaries-minnesota/">the south metro ring</a>, where two of six shops publish too little to recommend. <a href="/woodbury-cannabis-dispensaries/">Woodbury</a>, <a href="/oakdale-cannabis-dispensaries/">Oakdale</a>, <a href="/bayport-cannabis-dispensaries/">Bayport</a> and <a href="/stillwater-cannabis-dispensaries/">Stillwater</a> have live hours, <a href="/open-now/">open now</a> saves a wasted drive, and the <a href="/tax-calculator/">tax calculator</a> turns a shelf price into the real one.</p>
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
    title: 'Moorhead, Breckenridge and the North Dakota line: one shop holding metro flower prices, and forty miles to the next one',
    dek: 'Fargo-Moorhead is a quarter million people and one licensed dispensary on the Minnesota side. It sells bulk flower at under eight dollars a gram and tinctures at well over the state median, which tells you exactly what to buy there and what to leave on the shelf.',
    date: '2026-12-21',
    updated: '2026-12-21',
    category: 'Buying smart',
    read: 7,
    claims: [
      ['Moorhead beats the state median eighth', 'eighth:minnesota-medical-solutions-moorhead', '<', 'stateEighth'],
      ['Moorhead ladder: the quarter beats the eighth per gram', 'pergram:minnesota-medical-solutions-moorhead:7', '<', 'pergram:minnesota-medical-solutions-moorhead:3.5'],
      ['Moorhead ladder: the half ounce beats the quarter', 'pergram:minnesota-medical-solutions-moorhead:14', '<', 'pergram:minnesota-medical-solutions-moorhead:7'],
      ['Moorhead ladder: the ounce beats the half ounce', 'pergram:minnesota-medical-solutions-moorhead:28', '<', 'pergram:minnesota-medical-solutions-moorhead:14'],
      ['Moorhead pre-rolls beat the state median', 'cat:minnesota-medical-solutions-moorhead:pre-roll', '<', 'stateCat:pre-roll'],
      ['Moorhead carts have come back under the state median', 'cat:minnesota-medical-solutions-moorhead:cartridge', '<', 'stateCat:cartridge'],
      ['Moorhead tinctures run over the state median', 'cat:minnesota-medical-solutions-moorhead:tincture', '>', 'stateCat:tincture'],
      ['Moorhead edibles run over the state median', 'cat:minnesota-medical-solutions-moorhead:edible', '>', 'stateCat:edible'],
      ['Moorhead topicals run over the state median', 'cat:minnesota-medical-solutions-moorhead:topical', '>', 'stateCat:topical'],
      ['both topical shelves out here are too thin to rank', 'catN:green-apple-cannabis:topical', '<=', 10],
      ['Moorhead topicals stay at or over the state median', 'cat:minnesota-medical-solutions-moorhead:topical', '>=', 'stateCat:topical'],
      ['Breckenridge flower runs over the state median eighth', 'cat:green-apple-cannabis:flower', '>', 'stateEighth'],
      ['Breckenridge pre-rolls run over the state median', 'cat:green-apple-cannabis:pre-roll', '>', 'stateCat:pre-roll'],
      ['Breckenridge carts run over the state median', 'cat:green-apple-cannabis:cartridge', '>', 'stateCat:cartridge'],
      ['Breckenridge drinks sit close to the state median', 'cat:green-apple-cannabis:beverage', '<=', 8],
      ['Breckenridge has the deeper cooler of the two', 'catN:green-apple-cannabis:beverage', '>', 'catN:minnesota-medical-solutions-moorhead:beverage'],
      ['Breckenridge is rated above Moorhead', 'rating:green-apple-cannabis', '>', 'rating:minnesota-medical-solutions-moorhead'],
      ['Moorhead has far more reviews behind its rating', 'reviews:minnesota-medical-solutions-moorhead', '>', 'reviews:green-apple-cannabis'],
      ['Moorhead has the deeper priced menu of the two', 'listings:minnesota-medical-solutions-moorhead', '>', 'listings:green-apple-cannabis'],
    ],
    body: `
<p>Fargo-Moorhead is the second biggest metro on Minnesota's border and about a quarter million people live in it, and the Minnesota half of it has exactly one licensed dispensary. Not one good one. One. After that the nearest shop on this site is about forty miles south in Breckenridge, and after that you are looking at ninety plus miles to Thief River Falls or Alexandria.</p>
<p>That is a strange market, and it produces a strange pricing picture. The one shop in town is a statewide chain, so it holds chain flower prices that are genuinely good, and then it charges whatever it likes on the shelves nobody drives across a state line to compare. Here is how to shop it.</p>

<h2>The only licensed shop in Moorhead</h2>
<p><strong>Green Goods Moorhead</strong>, 800 30th Avenue S, (218) 206-6600. {{reviews:minnesota-medical-solutions-moorhead|625}} Google reviews at {{rating:minnesota-medical-solutions-moorhead|4.4}} and {{listings:minnesota-medical-solutions-moorhead|236}} priced listings, which is a real menu by any standard and a very deep one for a city this size. Sunday through Wednesday 10am to 8pm, Thursday through Saturday until 9pm. Medical and adult-use under one roof.</p>
<p>A {{rating:minnesota-medical-solutions-moorhead|4.4}} with that many reviews behind it is an honest number. Read the one and two star reviews and they are almost all about the same thing: one register open on a Friday night and a line out the door. That is what a monopoly looks like from the customer side. Go on a weekday afternoon if you can.</p>

<h2>Flower is the reason to go, and the ladder never stops descending</h2>
<p>The eighth runs {{eighth:minnesota-medical-solutions-moorhead|$40}} against a {{stateEighth|$50}} state median, which already beats the market by a fifth. Then it keeps going: {{size:minnesota-medical-solutions-moorhead:7|$70}} a quarter, {{size:minnesota-medical-solutions-moorhead:14|$120}} a half, {{size:minnesota-medical-solutions-moorhead:28|$220}} an ounce. Per gram that is {{pergram:minnesota-medical-solutions-moorhead:3.5|$11.43}} at the eighth down to {{pergram:minnesota-medical-solutions-moorhead:28|$7.86}} at the ounce, and every single rung is cheaper per gram than the one below it.</p>
<p>That matters more than it sounds. Plenty of shops put a bulk price on the board that is barely a discount, or worse, one rung that costs more per gram than the step under it. This ladder does not have a dead rung anywhere on it. If you smoke flower regularly and you live in the valley, buy the biggest size you will actually finish and you are paying under eight dollars a gram in a state where the median eighth works out to over fourteen. Live numbers on <a href="/cheapest-flower-moorhead/">cheapest flower in Moorhead</a>.</p>
<p>Pre-rolls are the other win here, {{cat:minnesota-medical-solutions-moorhead:pre-roll|$15}} against {{stateCat:pre-roll|$19}} statewide. See <a href="/cheapest-pre-roll-moorhead/">live pre-roll prices</a> and <a href="/blog/pre-rolls-minnesota/">the pre-roll guide</a> for what separates a good one from a bad one.</p>

<h2>What to leave on the shelf</h2>
<p>Carts are the one shelf here that has got better. They run {{cat:minnesota-medical-solutions-moorhead:cartridge|$62.83}} against {{stateCat:cartridge|$65}} statewide, so this shop is now a couple of dollars under the market on carts, having been a few dollars over it in the autumn. <a href="/cheapest-cartridge-moorhead/">Check the live number</a> before you commit and read <a href="/blog/vape-cartridges-minnesota/">the cart guide</a>, because hardware and oil source matter more than price on that shelf.</p>
<p>Tinctures are the one to actually avoid, and the gap has got worse since autumn. {{cat:minnesota-medical-solutions-moorhead:tincture|$94}} here against {{stateCat:tincture|$49}} statewide is close to double the market for a product category that is mostly MCT oil and a dropper. If tinctures are your thing, and <a href="/blog/cannabis-tinctures-minnesota/">there are good reasons they should be</a>, order ahead somewhere else or wait for a sale.</p>
<p>Edibles sit at {{cat:minnesota-medical-solutions-moorhead:edible|$25}} against {{stateCat:edible|$21}}, which is under a fifth over the market rather than the third it was in the autumn, but still the wrong shelf to shop here. Topicals at {{cat:minnesota-medical-solutions-moorhead:topical|$40}} against {{stateCat:topical|$35}} statewide are over market, but on a shelf of only {{catN:minnesota-medical-solutions-moorhead:topical|three}} listings, which is too thin to call a price. See the warning further down before you act on it. The cooler is barely a cooler, just {{catN:minnesota-medical-solutions-moorhead:beverage|three}} drinks we can price and all of them multipacks, so if you want <a href="/blog/thc-drinks-minnesota/">a single THC drink</a> do not plan your trip around it.</p>

<h2>Breckenridge, forty miles south, where the Red River starts</h2>
<p><strong>Green Apple Cannabis</strong>, 73 Minnesota Avenue in Breckenridge, (218) 420-0404, opens late morning and closes at 5pm, so check before you drive. It is a microbusiness sitting right across the water from Wahpeton, at the spot where the Bois de Sioux and the Otter Tail meet and become the Red River.</p>
<p>It is the best liked cannabis shop in the valley at {{rating:green-apple-cannabis|4.8}} stars, though on only {{reviews:green-apple-cannabis|57}} reviews, so read that as a very promising small shop rather than a proven one. The reviews are almost entirely about one guy behind the counter knowing his inventory, which is the thing a microbusiness can actually beat a chain at.</p>
<p>What it is not is cheap, on most shelves. Its flower runs a {{cat:green-apple-cannabis:flower|$52}} median and nearly every listing on it is an eighth, so against the {{stateEighth|$50}} state median eighth you are paying over market, and well over Moorhead. Carts {{cat:green-apple-cannabis:cartridge|$69.99}}, pre-rolls {{cat:green-apple-cannabis:pre-roll|$23}}, edibles {{cat:green-apple-cannabis:edible|$24.95}}. All of that is at or above market. A {{listings:green-apple-cannabis|93}} listing menu cannot buy at chain volume, and the prices say so honestly.</p>
<p>One thing is clearly worth the drive, and it is the cooler. Breckenridge publishes {{catN:green-apple-cannabis:beverage|17}} drinks at a {{cat:green-apple-cannabis:beverage|$6.95}} median, a shade under the {{stateCat:beverage|$7}} state middle, against the {{catN:minnesota-medical-solutions-moorhead:beverage|three}} we can price in Moorhead, all of which are ten packs. If you want to stand in front of a cooler and pick a drink, this is the only real one in the valley. <a href="/cheapest-beverage-breckenridge/">Live drink prices</a> and <a href="/blog/thc-drinks-minnesota/">the drinks guide</a>.</p>
<p>Topicals deserve a warning rather than a verdict, and we are going to show our working. In the autumn Breckenridge was about ten dollars a jar under Moorhead. A fortnight ago the two were level, five cents apart. Earlier this week Breckenridge read twenty dollars under. As of this build the two are level again, {{cat:green-apple-cannabis:topical|$39.95}} here against {{cat:minnesota-medical-solutions-moorhead:topical|$40}} in Moorhead, {{gap:minnesota-medical-solutions-moorhead:green-apple-cannabis:topical|five cents}} apart.</p>
<p>Four readings in a month, swinging twenty dollars and back. The reason is that these are not really shelves: {{catN:green-apple-cannabis:topical|six}} listings here and {{catN:minnesota-medical-solutions-moorhead:topical|three}} in Moorhead, spanning {{catLo:green-apple-cannabis:topical|$14.95}} to {{catHi:green-apple-cannabis:topical|$64.95}} down here. On a list that short one new jar moves the middle of it by twenty dollars, which is exactly what kept happening. Both shops currently sit over the {{stateCat:topical|$35}} state median.</p>
<p>So the useful advice is the boring one: do not drive anywhere for a topical, and do not trust any single median on a shelf this thin, ours included. Look at the actual jars in front of you. <a href="/blog/cannabis-topicals-minnesota/">What topicals actually do</a> is the part that does not change weekly.</p>
<p>See <a href="/moorhead-cannabis-dispensaries/">Moorhead</a> and <a href="/breckenridge-cannabis-dispensaries/">Breckenridge</a> for hours that update themselves, and <a href="/open-now/">open now</a> before you burn an hour of daylight.</p>

<h2>If you live on the North Dakota side, read this part twice</h2>
<p>A lot of the traffic through that Moorhead counter has North Dakota plates, and the counter is not going to explain the problem to you, so we will.</p>
<p>Carrying cannabis across a state line is a federal matter, not a Minnesota one, and nothing on this site will tell you it is fine. Whatever North Dakota's own law happens to say in a given month, the drive home over the river is the part that puts you at risk, and the bridge is not a place where anybody splits hairs about which state you bought it in.</p>
<p>The second problem is quieter and catches more people. Minnesota does not let you consume cannabis in public. Not in your car, not in a parking lot, not on a sidewalk. Legal consumption here means a private residence or a licensed on-site venue, and a hotel room is not automatically either of those. So if you live in Fargo, buying in Moorhead can leave you holding something you have nowhere legal to use. That is worth thinking through before you spend the money, not after. The full rules are on <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a>, <a href="/blog/where-can-you-use-cannabis-minnesota/">where you can actually use it</a> goes deeper, and <a href="/blog/traveling-with-cannabis-minnesota/">traveling with cannabis</a> covers the rest.</p>

<h2>The short version</h2>
<p>Green Goods Moorhead is a flower shop with chain prices and a bulk ladder that genuinely descends the whole way, so buy flower and pre-rolls there and buy them big, and buy a cart there now too. Skip the tinctures, which run more than double the state median, and skip the edibles. Drive the forty minutes to Breckenridge for a cooler worth browsing and for a counter that will actually talk to you, as long as you are not expecting to save money on flower or on topicals, which are level between the two shops this week and have been all over the place for a month.</p>
<p>And if you are crossing the river to get here, sort out where you are legally allowed to use it before you buy it. The same one shop pattern shows up in <a href="/blog/st-cloud-dispensaries-minnesota/">St. Cloud</a> and <a href="/blog/duluth-dispensaries-minnesota/">Duluth</a>, where a chain holds the flower price and gets lazy everywhere else. The <a href="/tax-calculator/">tax calculator</a> turns a shelf price into the real one, <a href="/weed-deals-twin-cities/">current deals</a> move weekly, and <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a> is the method behind all of this.</p>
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
    title: 'Brainerd, Baxter and the drive up north: lake country has one real menu, and its quarter is the rung to skip',
    dek: 'RISE in Baxter runs one of the deepest priced menus in the state, a $40 eighth that ties the cheapest in Minnesota, and a flower ladder whose first step up buys you nothing at all: the quarter costs exactly what two eighths cost. Two more licensed shops up here publish nothing.',
    date: '2026-12-28',
    updated: '2026-12-28',
    category: 'Buying smart',
    read: 7,
    claims: [
      ['Baxter sits at or under the state median eighth', 'eighth:rise-baxter', '<=', 'stateEighth'],
      ['the Baxter eighth ties the cheapest shop median in the state', 'eighth:rise-baxter', '==', 'stateCheapestSize:3.5'],
      ['Baxter ladder: the quarter is the dead rung, saving nothing per gram over the eighth', 'pergram:rise-baxter:7', '==', 'pergram:rise-baxter:3.5'],
      ['Baxter ladder: the half ounce now beats the quarter per gram', 'pergram:rise-baxter:14', '<', 'pergram:rise-baxter:7'],
      ['Baxter ladder: the ounce is the cheapest rung on the board', 'pergram:rise-baxter:28', '<', 'pergram:rise-baxter:14'],
      ['Baxter tinctures beat the state median', 'cat:rise-baxter:tincture', '<', 'stateCat:tincture'],
      ['Baxter carts run over the state median', 'cat:rise-baxter:cartridge', '>', 'stateCat:cartridge'],
      ['Baxter pre-rolls run over the state median', 'cat:rise-baxter:pre-roll', '>', 'stateCat:pre-roll'],
      ['Baxter concentrates run over the state median', 'cat:rise-baxter:concentrate', '>', 'stateCat:concentrate'],
      ['Baxter edibles run over the state median', 'cat:rise-baxter:edible', '>', 'stateCat:edible'],
      ['Baxter still lists a single can at or under the state median drink price', 'catLo:rise-baxter:beverage', '<=', 'stateCat:beverage'],
      ['Baxter has a deeper priced menu than the deepest RISE in the metro', 'listings:rise-baxter', '>', 'listings:leafline-labs-st-paul'],
      ['Baxter has a deeper priced menu than the deepest Minneapolis independent', 'listings:rise-baxter', '>', 'listings:levitated-cannabis'],
      ['Hinckley pre-rolls beat the state median', 'cat:lake-leaf-cultivation-1:pre-roll', '<', 'stateCat:pre-roll'],
      ['Onamia pre-rolls beat the state median', 'cat:lake-leaf-dispensary:pre-roll', '<', 'stateCat:pre-roll'],
      ['Lake Leaf has no bulk discount: the quarter matches the eighth per gram', 'pergram:lake-leaf-cultivation-1:7', '==', 'pergram:lake-leaf-cultivation-1:3.5'],
      ['Hinckley has gone back over the Baxter eighth but stays within ten dollars of it', 'gapEighth:lake-leaf-cultivation-1:rise-baxter', '<=', 10],
      ['Baxter is now the cheaper eighth of the two', 'eighth:rise-baxter', '<', 'eighth:lake-leaf-cultivation-1'],
      ['Baxter beats Hinckley per gram once you reach the quarter', 'pergram:rise-baxter:7', '<', 'pergram:lake-leaf-cultivation-1:7'],
      ['Baxter is rated above Hinckley', 'rating:rise-baxter', '>', 'rating:lake-leaf-cultivation-1'],
      ['Baxter has real review volume behind that rating', 'reviews:rise-baxter', '>', 'reviews:lake-leaf-cultivation-1'],
    ],
    body: `
<p>Lake country runs on people from somewhere else. Half the traffic through Baxter in a given year is a metro family with a boat behind the truck, and the week between Christmas and New Year is one of the busier stretches up there. So it is worth knowing that the Brainerd lakes area has four licensed dispensaries on this site and only one of them publishes a menu anybody can price.</p>
<p>That one is very good at some things and quietly expensive at others, and its flower board has a rung on it that costs you money if you take it at face value.</p>

<h2>The shop with the menu</h2>
<p><strong>RISE Dispensary Baxter</strong>, 14091 Baxter Drive, (218) 421-6350, open daily 10am to 8pm. {{reviews:rise-baxter|995}} Google reviews at {{rating:rise-baxter|4.7}}, which is the strongest combination of rating and volume north of the metro, and {{listings:rise-baxter|354}} priced listings, which is deeper than any shop in the Twin Cities. A store in a town of eight thousand carrying more inventory than anything in Minneapolis or St. Paul tells you who it is really stocking for, and it is not the eight thousand.</p>

<h2>The quarter is the dead rung, and it used to be the half ounce</h2>
<p>The eighth runs {{eighth:rise-baxter|$40}}, which is ten dollars under the {{stateEighth|$50}} state median and ties the cheapest eighth at any shop in Minnesota we can price. That is a real entry discount and it is new: this shop sat exactly on the state median through the autumn. Then the board goes {{size:rise-baxter:7|$80}} a quarter, {{size:rise-baxter:14|$150}} a half, {{size:rise-baxter:28|$275}} an ounce.</p>
<p>Work it per gram and the shape matters more than any single price. The eighth is {{pergram:rise-baxter:3.5|$11.43}} a gram. The quarter is {{pergram:rise-baxter:7|$11.43}} a gram. Those are the same number: two eighths and one quarter cost you the same money for the same weight, so the first step up this board is dead. The half ounce then does pay, at {{pergram:rise-baxter:14|$10.71}}, and the ounce pays most at {{pergram:rise-baxter:28|$9.82}}.</p>
<p>So the quarter is the rung to skip here, and that is the opposite of what this page said a month ago, when the half ounce was the bad one and the quarter was the biggest saving on any board in this guide. The eighth coming down to $40 is what flattened the step above it. We are leaving the old reading on the record rather than quietly swapping it out, because a shop that reprices its entry size by ten dollars in a season will move this board again. Either stay at the eighth or go to a half ounce, and if you are going past that, go all the way to the ounce. This is not a trick anybody is playing on you, it is how bulk pricing gets set one jar at a time without anybody doing the division. Doing the division is the whole job of this site. <a href="/cheapest-flower-baxter/">Live flower prices in Baxter</a>, and <a href="/blog/how-much-does-weed-cost-minnesota/">what weed actually costs in Minnesota</a> has the per-gram math laid out properly.</p>

<h2>Tinctures are the sleeper, carts are the tax</h2>
<p>Tinctures here are {{cat:rise-baxter:tincture|$30}} against {{stateCat:tincture|$44}} statewide, comfortably under market on a shelf most people walk straight past. If you have been curious about them, this is the cheapest reason in the north to try one. <a href="/blog/cannabis-tinctures-minnesota/">What tinctures are for</a>.</p>
<p>Carts are the opposite story. {{cat:rise-baxter:cartridge|$75}} across {{catN:rise-baxter:cartridge|about seventy five}} listings against {{stateCat:cartridge|$64}} statewide. That is ten dollars over the state middle on the single biggest shelf in the store, and because it is also the deepest cart selection for a hundred miles, plenty of people pay it without ever seeing another number. Now you have seen another number. <a href="/cheapest-cartridge-baxter/">Live cart prices</a> and <a href="/blog/vape-cartridges-minnesota/">the cart guide</a>.</p>
<p>The rest of the store runs over market too, and not by trivial amounts. Pre-rolls {{cat:rise-baxter:pre-roll|$24}} against {{stateCat:pre-roll|$19}}. Concentrates {{cat:rise-baxter:concentrate|$80}} against {{stateCat:concentrate|$65}}. Edibles {{cat:rise-baxter:edible|$28}} against {{stateCat:edible|$21}}, which is a third over.</p>
<p>Drinks need a word of their own, because the shelf median here is misleading and we would rather explain it than quote it. A single can runs {{catLo:rise-baxter:beverage|$7}}, right on the {{stateCat:beverage|$7}} state middle, so one drink costs what one drink costs anywhere. The problem is choice: there are only {{catN:rise-baxter:beverage|six}} drinks on the whole list and half of them are ten packs or a 500mg bottle. So you are not being overcharged, you simply cannot browse. If a particular <a href="/blog/thc-drinks-minnesota/">THC drink</a> is what you came for, buy it before you leave town.</p>

<h2>The two shops nobody can price</h2>
<p><strong>Pine Mountain Ventures</strong>, 14203 Edgewood Drive in Baxter, is a newly licensed microbusiness with no phone number listed, no website and no reviews yet. It may turn into the best shop up there. Today there is nothing to tell you about it, and we are not going to pretend otherwise.</p>
<p><strong>MN Roots in Crosslake</strong>, 34443 County Road 3, (218) 692-9333, 10am to around 6 or 7pm. {{reviews:hometown-grown-dba-mn-roots|about 57}} reviews at {{rating:hometown-grown-dba-mn-roots|4.6}} and its own listing advertises a large menu with online ordering, but none of it reaches us in a form we can price. If you are out on the Whitefish chain it is the closest shop by a long way, so call ahead and ask what an eighth costs. <a href="/crosslake-cannabis-dispensaries/">Crosslake hours</a> update themselves even when the prices do not.</p>

<h2>The drive up: Hinckley and Onamia</h2>
<p>Most of the metro gets to the lakes one of two ways, I-35 through Hinckley or 169 past Mille Lacs, and there is a Lake Leaf on both routes. <strong>Hinckley</strong> at 699 Lucky Trail, (320) 280-7361, {{rating:lake-leaf-cultivation-1|4.2}} on {{reviews:lake-leaf-cultivation-1|78}} reviews. <strong>Onamia</strong> at 16420 Ataage Dr, (320) 738-0822, {{rating:lake-leaf-dispensary|4.1}} on {{reviews:lake-leaf-dispensary|50}} reviews. Both run 11am to 7pm, which is the thing to know if you are driving up early.</p>
<p>They are small menus, around {{listings:lake-leaf-cultivation-1|30}} priced listings each, and they price almost identically to each other. Pre-rolls are the buy: {{cat:lake-leaf-cultivation-1:pre-roll|$16}} at Hinckley and {{cat:lake-leaf-dispensary:pre-roll|$16}} at Onamia, both under the {{stateCat:pre-roll|$19}} state median and {{gap:rise-baxter:lake-leaf-cultivation-1:pre-roll|eight dollars}} under what Baxter charges. Grab those on the way through.</p>
<p>Flower has flipped back. The Hinckley eighth is {{eighth:lake-leaf-cultivation-1|$48}}, which was briefly under Baxter and is now {{gapEighth:lake-leaf-cultivation-1:rise-baxter|$8}} over it, because Baxter's eighth came down and Hinckley's did not. So Baxter is the cheaper eighth again. What has never changed is what happens above the eighth here: the quarter at {{size:lake-leaf-cultivation-1:7|$96}} works out to {{pergram:lake-leaf-cultivation-1:7|$13.71}} a gram, exactly what the eighth costs per gram, so there is no bulk discount at all. Baxter's quarter has the same problem now, but Baxter at least keeps going: its half ounce and ounce both pay. So buy pre-rolls at Hinckley, and buy flower at any size in Baxter. Its edible shelf is a single listing, which is not enough for us to put a price on. <a href="/cheapest-pre-roll-hinckley/">Hinckley pre-roll prices</a>, <a href="/cheapest-flower-onamia/">Onamia flower prices</a>, and <a href="/hinckley-cannabis-dispensaries/">Hinckley</a> and <a href="/onamia-cannabis-dispensaries/">Onamia</a> for live hours.</p>

<h2>One thing about a cabin</h2>
<p>Minnesota lets you use cannabis in a private residence. A cabin you own or rent counts. A resort unit, a campground site, a boat and a state park do not automatically, and plenty of resorts have written their own rules into the lease you signed without reading. Ask before you assume, because the fine for using in the wrong place is worse than the inconvenience of asking. <a href="/blog/where-can-you-use-cannabis-minnesota/">Where you can actually use it</a> and <a href="/minnesota-cannabis-laws/">the laws page</a> have the detail. And if you are up there in January, <a href="/blog/cannabis-winter-minnesota/">cannabis and a Minnesota winter</a> covers what the cold does to a cart and to a gummy left in the truck.</p>

<h2>The short version</h2>
<p>RISE Baxter is the only full menu in lake country and it is worth the stop. Buy flower by the eighth, where it ties the cheapest in the state, or jump straight to a half ounce or an ounce, and skip the quarter because it costs exactly what two eighths cost. Buy a tincture while you are there because it is well under the state median. Do not buy its carts or its concentrates without checking what you would pay at home first, because both run meaningfully over market and the nearest competitor is a long way off. Its drinks are fairly priced per can, there are just barely any of them.</p>
<p>Grab pre-rolls on the drive at Hinckley or Onamia, but not flower: Baxter's eighth is {{gapEighth:lake-leaf-cultivation-1:rise-baxter|$8}} cheaper than Hinckley's now, having briefly been dearer. And do not buy a quarter at either Lake Leaf, because it costs the same per gram as the eighth. Call Crosslake if you are on that side of the lakes, because we cannot price it and it is close to a lot of cabins. The same one-chain-and-silence pattern runs through <a href="/blog/st-cloud-dispensaries-minnesota/">St. Cloud</a> and out to <a href="/blog/moorhead-dispensaries-minnesota/">Moorhead and the North Dakota line</a>. The <a href="/tax-calculator/">tax calculator</a> turns a shelf price into the real one before you decide, the <a href="/dispensaries/">full dispensary list</a> covers the rest of the state, and <a href="/open-now/">open now</a> saves a drive you did not need to make.</p>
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
    title: 'Minnesota cannabis by the numbers: every $50 chain store is in the metro',
    dek: 'The median eighth has not moved in five months. What moved is geography: at both big chains every $50 store is in the metro and nothing outstate is above $45. The reason is not a regional price list, and that changes how you should read any cheapest-shop claim, ours included.',
    date: '2026-12-14',
    updated: '2026-12-14',
    category: 'Market watch',
    read: 5,
    body: `
<p>Once a month we write down what our own data says about Minnesota's legal market. No predictions, just what is on the shelves and what it costs, from our tracking as of early December 2026. Where we could not verify a number we left it out.</p>

<h2>Five months, one price</h2>
<p>The median eighth in Minnesota is $49.99, across 1,677 priced eighth listings. The run now reads about $50 in August, $49.97 in September, $48 in October, $50 in November and $49.99 today.</p>
<p>That is five months of a market refusing to move. The tenth percentile eighth is $40, exactly where it has sat every single month we have measured it. The one thing that did change is the expensive end: the ninetieth percentile was $60 in September, $56 in October, just under $58 in November, and it is $55 now. No shop in the state runs a median eighth above $60 any more, where two sat at $65 a month ago. So the market is compressing from the top while the middle and the floor hold still. All the medians live on our <a href="/minnesota-cannabis-prices/">price page</a>.</p>

<h2>The $40 floor got crowded</h2>
<p>Last month the headline here was that one shop, a single storefront in Minneapolis, had the cheapest eighth in Minnesota at $38 and beat every chain store in the state. That is over, and not because anyone raised prices much.</p>
<p>Seven shops now share a median eighth of exactly $40: RISE Mankato, RISE Baxter, RISE Willmar, Green Goods Woodbury, Green Goods Rochester, and Dabney's Cannabis Co. and Unanimous Cannabis, both in Minneapolis. Flipside, also in Minneapolis, is at $40.30. The cheap end stopped being exotic.</p>
<p>Unanimous is the one to watch, because it was last month's outright winner at $38 and it is now simply one of seven at $40. It did not get much dearer. The floor came up to meet it, and that is the more interesting half of the story.</p>

<h2>Every $50 chain store is in the metro</h2>
<p>This is the finding worth your time, and it is the first clean geographic pattern we have seen in sixteen chain stores.</p>
<p>RISE runs $40 in Mankato, Baxter and Willmar, $45 in St. Cloud, New Hope and Eagan, and $50 in St. Paul and Brooklyn Park. Green Goods runs $40 in Woodbury and Rochester, $41.89 in Minneapolis, Hermantown and Moorhead, and $50 in Bloomington, Blaine and Burnsville.</p>
<p>Line those up and two things are true at once. Every chain store sitting at $50 is in the Twin Cities metro, all five of them. And no chain store outside the metro is above $45, anywhere in Minnesota. Two metro stores break the pattern the helpful way: Green Goods Woodbury sits at $40 alongside the cheapest outstate shops, and Green Goods Minneapolis at $41.89 matches Hermantown and Moorhead to the cent. Each of these sixteen medians stands on between 17 and 48 listings, so none of them is a thin number.</p>
<p>If you live outside the metro you have spent two years being told you get the worse end of legalization. On chain flower at the entry size, you now do not. The <a href="/blog/mankato-dispensaries-minnesota/">Mankato guide</a> and <a href="/blog/st-cloud-dispensaries-minnesota/">the St. Cloud guide</a> have what that looks like shop by shop.</p>

<h2>It is not a regional price list, and that matters</h2>
<p>The obvious explanation is that the chains charge metro customers more. We checked, and that is not what is happening.</p>
<p>Of the eighth listings RISE carries at three or more of its own stores, 40 are priced identically at every one and only 10 vary at all, and the ones that vary move in both directions rather than as a metro premium. Green Goods is much the same, 19 identical against 8 that vary. Both chains run close to a single statewide price list, which is what we found last month too.</p>
<p>So most of the $10 spread between RISE St. Paul and RISE Mankato is not about what they charge for a jar. It is about which jars they stock: the metro store's shelf is weighted toward dearer flower.</p>
<p>We can put a number on how much that explains, and it is not all of it. Those two stores share 41 eighths, and 39 of the 41 carry exactly the same price at both. But across that matched basket of 41 the medians still come out $50 in St. Paul against $45 in Mankato, because the two listings that do differ sit near the middle of the list. So assortment is most of the gap, not the whole gap. The honest version is that you cannot assume an identical jar is cheaper outstate. You can only assume the shelf as a whole is.</p>
<p>That is a real caution about every cheapest-shop number on this site, ours included. A median eighth describes what a store chose to put on the shelf as much as what it charges, so it tells you what you are likely to pay walking in blind, and it does not tell you that an identical jar is cheaper there. For a specific product, compare the product. The <a href="/price-spread-index/">price spread index</a> is built for exactly that, and <a href="/blog/thc-percentage-myth-minnesota/">why the THC number is a bad filter</a> covers the other trap on the same shelf.</p>

<h2>Carts doubled again and the half gram got worse</h2>
<p>Cartridges were 49 products statewide in August, 454 in October, 775 in November and 1,313 today, now 2,351 priced listings deep. It is still the fastest growing shelf on the site by a wide margin.</p>
<p>The labeling held up. 70 of those 2,351 listings do not state how much oil is in the thing, which is about 3 percent, roughly the same share as last month on a shelf that has nearly doubled. The size penalty got worse though. The median half gram cart is $55, up from $52, and the median full gram is $69.99, unchanged. Per gram that is $110 against $70, so a half gram now costs you well over half again as much for the same oil. Check the size, then the price, every time. The method is in <a href="/blog/vape-cartridges-minnesota/">the cartridge buying guide</a>, or <a href="/products/cartridge/">browse carts here</a>.</p>

<h2>The menus came back</h2>
<p>We hold 146 dispensary records across 92 Minnesota cities, up from 144 records, and 140 of them clear our bar for open and operating, up from 138. Behind those sit 9,131 products and 12,869 priced listings.</p>
<p>The number we care most about is the one that recovered. 76 shops publish a menu we can actually read and price today, against 60 a week ago. A batch of menus went dark in mid-November and most of them are readable again. We are deliberately not drawing a trend line back to the figure we published last month, because it was computed on a different basis and we would rather say so than imply a recovery we cannot measure cleanly.</p>
<p>One consequence worth flagging. Only 134 products are now carried at three or more independent shops, against 293 last month, and just 8 of those cost the same everywhere. The median gap on an independent product that varies at all is $6.68, up from $6.39, and the widest is $50.01, up from $42.50. Independents are still drifting apart rather than converging, but that reading rests on a thinner base this month, so treat the direction as firmer than the size. One definition to be straight about: independent here means any shop that is not RISE or Green Goods, and that set does include a few two-store operators, so a little of the sameness is one owner pricing their own shops alike rather than a market agreeing on anything. <a href="/dispensaries/">The directory</a> has every shop and <a href="/open-now/">open now</a> says who is selling this minute.</p>

<h2>What we would actually do with this</h2>
<p>Keep the fifty dollar rule of thumb, because five months of data says that is what an ordinary eighth costs. Over $55 and you are in the top tenth of this market. If you are outstate, stop assuming the metro is cheaper, because on chain flower it is not. If you are in the metro and a chain eighth reads $50, the same chain is selling at $40 somewhere, and it is worth a look at the <a href="/cheapest-cannabis-twin-cities/">cheapest cannabis tracker</a> before you settle. Compare a product rather than a shop when you have a specific jar in mind. And buy the full gram cart.</p>
<p>The fundamentals are in <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a> and <a href="/blog/how-much-does-weed-cost-minnesota/">what weed actually costs in Minnesota</a>, and the <a href="/tax-calculator/">tax calculator</a> turns a shelf price into what you hand over. We will run these again next month and tell you what moved.</p>
`,
    related: [
      { href: '/minnesota-cannabis-prices/', label: 'Minnesota price medians' },
      { href: '/price-spread-index/', label: 'Price spread index' },
      { href: '/cheapest-cannabis-twin-cities/', label: 'Cheapest cannabis tracker' },
      { href: '/weed-deals-twin-cities/', label: 'Twin Cities weed deals' },
    ],
  },
];
