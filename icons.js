// =====================================================================
//  PRODUCT ICONS: one easy-to-recognise picture per product, picked from its name.
//  First matching rule wins. If nothing matches, the category's icon is used.
//  To fix an icon: add or move a rule (higher = checked first).
//  Only pictures from 2018 or earlier are used, so older phones can show them all.
//  Everyday things (milk, bread, soap) take their picture from TYPES in search.js.
// =====================================================================
const FOOD = ['Food Cupboard', 'Bread & Bakery', 'Fridge & Freezer', 'Drinks', 'Snacks & Sweets', 'Baby', 'Other'];
const DRINKS = ['Drinks', 'Fridge & Freezer', 'Other'];
const ANY = null;

const ICON_RULES = [
  // ---- Airtime & Data ----
  [/electricity|prepaid power/, '⚡', ['Airtime & Data']],
  [/data|gig|\bmb\b|bundle|whatsapp|social|facebook|tiktok/, '📶', ['Airtime & Data']],
  // ---- Pets ----
  [/\bcat\b|whiskas|kitten|catmor/, '🐈', ['Pets & Animal Feed', 'Other']],
  [/fowl|layer|poultry|chick|mash|pellet/, '🐔', ['Pets & Animal Feed']],
  [/fish/, '🐟', ['Pets & Animal Feed']],
  [/.*/, '🐕', ['Pets & Animal Feed']],
  // ---- Baby ----
  [/nappies|nappy|diaper|huggies|pampers|drynfree|pants/, '👶', ['Baby']],
  [/formula|lactogen|nan\b|infacare|pelargon|bottle|teat/, '🍼', ['Baby']],
  [/wipes/, '🧻', ANY],
  [/cerelac|nestum|cereal|purity/, '🥣', ['Baby']],
  // ---- Snacks & drinks first (so "milk chocolate" is chocolate, "7 Up sugar free" is a drink) ----
  [/chips|simba|doritos|lays|niknak|nik nak|cheese curl|crisps|ghost pop|fritos/, '🍟', FOOD],
  [/choc|cadbury|kit ?kat|bar ?one|lunch ?bar|tex\b|aero|smarties|dairy ?milk/, '🍫', FOOD],
  [/biscuit|bicuit|cookie|bakers|tennis|marie|eet-?sum|romany|choice assorted|crackers?|provita|salticrax/, '🍪', FOOD],
  [/cereal|cornflakes|corn flakes|weet-?bix|\boats\b|pronutro|maltabella|morvite|muesli|jungle oats|porridge/, '🥣', ANY],
  [/\bsweets?\b(?! chill)|liquorice|allsorts|marshmallow|lolly|lollipop|maynards|jelly|gum|halls|candy|toffee|mint|wine gums|chappies|sugus/, '🍬', FOOD],
  [/water|aquelle|bonaqua|valpre/, '💧', DRINKS],
  [/juice|tropika|liqui|ceres|oros|squash|cordial|fruit/, '🧃', DRINKS],
  [/energy|switch|red ?bull|monster|play\b|dragon|score/, '⚡', DRINKS],
  [/\bcola\b|\bcoke\b|fanta|sprite|krush|stoney|pepsi|iron brew|creme soda|cream soda|\b7 ?up\b|schweppes|mirinda/, '🥤', ANY],
  [/soda|ginger|sparkling/, '🥤', DRINKS],
  // ---- Food ----
  [/noodle/, '🍜', FOOD],
  [/soup/, '🍲', FOOD],
  [/peanut butter/, '🥜', FOOD],
  [/ice ?cream|cornetto|magnum/, '🍦', FOOD],
  [/bread|loaf|\bbuns?\b|rolls|vetkoek/, '🍞', FOOD],
  [/flour/, '🌾', FOOD],
  [/muffin|cake|doughnut|donut/, '🧁', FOOD],
  [/\bmilk\b|\bmaas\b|amasi|yog(h)?urt|dairy|full cream|low fat|\bnido\b|cremora|creamer/, '🥛', FOOD],
  [/cheese/, '🧀', FOOD],
  [/\beggs?\b/, '🥚', FOOD],
  [/butter|\bmarg|\brama\b|\bflora\b|\bstork\b/, '🧈', FOOD],
  [/salt|spice|curry|aromat|pepper|knorrox|stock|robertsons|rajah|masala|vinegar/, '🧂', FOOD],
  [/pilchard|tuna|sardine|lucky star|fish/, '🐟', FOOD],
  [/chicken|wings|drumstick|nugget/, '🍗', FOOD],
  [/boerewors|sausage|polony|vienna|russian|mince|beef|steak|meat/, '🥩', FOOD],
  [/\brice\b/, '🍚', FOOD],
  [/maize|mealie|\bpap\b|iwisa|white star|\bace\b(?!.*candle)|\bsamp\b/, '🌽', FOOD],
  [/\bsugar\b(?! free)/, '🍯', FOOD],
  [/\boil\b/, '🌻', FOOD],
  [/tomato sauce|tomato paste|tomatoes|all gold/, '🍅', FOOD],
  [/beans|\bpeas\b|\btin\b|\bcan\b|spaghetti|mixed veg|chakalaka|\bkoo\b/, '🥫', FOOD],
  [/\btea\b|rooibos|five roses|\bglen\b|\bjoko\b/, '🍵', FOOD],
  [/coffee|ricoffy|nescafe|frisco|milo|cocoa/, '☕', FOOD],
  [/\bjam\b|honey|golden syrup/, '🍯', FOOD],
  [/peanut|nuts|cashew|almond/, '🥜', FOOD],
  [/dairy ?milk|cadbury|milky ?bar|\baero\b/, '🍫', ANY],
  // ---- Household ----
  [/toilet|tissue|serviette|paper towel|twinsaver|baby soft/, '🧻', ANY],
  [/doom|insect|rattex|mortein|baygon|roach|mosquito|fly\b/, '🐜', ANY],
  [/candle/, '🕯️', ANY],
  [/match|lighter|firelighter|fire lighter/, '🔥', ANY],
  [/\bgas\b|paraffin|stove/, '🔥', ANY],
  [/washing powder|\bomo\b|\bsurf\b|ariel|\bmaq\b|sta-?soft|fabric|softener|\bskip\b/, '🧺', ANY],
  [/soap|protex|lifebuoy|\blux\b|geisha|sunlight bar|green bar/, '🧼', ANY],
  [/broom|mop|brush(?!.*(tooth|paint))/, '🧹', ['Household & Cleaning']],
  [/bucket|basin|bath\b/, '🛁', ANY],
  [/\bplates?\b|cup\b|mug|knife|spoon|fork|\bpot\b|pan\b|bowl|glass|jug/, '🍽️', ['Household & Cleaning']],
  [/bags?\b|refuse|plastic/, '🛍️', ['Household & Cleaning']],
  [/polish|kiwi|shoe/, '👞', ANY],
  [/sponge|scourer|steel wool|dishwash|cleaner|handy andy|bleach|jik|domestos|harpic|pine gel|sunlight|liquid|vim|mr min/, '🧽', ANY],
  // ---- Health & Beauty / Hair ----
  [/toothpaste|colgate|aquafresh|close ?up|toothbrush|mouthwash/, '🦷', ANY],
  [/tablet|syrup|cough|panado|grandpa|disprin|lennon|drops|anadin|painblok|compral|rennie|eno\b|benylin|vicks|med|stopayne|laxa|brooklax|capsule/, '💊', ANY],
  [/plaster|bandage|elastoplast|cotton wool|gauze/, '🏥', ANY],
  [/razor|shav|blade|gillette|\bbic\b(?!.*(lighter|pen))/, '🧔', ANY],
  [/pads|kotex|always|tampon|lil-?lets|panty/, '🌸', ANY],
  [/paint|roller/, '🖌️', ANY],
  [/perfume|cologne|deo|roll ?on|spray|shield|axe|brut|musk|status|addiction/, '🌬️', ['Health & Beauty']],
  [/braid|weave|afrotex|darling|yaki|yaky|twist|wig|piece|locs|crochet|ombre|xpression/, '💇', ANY],
  [/comb|hair ?band|bobby|clip/, '💇', ANY],
  // ---- Electrical, phone, stationery ----
  [/bulb|globe|\bled\b|light|torch|lamp/, '💡', ANY],
  [/batter|eveready|duracell|energizer/, '🔋', ANY],
  [/charger|cable|usb|type ?c|lightning|plug|socket|extension|adaptor|adapter|multi ?plug/, '🔌', ANY],
  [/earphone|headphone|headset|speaker|earbud|aux/, '🎧', ANY],
  [/kettle/, '♨️', ANY],
  [/padlock|lock\b|key\b/, '🔒', ANY],
  [/drill|screw|nail|bolt|nut\b|washer|rawl|fisher/, '🔩', ANY],
  [/hammer|spanner|pliers|saw\b|tool|screwdriver|chisel/, '🔨', ANY],
  [/tape|glue|silicone|epoxy|pratley/, '📎', ['Electrical & Hardware', 'Stationery']],
  [/pipe|hose|tap\b|valve|elbow|tee\b/, '🚰', ANY],
  [/cement|concrete|brick|sand|tile/, '🧱', ANY],
  [/book|quire|exercise|note ?pad|notebook|diary|counter/, '📓', ANY],
  [/pen\b|pens\b|pencil|marker|crayon|koki|highlighter|rubber|eraser|sharpener/, '✏️', ANY],
  [/scissor/, '✂️', ANY],
  [/envelope/, '✉️', ANY],
  [/file|folder|cover/, '📁', ['Stationery']],
  [/wrap|gift|card\b/, '🎁', ['Stationery']],
];

const CATEGORY_ICONS = {
  'Food Cupboard': '🥫', 'Bread & Bakery': '🍞', 'Fridge & Freezer': '🧊', 'Drinks': '🥤',
  'Snacks & Sweets': '🍬', 'Household & Cleaning': '🧽', 'Health & Beauty': '🧴', 'Baby': '👶',
  'Hair': '💇', 'Airtime & Data': '📱', 'Electrical & Hardware': '🔧', 'Phone Accessories': '📱',
  'Stationery': '✏️', 'Pets & Animal Feed': '🐾', 'Other': '🛒',
};

function productIcon(name, catName) {
  const n = name.toLowerCase();
  for (const [re, icon, cats] of ICON_RULES) {
    if ((!cats || cats.includes(catName)) && re.test(n)) return icon;
  }
  return CATEGORY_ICONS[catName] || '🛒';
}
