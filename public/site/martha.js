// Martha: a cut-paper character. Use: Martha.mount(button), Martha.mood(name)
// Moods: idle, curious, think, talk, happy, sleep, pet
// Petting: stroke her with the cursor, or a finger on a phone
{
// Each part: [class, svg]. "cut" parts also get a paper-coloured edge, like something cut out with scissors.
const eye = (x, y, rx, ry, px, py) => `<g class="m-eye" style="transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="var(--m-eye)"/><g class="m-pupil"><ellipse cx="${x}" cy="${y}" rx="${px}" ry="${py}" fill="#14231b"/><circle cx="${x + 1.5}" cy="${y - 2.6}" r="1.4" fill="#fff"/></g></g>`;
const smile = (x, y, w) => `<path class="m-smile" d="M${x - w} ${y + 2}Q${x} ${y - w} ${x + w} ${y + 2}" />`;
const shut = (x, y, w) => `<path class="m-shut" d="M${x - w} ${y}Q${x} ${y + w * .8} ${x + w} ${y}" />`;
const LOOKS = {
 cat: {
  cut: [
   ['m-step m-tailw', '<path d="M82 88C106 86 110 62 99 46" class="m-line"/>'],
   ['m-step m-legb', '<path d="M34 92H48V119Q48 122 44 122H38Q34 122 34 119Z"/>'],
   ['m-step m-lega', '<path d="M72 92H86V119Q86 122 82 122H76Q72 122 72 119Z"/>'],
   ['m-step m-trunk', '<path d="M60 58C40 58 33 74 33 88C33 102 44 108 60 108S87 102 87 88C87 74 80 58 60 58Z"/>'],
   ['m-step m-lega', '<path d="M43 92H57V123Q57 126 53 126H47Q43 126 43 123Z"/>'],
   ['m-step m-legb', '<path d="M63 92H77V123Q77 126 73 126H67Q63 126 63 123Z"/>'],
   ['m-tail', '<path d="M82 113C116 118 120 86 104 72" class="m-line"/>'],
   ['m-body', '<path d="M60 56C38 58 28 86 28 108Q28 123 43 123H77Q92 123 92 108C92 86 82 58 60 56Z"/>'],
   ['m-head', '<g class="m-earl"><path d="M29 40L27 10Q28 4 34 8L56 24Z"/></g><g class="m-earr"><path d="M91 40L93 10Q92 4 86 8L64 24Z"/></g><path d="M60 17C82 17 95 29 95 46C95 63 80 73 60 73C40 73 25 63 25 46C25 29 38 17 60 17Z"/>'],
  ],
  top: [
   ['m-step m-trunk m-front', '<path d="M60 74C50 76 47 88 48 98Q52 105 60 105T72 98C73 88 70 76 60 74Z" fill="var(--m-light)"/><path d="M38 71Q60 85 82 71" fill="none" stroke="var(--m-accent)" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="81" r="5" fill="var(--m-accent)"/>'],
   ['m-step m-lega m-front', '<path d="M43 118Q43 113 50 113T57 118V123Q57 126 53 126H47Q43 126 43 123Z" fill="var(--m-light)"/>'],
   ['m-step m-legb m-front', '<path d="M63 118Q63 113 70 113T77 118V123Q77 126 73 126H67Q63 126 63 123Z" fill="var(--m-light)"/>'],
   ['m-step m-nape', '<path d="M38 70Q60 80 82 70" fill="none" stroke="var(--m-accent)" stroke-width="5" stroke-linecap="round"/><path d="M36 30L33 18L44 25ZM84 30L87 18L76 25Z" fill="var(--m-soft)"/>'],
   ['m-step m-back', '<path d="M60 98C48 78 74 70 64 46" fill="none" stroke="var(--m-soft)" stroke-width="11" stroke-linecap="round"/>'],
   ['m-body', '<path d="M60 78C48 80 45 94 46 106Q48 116 60 116Q72 116 74 106C75 94 72 80 60 78Z" fill="var(--m-light)"/><path d="M39 123Q39 112 48 112T57 123ZM63 123Q63 112 72 112T81 123Z" fill="var(--m-light)"/><path d="M38 71Q60 85 82 71" fill="none" stroke="var(--m-accent)" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="81" r="5" fill="var(--m-accent)"/>'],
   ['m-head', `<g class="m-earl"><path d="M34 30L32 15L45 24Z" fill="var(--m-accent)"/></g><g class="m-earr"><path d="M86 30L88 15L75 24Z" fill="var(--m-accent)"/></g><path d="M60 17V27M52 18L53 25M68 18L67 25" stroke="var(--m-soft)" stroke-width="3" stroke-linecap="round"/><path d="M60 50C68 50 76 54 75 61C74 68 67 70 60 70S46 68 45 61C44 54 52 50 60 50Z" fill="var(--m-light)"/>${eye(44, 43, 8.5, 9, 4, 6.8)}${eye(76, 43, 8.5, 9, 4, 6.8)}${smile(44, 43, 8)}${smile(76, 43, 8)}${shut(44, 44, 7.5)}${shut(76, 44, 7.5)}<path d="M56 54H64L60 58.500Z" fill="#14231b" stroke="#14231b" stroke-width="1.500" stroke-linejoin="round"/><path class="m-mouth" d="M53 60Q57 64.500 60 59Q63 64.500 67 60"/><ellipse class="m-open" cx="60" cy="63.500" rx="4" ry="4"/><path d="M38 58L20 55M38 62L21 65M82 58L100 55M82 62L99 65" stroke="var(--m-soft)" stroke-width="1.600" stroke-linecap="round"/>`],
  ]},
};
const HELLO = "Hi, I'm Martha.<br>Ask me about Tanmay.";
let root, mood = 'idle', nap, hold, bye;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const layer = (parts, cls) => `<g class="${cls}">${parts.map(([c, s]) => `<g class="${c}">${s}</g>`).join('')}</g>`;
const rest = () => { clearTimeout(nap); nap = setTimeout(() => mood === 'idle' && Martha.mood('sleep'), 45000); };
window.Martha = {
  mount(el) {
    root = el; root.classList.add('martha'); this.look('cat'); this.mood('idle');
    const wake = () => { if (mood === 'sleep' && !hold) this.mood('idle'); rest(); };
    addEventListener('pointermove', e => { wake();
      const b = root.getBoundingClientRect(), x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height * .35), d = Math.hypot(x, y) || 1, k = Math.min(1, d / 160);
      root.style.setProperty('--ex', (x / d * k).toFixed(2)); root.style.setProperty('--ey', (y / d * k).toFixed(2)); }, { passive: true });
    for (const t of ['scroll', 'keydown', 'pointerdown']) addEventListener(t, wake, { passive: true });
    // Petting: about 110px of stroking within a second starts the purr; it fades when the hand stops
    let travel = 0, last = null, calm, dragged = false, hinted = false, hint;
    const free = () => root.getAttribute('aria-expanded') !== 'true' || !['think', 'talk'].includes(mood);   // never interrupts an answer
    root.addEventListener('pointerdown', () => { dragged = false; });
    root.addEventListener('pointermove', e => {
      const now = performance.now();
      if (last && now - last.t < 1000) travel += Math.hypot(e.clientX - last.x, e.clientY - last.y); else travel = 0;
      last = { x: e.clientX, y: e.clientY, t: now };
      if (travel < 110 || !free()) return;
      if (e.buttons || e.pointerType !== 'mouse') dragged = true;
      const b = root.getBoundingClientRect();
      root.style.setProperty('--lean', ((e.clientX - b.left) / b.width - .5).toFixed(2));
      clearTimeout(hint); hinted = true;
      if (mood !== 'pet') { this.hush(); this.mood('pet'); }
      clearTimeout(calm); calm = setTimeout(() => {
        travel = 0; if (mood !== 'pet') return;
        this.mood('happy'); setTimeout(() => mood === 'happy' && this.mood('idle'), 1200);
      }, 900);
    }, { passive: true });
    root.addEventListener('click', e => { if (dragged) { dragged = false; e.stopImmediatePropagation(); } }, true);   // a stroke is not a click
    root.addEventListener('pointerenter', e => {
      if (hinted || e.pointerType !== 'mouse') return;
      hint = setTimeout(() => { if (!free()) return; hinted = true; const b = root.querySelector('.m-hello'), was = b.innerHTML;
        b.textContent = 'You may pet me, if you like.'; root.classList.add('hello'); clearTimeout(bye);
        bye = setTimeout(() => { this.hush(); if (b.textContent.startsWith('You may')) b.innerHTML = was; }, 3500); }, 1600);
    });
    root.addEventListener('pointerleave', () => clearTimeout(hint));
    root.addEventListener('pointerenter', () => ['idle', 'sleep'].includes(mood) && this.mood('curious'));
    root.addEventListener('pointerleave', () => mood === 'curious' && this.mood('idle'));
  },
  // Say hello in a speech bubble. It steps aside after a while and comes back on hover.
  hello(ms = 8000) {
    root.classList.add('hello'); clearTimeout(bye); bye = setTimeout(() => this.hush(), ms);
    this.mood('talk'); setTimeout(() => mood === 'talk' && this.mood('idle'), 1800);
  },
  // Change what the bubble says: a question, or null for the greeting.
  say(q) { const b = root.querySelector('.m-hello'); if (q) b.textContent = q; else b.innerHTML = HELLO; },
  hush() { clearTimeout(bye); root.classList.remove('hello'); },
  look(name) {
    const L = LOOKS[name]; root.dataset.look = name;
    root.innerHTML = `<svg viewBox="8 -4 112 132" aria-hidden="true">${layer(L.cut, 'm-edge')}${layer(L.cut, 'm-cut')}${layer(L.top, 'm-top')}</svg><span class="m-dust" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="m-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="m-z" aria-hidden="true"><i>z</i><i>z</i></span><span class="m-purr" aria-hidden="true"><i>purrr</i><svg viewBox="0 0 24 22"><path d="M12 21C4 15 1 11 1 6.500 1 3 3.500 1 6.500 1 9 1 11 2.500 12 4.500 13 2.500 15 1 17.500 1 20.500 1 23 3 23 6.500 23 11 20 15 12 21Z"/></svg><svg viewBox="0 0 24 22"><path d="M12 21C4 15 1 11 1 6.500 1 3 3.500 1 6.500 1 9 1 11 2.500 12 4.500 13 2.500 15 1 17.500 1 20.500 1 23 3 23 6.500 23 11 20 15 12 21Z"/></svg></span><span class="m-hello" aria-hidden="true">${HELLO}</span>`;
  },
  // Moving: 'down' towards you, 'up' away from you, 'skid' to brake, or null to sit down again.
  // speed is in pixels per millisecond: it sets how fast her legs go, and fast means a run.
  walk(dir, run = false, speed = .6) {
    if (!dir) { delete root.dataset.walk; delete root.dataset.gait; return; }
    if (mood === 'sleep' || mood === 'pet' || mood === 'curious') this.mood('idle');
    if (root.dataset.walk !== dir) { root.dataset.walk = dir; this.hush(); }
    if (run) root.dataset.gait = 'run'; else delete root.dataset.gait;
    const rate = Math.min(1.9, Math.max(.6, run ? .8 + speed * .18 : .55 + speed * .8)), now = performance.now();
    if (now - (this.t || 0) < 110) return; this.t = now;
    for (const a of root.getAnimations({ subtree: true })) if (/^m-(step|sway|bound|gallop)$/.test(a.animationName)) a.playbackRate = rate;
  },
  // The moment after a skid: sit, look away, as if that was the plan all along
  aloof() { root.classList.add('aloof'); setTimeout(() => root.classList.remove('aloof'), 1000); },
  mood(m, sticky) { mood = m; hold = sticky; root.dataset.mood = m; rest(); },
  // Think, then speak, then look pleased. Returns when she starts speaking.
  async reply(text) {
    this.mood('think'); await new Promise(r => setTimeout(r, still ? 0 : 1100));
    this.mood('talk'); setTimeout(() => { this.mood('happy'); setTimeout(() => mood === 'happy' && this.mood('idle'), 1500); }, Math.min(3200, text.length * 22));
  },
};
}
