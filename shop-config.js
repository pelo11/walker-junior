// =====================================================================
//  SHOP SETTINGS: used by the shop (index.html) and the legal page (legal.html).
//  Anything left '' shows as "to be confirmed".
// =====================================================================
const SHOP = {
  name: 'Walker Juniors',
  tradingName: 'Walker Juniors General Dealer',   // shop name customers see (confirmed 2026-12-03)
  whatsapp: '27640677858',   // shop's WhatsApp for orders, international format, no + or spaces
  whatsappDisplay: '064 067 7858',
  phoneDisplay: '011 986 1181',
  phone: '+27119861181',
  address: '1028 Masiane St, Molapo, Soweto, 1868',
  hours: 'Open daily 08:00 – 20:00 · Public holidays 08:00 – 14:00',   // confirmed 2026-12-03
  close: '20:00',            // normal closing time (every day, weekends too)
  holidayClose: '14:00',     // public holiday closing time
  lastOrderMins: 60,         // online orders stop this many minutes before closing (19:00 / 13:00), as the shop asked 2026-12-30
  lastPickupMins: 0,         // the last pickup time is this many minutes before closing (0 = at closing time)
  open: '08:00',             // opening time (earliest collection)
  packMins: 30,              // earliest collection = now + this many minutes (time to pack)
  collectWindowMins: 60,     // order must be collected within this long after the confirmed time (master, 2026-12-06)
  // SA public holidays (incl. Monday when one falls on a Sunday). ⚠️ Add next year's dates each December.
  publicHolidays: [
    '2026-12-16', '2026-12-25', '2026-12-26',
    '2027-01-01', '2027-03-21', '2027-03-22', '2027-03-26', '2027-03-29', '2027-04-27', '2027-05-01',
    '2027-06-16', '2027-08-09', '2027-09-24', '2027-12-16', '2027-12-25', '2027-12-26', '2027-12-27',
  ],
  orderPrefix: 'WJ',

  // Barcodes to keep off the website without deleting them from products.json
  // Gas is sold online as an exchange only (2026-12-30), so the refill lines stay off.
  hideCodes: ['GAS1', 'GAS3', 'GAS5', 'G19', 'GAS4', 'GAS6', 'GAS7', 'GAS9', 'GAS12', 'GAS14', 'GAS48'],
  // Products to keep off the website by name. Airtime and vouchers are not sold online (2026-12-30),
  // so this also covers top-ups listed under a network's name, such as "MTN Topup" or "Virtual Cell C R10".
  hideNames: [
    /\bairtime\b/i, /^(?!playstation).*\btop ?up\b|^cell ?c top$/i, /call-a-lot|supacharge|chat4change|ringas/i,
    /^virtual (cell ?c|mtn|vodago|world call) r ?\d+$/i, /^r ?\d+ (cell ?c|mtn|voda(com)?|telkom)$/i,
    /recharge voucher|all in one 30 recharge|world call|^wcall r|blu payment|^freeme boost/i,
    // Vouchers: anything that is a printed code for games, streaming, rides or online accounts
    /voucher/i, /^(r ?\d+ )?uni ?pin\b/i, /^ott r/i,
    /^(google play|netflix|showmax|spotify|deezer|roblox|pubg|steam|top tv|uber|playstation (plus|wallet))\b.* r\d+$/i,
    // Smoking goods, in case a new product list brings them back
    /cigar|tobacco|snuff|\bvap(e|es|ing)\b|\bveev\b|hookah|hubbly|smoking mix|nicotine|rizla|\bntsu\b/i,
  ],
  // This aisle is not sold online (2026-12-30: airtime, vouchers, data and electricity).
  // Only the real goods that were filed in it stay, each in the aisle where a customer would look.
  splitAisle: { 'Airtime & Data': [
    [/\bsim( card)?$|flash drive/i, 'Phone Accessories'], [/^combo pepsi/i, 'Drinks'], [/^(fish|russian) combo/i, 'Snacks & Sweets'],
    [/^gas combo|gas combo$/i, 'Household & Cleaning'], [/^(maggi|rajah)\b/i, 'Food Cupboard'],
  ] },
  // Front page: the shop's most bought items, at most three of a kind. The shop sends a new list when this changes.
  popular: ['1', '6009208000069', '6001710010253', 'PP', '6001710010192', '6001253010178', 'EG6', '5449000025173', '11', '500'],
  // What a customer reads when they search for something the website does not sell
  notOnline: { airtime: ["Airtime isn't sold on this website", 'Ask at the till when you collect your order.'],
    voucher: ["Vouchers aren't sold on this website", 'Ask at the till when you collect your order.'],
    data: ["Data isn't sold on this website", 'Ask at the till when you collect your order.'],
    elec: ["Electricity isn't sold on this website", 'Ask at the till when you collect your order.'],
    smoke: ["Smoking products aren't sold on this website", 'Try another search, or go back to all aisles.'] },
  // Wording changed on the website only, as [pattern, new words]. The barcode, and so the till, stays the same.
  rename: [],

  // ---- Legal details (ECTA s43 + POPIA). Get these from the owner. ----
  legalName: 'Walker Junior General Dealer',   // as given by owner 2026-12-03
  legalStatus: 'Close Corporation (CC)',      // confirmed 2026-12-03
  regNo: 'CK1991/000061/23',                  // confirmed 2026-12-03
  email: 'walkerjunior@mweb.co.za',
  infoOfficer: 'Lesley Motsamai',             // owner (confirmed 2026-12-03)
  payment: 'Cash or card at the till',   // confirmed 2026-12-03
  holdOrdersUntil: '1 hour after your confirmed collection time (or closing time, if that is sooner)',   // 2026-12-06
  chatRetention: '3 months',              // confirmed 2026-12-03
};

const TBC = 'to be confirmed';
// Fills every <… data-shop="key"> with that setting, and tel:/mailto: links
function fillShopDetails() {
  document.querySelectorAll('[data-shop]').forEach(el => (el.textContent = SHOP[el.dataset.shop] || TBC));
  document.querySelectorAll('[data-shop-tel]').forEach(el => (el.href = 'tel:' + SHOP.phone));
  document.querySelectorAll('[data-shop-mail]').forEach(el => {
    if (SHOP.email) { el.href = 'mailto:' + SHOP.email; el.textContent = SHOP.email; }
    else el.replaceWith(document.createTextNode(TBC));
  });
  document.querySelectorAll('.year').forEach(el => (el.textContent = new Date().getFullYear()));
}
