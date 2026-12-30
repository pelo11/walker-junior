// =====================================================================
//  MOTION: small movements that answer a question the customer has.
//  arc()  "did it go in the basket?"     roll()  "what is my total now?"
//  flip() "where did that row go?"       Everything stops for people who
//  ask their phone for less motion, and nothing waits for a movement to end.
// =====================================================================
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const canMove = (el) => !!(el && el.animate) && !calm();

// Send a copy of the picture from the product to the basket, along a curve.
// Two nested boxes, one per direction with its own easing, make the curve.
function arc(from, to, content) {
  if (!canMove(document.body) || !from || !to) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  if (!b.width || !a.width) return;
  const x = document.createElement('span'), y = document.createElement('span');
  x.className = 'fly'; x.setAttribute('aria-hidden', 'true'); y.textContent = content; x.append(y);
  x.style.left = a.left + a.width / 2 - 16 + 'px'; x.style.top = a.top + a.height / 2 - 16 + 'px';
  document.body.append(x);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const o = { duration: 420, fill: 'forwards' };
  x.animate([{ transform: 'none' }, { transform: `translateX(${dx}px)` }], { ...o, easing: 'linear' });
  y.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${dy}px) scale(.5)`, opacity: .4 }], { ...o, easing: dy > 0 ? 'cubic-bezier(.5,-.35,.9,.6)' : 'cubic-bezier(.1,.6,.4,1)' })
    .finished.catch(() => {}).then(() => x.remove());
}

// Only the digits that changed roll, up when the number grows and down when it shrinks.
// Screen readers get the plain number from the label, never the moving parts.
function roll(el, text, up = true) {
  const old = el.dataset.now || '';
  if (old === text) return;
  el.dataset.now = text;
  const label = document.createElement('span'); label.className = 'sr-only'; label.textContent = text;
  const show = document.createElement('span'); show.setAttribute('aria-hidden', 'true'); show.className = 'roll';
  const shift = text.length - old.length;                 // line the digits up from the right
  [...text].forEach((ch, i) => {
    const cell = document.createElement('span'); cell.textContent = ch; show.append(cell);
    if (old && ch !== old[i - shift] && /\d/.test(ch) && canMove(cell))
      cell.animate([{ transform: `translateY(${up ? 70 : -70}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 220, delay: (text.length - 1 - i) * 18, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
  });
  el.replaceChildren(label, show);
}

// Change a list, and let every row travel from where it was to where it is now.
// Used when a row is removed and when Undo puts it back in the same place.
function flip(list, key, change, mark) {
  const was = new Map([...list.children].map(n => [n.dataset[key], n.getBoundingClientRect().top]));
  change();
  if (!canMove(list)) return;
  const ease = { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' };
  for (const n of list.children) {
    const id = n.dataset[key], before = was.get(id);
    if (before === undefined) n.animate([{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], ease);
    else { const d = before - n.getBoundingClientRect().top; if (d) n.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], ease); }
    if (mark && id === mark) n.classList.add('row--back');
  }
}
