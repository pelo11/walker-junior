// =====================================================================
//  SHOP SETTINGS: used by the shop (index.html) and the legal page (legal.html).
//  Anything left '' shows as "to be confirmed". FILL ALL TODOs BEFORE GOING LIVE.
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
  lastOrderMins: 30,         // online orders stop this many minutes before closing (19:30 / 13:30)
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
