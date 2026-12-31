// Screenshots: every picture frame turns through its images by itself, like a slideshow.
// A frame is [data-ms], how long each image stays. Inside, each [data-track] holds images (or quotes) that change
// together. It waits while off screen, hovered, focused or enlarged, and never starts with reduced motion.
// Clinavis also has readers: once someone picks a tab, it stays with that reader's images.
{
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const make = (tag, props) => Object.assign(document.createElement(tag), { type: 'button', ...props });

// The larger view, shared by every frame
const big = document.createElement('dialog'); big.className = 'big'; big.setAttribute('aria-label', 'Screenshot');
big.innerHTML = '<img alt=""><p aria-live="polite"></p><button type="button" class="prev" aria-label="Previous image">‹</button><button type="button" class="next" aria-label="Next image">›</button><button type="button" class="shut" aria-label="Close">✕</button>';
document.body.append(big);
let set = [], at = 0;
const put = i => { at = (i + set.length) % set.length; const im = set[at], pic = big.firstChild; pic.src = im.dataset.full || im.src; pic.alt = im.alt; big.children[1].textContent = im.alt; };
const enlarge = (imgs, i) => { set = imgs; put(i); big.classList.toggle('one', imgs.length < 2); big.showModal(); };
big.querySelector('.prev').onclick = () => put(at - 1); big.querySelector('.next').onclick = () => put(at + 1);
big.querySelector('.shut').onclick = () => big.close(); big.onclick = e => e.target === big && big.close();
big.onkeydown = e => { if (e.key === 'ArrowLeft') put(at - 1); if (e.key === 'ArrowRight') put(at + 1); };

// The architecture diagrams in "Look inside" are plain links that open here
document.querySelectorAll('a.plan').forEach(a => a.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); enlarge([{ src: a.href, alt: a.dataset.alt, dataset: {} }], 0); });

document.querySelectorAll('[data-ms]').forEach(box => {
  const tracks = [...box.querySelectorAll('[data-track]')].map(t => [...t.children]), imgs = [...box.querySelectorAll('[data-track] img')];
  const count = Math.max(...tracks.map(t => t.length)), even = tracks.every(t => t.length === count);
  const tabs = [...box.querySelectorAll('.tabs button')], reader = i => tracks[0][i].dataset.r;
  let now = 0, only = null, away = true, hover = false;
  const ctl = make('div', { className: 'ctl' }), dots = even ? tracks[0].map((_, i) => make('button', { className: 'pip', onclick: () => show(i) })) : [];
  dots.forEach((d, i) => d.setAttribute('aria-label', `Show image ${i + 1} of ${count}`));
  const grow = make('button', { className: 'grow', innerHTML: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.500 2H14V6.500M14 2 9 7M6.500 14H2V9.500M2 14 7 9"/></svg>', onclick: () => enlarge(imgs, Math.max(0, imgs.findIndex(im => im.classList.contains('on')))) });
  grow.setAttribute('aria-label', 'See this image larger');
  ctl.append(...dots, grow); box.append(ctl);
  const show = i => {
    now = i;
    tracks.forEach(t => t.forEach((e, n) => { const on = n === i % t.length; e.classList.toggle('on', on); e.setAttribute('aria-hidden', !on); }));
    dots.forEach((d, n) => d.setAttribute('aria-current', n === i));
    tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.v === reader(i)));
    if (only !== null) only = reader(i);
  };
  const turns = tracks.map(t => t.length).reduce((a, b) => { let x = a, y = b; while (y) [x, y] = [y, x % y]; return a * b / x; });   // tracks of 6 and 4 meet again after 12
  const next = () => { let i = now; do i = (i + 1) % turns; while (only !== null && reader(i) !== only); if (i !== now) show(i); };
  tabs.forEach(t => t.onclick = () => { only = t.dataset.v; show(tracks[0].findIndex(e => e.dataset.r === only)); });
  imgs.forEach((im, i) => im.onclick = () => enlarge(imgs, i));
  show(0);
  if (calm) return;
  new IntersectionObserver(([e]) => { away = !e.isIntersecting; }, { threshold: .25 }).observe(box);
  box.addEventListener('pointerenter', e => { hover = e.pointerType === 'mouse'; }); box.addEventListener('pointerleave', () => { hover = false; });
  setInterval(() => { if (!away && !hover && !document.hidden && !big.open && !box.querySelector(':focus-visible')) next(); }, +box.dataset.ms);
});
}
