// =====================================================================
//  SEARCH: finds what the customer means, not only the letters they typed.
//  1. TYPES: the everyday things people ask for. "is" picks the products
//     that really are that thing, "not" keeps look-alikes out (milk chocolate
//     is not milk). Those products are shown first.
//  2. Sizes match however they are written: 2l, 2lt, 2 litre.
//  3. A small spelling mistake still finds the product.
//  To teach it a new word, add it to "say". Nothing here changes a name or a price.
// =====================================================================
const TYPES = [
  { id: 'maize', label: 'Maize meal', icon: '🌽', say: ['maize meal', 'mealie meal', 'mielie meal', 'mielie', 'mealie', 'pap', 'phuthu', 'maize'],
    is: /maize me(al|an)|super maize|braaipap/, not: /pet|cerela|nestum|purity|paprika|mealie pops/ },
  { id: 'bread', label: 'Bread', icon: '🍞', say: ['bread', 'loaf', 'isinkwa', 'borotho', 'slice bread'],
    is: /\bbread\b|super loaf|(albany|sasko) (price|brown|white|low gi)|albany (extra|ultima)/, not: /flour|crumb|plastic|knife|short bread|bun|buscuit|biscuit|baked bread 700/ },
  { id: 'milk', label: 'Milk', icon: '🥛', say: ['milk', 'ubisi', 'lebese', 'fresh milk'],
    is: /(fresh|cream|numel|life|llife|fat|uht|sachet|nolac.*) milk|milk (1l|2l|sachet|uht|6)|evaporated milk|dairy blend/, not: /choc|shake|cadbury|aero|cookie|biscuit|tart|magan|butter|powder|baby|maas|amasi/ },
  { id: 'eggs', label: 'Eggs', icon: '🥚', say: ['egg', 'eggs', 'amaqanda', 'mahe'], is: /\begg'?s?\b/, not: /speckled|beater|lifter|fried|noodle/ },
  { id: 'rice', label: 'Rice', icon: '🍚', say: ['rice', 'raese', 'ilayisi'], is: /\brice\b/, not: /krisp|cerelac|nestum|purity|spice|ladle|liquorice/ },
  { id: 'sugar', label: 'Sugar', icon: '🥄', say: ['sugar', 'ushukela', 'tswekere'], is: /(brown|white|castor|icing) sugar/, not: /^$/ },
  { id: 'oil', label: 'Cooking oil', icon: '🌻', say: ['cooking oil', 'oil', 'sunflower oil', 'amafutha', 'fish oil'],
    is: /cooking oil|sunfl?ower oil|sunf?foil|sunfoil/, not: /motor/ },
  { id: 'flour', label: 'Flour', icon: '🌾', say: ['flour', 'cake flour', 'bread flour'], is: /flour/, not: /cornflour/ },
  { id: 'tinfish', label: 'Tinned fish', icon: '🐟', say: ['pilchards', 'pilchard', 'tin fish', 'tinned fish', 'fish tin', 'tin of fish'],
    is: /pilchard|sardine|tuna|lucky star in/, not: /cat|whiskas|noddle/ },
  { id: 'beans', label: 'Beans', icon: '🥫', say: ['beans', 'baked beans', 'sugar beans'], is: /baked beans|sugar beans|butter beans|\bbeans\b/, not: /coffee|jelly/ },
  { id: 'noodles', label: 'Noodles', icon: '🍜', say: ['noodles', 'two minute noodles', '2 minute noodles', '2 minutes'], is: /noodle|nooldes|noddles|maggi/, not: /lazenby|soup/ },
  { id: 'soup', label: 'Soup', icon: '🍲', say: ['soup', 'soups'], is: /soup/, not: /^$/ },
  { id: 'soya', label: 'Soya mince', icon: '🍛', say: ['soya mince', 'soya', 'soy mince'], is: /soya|soy\b|knorrox s\/m/, not: /sauce/ },
  { id: 'tea', label: 'Tea', icon: '🍵', say: ['tea', 'tea bags', 'teabags', 'rooibos', 'itiye'],
    is: /\btea(s|bags?)?\b|^glen|rooibos|freshpak|teaspoon tips/, not: /tea tree|ice tea|green tea 100ml|manhattan|creamer|pepsodent|glenda/ },
  { id: 'coffee', label: 'Coffee', icon: '☕', say: ['coffee', 'ikhofi', 'kofi', 'ricoffee'], is: /coffee|ricoffy|nescafe|frisco|jacobs/, not: /danup|creamer|aero/ },
  { id: 'marg', label: 'Margarine', icon: '🧈', say: ['margarine', 'marg', 'butter', 'bread spread'],
    is: /\brama\b|\bstork\b|fat spread|spread (1kg|brick)|blossom spread/, not: /peanut/ },
  { id: 'polony', label: 'Polony, viennas and russians', icon: '🌭', say: ['polony', 'french polony', 'viennas', 'vienna', 'russian', 'russians'], is: /polony|vienna|russian (large|small|combo)/, not: /^$/ },
  { id: 'chicken', label: 'Chicken', icon: '🍗', say: ['chicken', 'inkukhu', 'kgogo', 'chicken pieces', 'braai pack'],
    is: /chicken.*(liver|neck|giz|giblet|viscera|2kg)|braai ?pack|drumstick/, not: /noodle|soya|dog/ },
  { id: 'amasi', label: 'Maas and amasi', icon: '🥛', say: ['maas', 'amasi', 'sour milk', 'inkomazi', 'mafi'], is: /amasi|\bmaas\b|inkomazi/, not: /^$/ },
  { id: 'atchar', label: 'Atchar', icon: '🥭', say: ['atchar', 'achaar', 'achar', 'archar'], is: /achaar|atchar/, not: /oil/ },
  { id: 'cooldrink', label: 'Cold drinks', icon: '🥤', say: ['cold drink', 'cool drink', 'cooldrink', 'colddrink', 'cold drinks', 'cool drinks', 'soft drink', 'fizzy drink', 'fizzy drinks'],
    is: /\bcoke\b|coca ?cola|fanta|\bsprite\b|pepsi|stoney|sparletta|twizza|refreshh?h?\b|kingsley|schweppes|cream soda/, not: /dawn|sunlight|trotters|butter|combo/ },
  { id: 'chips', label: 'Chips', icon: '🍟', say: ['chips', 'crisps', 'amachips'], is: /chips|simba|doritos|\blays\b|nik ?nak|fritos|ghost pop/, not: /drill/ },
  { id: 'tissue', label: 'Toilet paper', icon: '🧻', say: ['toilet paper', 'toilet roll', 'toilet rolls', 'toilet tissue', 'tissue', 'tissues', 'loo paper'],
    is: /[12] ?ply.*(s\b|sh|sheets|1x)|baby soft|twinsaver|kitten soft|tissue single|nova (red|blue|green|purple)/, not: /wool|oil|serviette/ },
  { id: 'powder', label: 'Washing powder', icon: '🧺', say: ['washing powder', 'laundry powder', 'soap powder'],
    is: /washing powder|^ariel|2in1 auto|\bomo\b/, not: /dish|liquid/ },
  { id: 'soap', label: 'Bath soap', icon: '🧼', say: ['soap', 'bath soap', 'bar soap', 'insipho', 'sesepa', 'bathing soap'],
    is: /soap|(protex|lifebuoy|lux|dettol|detoll|dove|sunlight).* ?(175g?|150g|100g|90g)\b|lux single|beauty cream bar/, not: /powder|laundry|roll|baby oil/ },
  { id: 'dish', label: 'Dishwashing liquid', icon: '🧽', say: ['dishwashing', 'dishwashing liquid', 'dish soap', 'washing liquid', 'sunlight liquid'], is: /dish ?washing|dish washing|sunlight 750ml/, not: /basin/ },
  { id: 'nappies', label: 'Nappies', icon: '👶', say: ['nappies', 'nappy', 'diapers', 'diaper', 'baby nappies', 'pampers', 'pamper'],
    is: /napp(y|ies)|diaper|huggies|pampers/, not: /wipes|adult|cream/ },
  { id: 'pads', label: 'Sanitary pads', icon: '🌸', say: ['pads', 'sanitary pads', 'sanitary towels', 'sanitary', 'period pads'], is: /kotex|always|stayfree|lil-?lets|\bpads\b/, not: /steel ?wool|armbrillo|brake/ },
  { id: 'candles', label: 'Candles', icon: '🕯️', say: ['candles', 'candle', 'amakhandlela', 'dikerese'], is: /candle|^japster cand/, not: /\bled\b|ellies|birthday|bright wishes|ausma|holder/ },
  { id: 'gas', label: 'Gas exchange', icon: '🔥', say: ['gas', 'gas refill', 'refill gas', 'gas exchange', 'igesi'], is: /^gas (\d.*exchange|exchange)/, not: /combo|cooking top/ },
  { id: 'elec', label: 'Prepaid electricity', icon: '⚡', say: ['electricity', 'prepaid electricity', 'lights', 'ugesi', 'motlakase', 'power'], is: /prepaid electricity/, not: /^$/ },
  { id: 'airtime', label: 'Airtime', icon: '📱', say: ['airtime', 'air time', 'recharge'], is: /^airtime r/, not: /^$/ },
  { id: 'voucher', label: 'Vouchers', icon: '🎟', say: ['voucher', 'vouchers', 'ott', 'unipin', 'google play', 'netflix', 'showmax', 'spotify', 'playstation', 'roblox', 'uber', 'one voucher'], is: /^$/, not: /^$/ },
  { id: 'smoke', label: 'Smoking products', icon: '🚫', say: ['cigarette', 'cigarettes', 'cigs', 'tobacco', 'snuff', 'vape', 'vapes', 'hookah', 'hubbly', 'rizla', 'rolling papers', 'nicotine', 'zyn', 'stuyvesant', 'dunhill', 'marlboro', 'courtleigh', 'rothmans', 'pall mall', 'ntsu', 'sekerete', 'isigarethe'], is: /^$/, not: /^$/ },
  { id: 'data', label: 'Data', icon: '📶', say: ['data', 'data bundle', 'data bundles', 'bundles'], is: /\bdata\b|\d+ ?(gb|mb)\b|\b\d+g\b.*(vodacom|mtn|cell c|telkom)/, not: /usb|flash|memory|cable/ },
  { id: 'globes', label: 'Globes', icon: '💡', say: ['globe', 'globes', 'bulb', 'bulbs', 'light bulb'], is: /bulb|globe|led candle|candle led/, not: /holder|syringe|enema/ },
  { id: 'teeth', label: 'Toothpaste', icon: '🦷', say: ['toothpaste', 'tooth paste'], is: /toothpaste|colgate|aquafresh|close ?up|sensodyne|pepsodent/, not: /brush|wash/ },
  { id: 'biscuits', label: 'Biscuits', icon: '🍪', say: ['biscuit', 'biscuits', 'cookies', 'amabhisikidi'], is: /bis[ck]uit|buscuit|bicuit|cookies|bakers/, not: /cadbury|dairy ?milk|cutter/ },
  { id: 'choc', label: 'Chocolate', icon: '🍫', say: ['chocolate', 'chocolates', 'choc'], is: /choc|cadbury|dairy ?milk|\baero\b|kit ?kat|bar one|lunch bar|milky ?bar|top ?deck/, not: /noodle|shake|coco ?pops|por+i?d+ge|instant chocolate|cerelac|nestum|biscuit|cookie|coffee|capp|mocha|yog|custard|muffin|cake|wafer|flour|oats|cereal|rusk|ice cream|future ?life|corn ?flakes|milo|drink|body|colou?r|clover|bliss|hot choc|magnum|super m|nesquik|porrige/ },
  { id: 'water', label: 'Water', icon: '💧', say: ['water', 'still water', 'amanzi', 'metsi'], is: /\bwater\b/, not: /soda|tonic|tuna|prepaid|micellar|gripe|proof|hot water|kuke|tank/ },
  { id: 'juice', label: 'Juice', icon: '🧃', say: ['juice', 'fruit juice'], is: /juice|liqui-? ?fruit|\bkrush\b|fruit tree|tropika|ceres/, not: /lemon juice/ },
  { id: 'tomsauce', label: 'Tomato sauce', icon: '🍅', say: ['tomato sauce', 'ketchup'], is: /^(all gold|wellington|heinz|econo|everyday) tomato sauces?\b/, not: /^$/ },
  { id: 'peanut', label: 'Peanut butter', icon: '🥜', say: ['peanut butter', 'peanutbutter'], is: /peanut ?butter/, not: /\bbar\b|biscuit|cookie/ },
  { id: 'jam', label: 'Jam', icon: '🍓', say: ['jam', 'ujamu'], is: /\bjam\b/, not: /^jam\b/ },
  { id: 'fatcake', label: 'Fat cakes', icon: '🧁', say: ['fat cake', 'fatcake', 'fat cakes', 'fatcakes', 'vetkoek', 'vet koek', 'magwinya', 'amagwinya', 'amagwenya'], is: /\bfat ?cakes?\b/, not: /^$/ },
  { id: 'weetbix', label: 'Weet Bix', icon: '🥣', say: ['weetbix', 'weet bix', 'wheat bix', 'wheatbix'], is: /weet ?bix/, not: /^$/ },
  { id: 'longlife', label: 'Long life milk', icon: '🥛', say: ['long life milk', 'longlife milk', 'long life', 'uht milk', 'uht'], is: /\buht\b|long ?life/, not: /juice|bulb|battery/ },
  { id: 'books', label: 'Exercise books', icon: '📓', say: ['exercise book', 'exercise books', 'school book', 'school books', 'counter book', 'counter books', 'maths book'], is: /quire|(32|72|96|192) ?pages?\b|co(un|u)ter book/, not: /cover|wipes|invoice/ },
  { id: 'mabele', label: 'Mabele', icon: '🌾', say: ['sorghum', 'mabele', 'amabele', 'ting'], is: /mabel[ea]/, not: /purity|mageu/ },
  { id: 'tomato', label: 'Tomatoes', icon: '🍅', say: ['tomato', 'tomatoes', 'tamati'], is: /^tomatos?$/, not: /^$/ },
];
// Where a type lives, so "data" never pulls in a USB cable
const TYPE_CATS = { data: /Airtime/, airtime: /Airtime/, soap: /Health|Household|Baby/, tea: /Food|Household|Other|Electrical/, chips: /Food|Snacks|Fridge/, gas: /Household/, globes: /Electrical|Household|Other/, books: /Stationery|Other/, longlife: /Fridge|Drinks|Health/, nappies: /Baby|Health|Other/, water: /Drinks|Other/, choc: /Food|Snacks|Fridge|Other|Electrical/, juice: /Drinks|Fridge|Other|Food/ };

// Same product, different name
const SAME = [[/\bcoca[- ]?cola\b/, 'coke'], [/\bcoke\b/, 'coca cola'], [/\bachaa?r\b/, 'atchar'], [/\bjik\b/, 'bleach'], [/\b1 ?voucher\b/, 'one voucher']];

// ---- Words -----------------------------------------------------------------
const NUM_WORDS = { litre: 'l', liter: 'l', litres: 'l', liters: 'l', ltr: 'l', lt: 'l', l: 'l', kgs: 'kg', kilo: 'kg', kilos: 'kg', kg: 'kg', grams: 'g', gram: 'g', gr: 'g', g: 'g', ml: 'ml' };
function normalise(s) {
  return String(s).toLowerCase()
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/(\d+(?:\.\d+)?)\s*(litres?|liters?|ltr|lt|l|kgs?|kilos?|grams?|gr|g|ml)\b/g, (_, n, u) => ' ' + n + (NUM_WORDS[u] || u) + ' ')
    .replace(/['’`"]/g, '')
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9.+ ]+/g, ' ')
    .replace(/\.(?!\d)/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
// "tomatoes" and "tomatos" and "tomato" all meet at the same stem
const stem = (w) => (w.length > 3 && !/\d/.test(w)) ? w.replace(/oes$/, 'o').replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w;

// Is a within one or two slips of b? (swapped, missing, extra or wrong letter)
function near(a, b) {
  const max = a.length >= 7 ? 2 : 1;
  if (Math.abs(a.length - b.length) > max || a[0] !== b[0]) return false;
  let prev2 = null, prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (prev2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], prev2[j - 2] + 1);
      if (row[j] < best) best = row[j];
    }
    if (best > max) return false;
    prev2 = prev; prev = row;
  }
  return prev[b.length] <= max;
}

// ---- Index: done once, when the products load ---------------------------------
const SAY = [];                       // [stemmed words of a phrase, type], longest first
let vocabulary = [];                  // every word used in a product name
function indexProducts(list) {
  const words = new Set();
  for (const p of list) {
    p.norm = normalise(p.name);
    p.words = p.norm.split(' ').map(stem);
    p.words.forEach(w => { if (w.length > 3 && !/\d/.test(w)) { words.add(w); counts.set(w, (counts.get(w) || 0) + 1); } });
    const low = p.norm;
    p.types = TYPES.filter(t => (!TYPE_CATS[t.id] || TYPE_CATS[t.id].test(p.catName)) && t.is.test(low) && !t.not.test(low)).map(t => t.id);
  }
  SAY.length = 0;
  TYPES.forEach(t => t.say.forEach(s => SAY.push([normalise(s).split(' ').map(stem), t])));
  SAY.sort((a, b) => b[0].length - a[0].length);
  SAY.forEach(([w]) => w.forEach(x => x.length > 3 && words.add(x)));
  vocabulary = [...words];
}

// Which everyday thing is in the query, and what is left over ("milk 2l" is milk, plus 2l)
function readQuery(tokens) {
  for (const [phrase, type] of SAY) {
    const at = tokens.findIndex((_, i) => phrase.every((w, k) => tokens[i + k] === w));
    if (at >= 0) return { type, rest: tokens.filter((_, i) => i < at || i >= at + phrase.length), phrase };
  }
  return { type: null, rest: tokens, phrase: [] };
}

function scoreWords(p, tokens) {
  let score = 0;
  for (const t of tokens) {
    if (p.words.includes(t)) score += p.words[0] === t ? 5 : 4;
    else if (p.words.some(w => w.startsWith(t))) score += 2;
    else if (t.length > 3 && p.norm.includes(t)) score += 1;
    else if (p.code === t) score += 9;
    else return 0;
  }
  return score || 1;
}

// Returns { items, also, type, corrected }: "items" are the best matches, "also" is everything else that has the words
function searchProducts(list, raw) {
  const tokens = normalise(raw).split(' ').filter(Boolean).map(stem);
  if (!tokens.length) return { items: list, also: [], type: null, corrected: '' };
  const run = (toks) => {
    const { type, rest, phrase } = readQuery(toks);
    const items = [], also = [];
    for (const p of list) {
      const typed = type && p.types.includes(type.id);
      const words = scoreWords(p, toks);
      if (typed && (!rest.length || scoreWords(p, rest))) items.push([p, 10 + words + (rest.length ? scoreWords(p, rest) : 0) + p.hot * 9]);
      else if (words) (type ? also : items).push([p, words + p.hot]);
    }
    // "tomato relish": nothing is that kind of thing, so what has the words becomes the answer, under the words they typed
    if (type && !items.length && also.length && list.some(p => p.types.includes(type.id))) {
      return { items: also.sort((a, b) => b[1] - a[1]).map(x => x[0]), also: [], type: null, phrase: [] };
    }
    // A brand that is also a word for a type ("simba", "huggies"): keep that brand on top
    const by = (a, b) => b[1] - a[1];
    return { items: items.sort(by).map(x => x[0]), also: also.sort(by).map(x => x[0]), type, phrase };
  };
  let r = run(tokens), corrected = '';
  if (!r.type) {   // coke and coca cola are the same bottle
    const other = SAME.find(([re]) => re.test(raw.toLowerCase()));
    if (other) {
      const more = run(normalise(raw.toLowerCase().replace(other[0], other[1])).split(' ').map(stem)).items;
      r.items = [...r.items, ...more.filter(p => !r.items.includes(p))];
    }
  }
  // One lonely hit on a misspelt name ("suger") should not hide the shelf of sugar
  if (!r.type && r.items.length < 3 && tokens.length === 1 && tokens[0].length > 3 && !/\d/.test(tokens[0])) {
    const hit = SAY.find(([w]) => w.length === 1 && w[0].length > 3 && w[0] !== tokens[0] && near(tokens[0], w[0]));
    if (hit) { const own = r.items; r = run(hit[0]); r.items = [...own.filter(p => !r.items.includes(p)).length ? r.items.concat(own) : r.items]; corrected = hit[0][0]; }
  }
  if (!r.items.length && !r.also.length) {
    const fixed = tokens.map(t => {
      if (/\d/.test(t) || t.length < 4 || vocabulary.includes(t)) return t;
      return vocabulary.filter(w => near(t, w)).sort((a, b) => commonness(b) - commonness(a))[0] || t;
    });
    if (fixed.join() !== tokens.join()) { r = run(fixed); corrected = fixed.join(' '); }
  }
  return { ...r, corrected: r.items.length || r.also.length ? corrected : '' };
}
const counts = new Map();             // how many products use a word: the likelier spelling wins
const commonness = (w) => (SAY.some(([p]) => p.includes(w)) ? 1e6 : 0) + (counts.get(w) || 0);




// ---- Price per kilogram or litre --------------------------------------------
// Worked out from the size in the product's own name, and only where that size is plain.
const PER = { maize: 1, rice: 1, sugar: 1, flour: 1, oil: 1, milk: 1, powder: 1, amasi: 1, marg: 1, beans: 1, cooldrink: 1, water: 1, soya: 1, tea: 1, coffee: 1 };
function unitPrice(p) {
  if (p.price == null || !p.types.some(t => PER[t])) return null;
  const n = p.norm;
  if (/\d ?x ?\d|\d+ ?s\b|\bpack\b|combo|\+|\bfree\b/.test(n)) return null;      // packs of several: the size is not clear
  const sizes = [...n.matchAll(/(?:^| )(\d+(?:\.\d+)?)(kg|g|l|ml)(?= |$)/g)];
  if (sizes.length !== 1) return null;
  const v = +sizes[0][1], u = sizes[0][2];
  const size = u === 'kg' || u === 'l' ? v : v / 1000;
  if (!(size >= 0.2 && size <= 50)) return null;
  return { value: p.price / size, unit: u === 'kg' || u === 'g' ? 'kg' : 'litre' };
}

if (typeof module !== 'undefined') module.exports = { TYPES, normalise, stem, near, indexProducts, searchProducts, unitPrice };
