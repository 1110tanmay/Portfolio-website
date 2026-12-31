// The trail: Martha walks it as you scroll and leaves paw prints behind her. The year follows,
// and when you stop she sits down and offers a question about that project.
// Scroll fast and she falls behind, runs to catch up, then skids to a stop.
{
const trail = document.querySelector('.trail'), paws = trail.querySelector('.paws'), when = trail.querySelector('.when'), stops = [...trail.querySelectorAll('.stop')], now = document.querySelector('#clinavis'), inside = document.querySelector('#inside'), news = document.querySelector('#news'), contact = document.querySelector('#contact');
const PAW = '<path d="M16 15c4 0 8 4.500 8 8.500 0 3-2.500 4.500-5 4-2-.4-4-.4-6 0-2.500.5-5-1-5-4C8 19.500 12 15 16 15Z"/><ellipse cx="6.500" cy="14.500" rx="2.800" ry="3.900" transform="rotate(-24 6.500 14.500)"/><ellipse cx="12.300" cy="8" rx="2.900" ry="4.200" transform="rotate(-8 12.300 8)"/><ellipse cx="19.700" cy="8" rx="2.900" ry="4.200" transform="rotate(8 19.700 8)"/><ellipse cx="25.500" cy="14.500" rx="2.800" ry="3.900" transform="rotate(24 25.500 14.500)"/>';
let prints = [], at = -1, queued = false;
const GAP = 62, LINE = .7;              // space between prints; how far down the window she walks
const swing = y => ({ x: paws.clientWidth * (innerWidth > 1000 ? .42 : .5) + Math.sin(y / 210) * paws.clientWidth * .16, slope: Math.cos(y / 210) * paws.clientWidth * .16 / 210 });
const lay = () => {
  const side = paws.clientWidth * .1;
  paws.innerHTML = Array.from({ length: Math.floor(paws.clientHeight / GAP) }, (_, i) => {
    const y = 30 + i * GAP, { x, slope } = swing(y);
    return `<svg viewBox="0 0 32 32" aria-hidden="true" style="left:${(x + (i % 2 ? side : -side)).toFixed(1)}px;top:${y}px;transform:rotate(${(180 - Math.atan(slope) * 92).toFixed(0)}deg)">${PAW}</svg>`;
  }).join('');
  prints = [...paws.children]; walk();
};

// Where she stands: her corner, or the point of the trail that crosses the walking line
const cat = document.querySelector('#orb'), panel = document.querySelector('#chat'), calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, onTrail = false, lastY = scrollY, dir = 'down', scrolled = 0, moving = false;
let pace = 0, lag = 0, running = false, ranAt = -9999, skidUntil = 0, restAt = 0, before = 0;   // pace: scroll speed in px per ms
const RUN = 1.5, WALK = .8;             // start running above RUN, drop back to a walk below WALK
const target = () => {
  const r = paws.getBoundingClientRect(), line = innerHeight * LINE;
  const on = !calmMotion && r.top + 40 < line && r.bottom > innerHeight * .45;
  if (on !== onTrail) { onTrail = on; cat.classList.toggle('on-trail', on); panel.classList.toggle('on-trail', on); }
  if (!on) { aim = { x: 0, y: 0 }; return; }
  const y = Math.min(Math.max(line + lag - r.top, 40), r.height - 20), cs = getComputedStyle(cat);
  aim = { x: r.left + swing(y).x - (document.documentElement.clientWidth - parseFloat(cs.right) - cat.offsetWidth / 2), y: r.top + y - (innerHeight - parseFloat(cs.bottom)) };
};
const step = t => {
  const dt = Math.min(32, Math.max(4, t - before)) / 1000; before = t;
  const idle = t - scrolled; if (idle > 50) pace *= Math.exp(-dt / .08);
  const want = onTrail ? Math.max(-innerHeight * .2, Math.min(innerHeight * .14, -pace * 45)) : 0;
  lag += (want - lag) * Math.min(1, dt * 7);
  target();
  // a slightly loose spring, so she overshoots a touch when she stops
  for (const k of ['x', 'y']) { vel[k] += ((aim[k] - pos[k]) * 95 - vel[k] * 15) * dt; pos[k] += vel[k] * dt; }
  const dx = aim.x - pos.x, dy = aim.y - pos.y, far = Math.hypot(dx, dy), own = Math.hypot(vel.x, vel.y) / 1000;
  const still = far < .7 && own < .012 && Math.abs(lag) < 1; if (still && idle > 160) { pos = { ...aim }; vel = { x: 0, y: 0 }; lag = 0; }
  cat.style.transform = pos.x || pos.y ? `translate(${pos.x.toFixed(1)}px,${pos.y.toFixed(1)}px)` : '';
  const speed = Math.max(onTrail ? Math.abs(pace) : 0, own);
  running = speed > (running ? WALK : RUN); if (running) ranAt = t;
  cat.style.setProperty('--tilt', Math.max(-9, Math.min(9, vel.x * .012)).toFixed(1) + 'deg');
  const busy = running || far > 8 || (onTrail && idle < 180);
  if (running || (busy && t > skidUntil && t - ranAt > 260 && !(cat.dataset.walk === 'skid' && idle > 180 && far < 90))) { skidUntil = 0; Martha.walk(far > 90 && (!onTrail || idle > 180) ? (dy < -60 ? 'up' : 'down') : dir, running, speed); }
  else if (t - ranAt < 420 && cat.dataset.walk) { if (!skidUntil) skidUntil = t + 420; if (cat.dataset.walk !== 'skid') Martha.walk('skid'); }
  else if (!busy && cat.dataset.walk && t > skidUntil) { const s = cat.dataset.walk === 'skid'; Martha.walk(null); if (s) { Martha.aloof(); skidUntil = 0; restAt = t + 900; } }
  mark();
  if (!still || idle < 260 || t < restAt || cat.dataset.walk) requestAnimationFrame(step);
  else { moving = false; dispatchEvent(new Event('rest')); }
};
// Prints show up behind her, wherever she is on the trail
const mark = () => {
  const top = paws.getBoundingClientRect().top, feet = onTrail ? innerHeight - parseFloat(getComputedStyle(cat).bottom) + pos.y - 34 : innerHeight * LINE - 34;
  prints.forEach((p, i) => p.classList.toggle('on', calmMotion || top + 30 + i * GAP < feet));
};
const go = () => { if (!moving) { moving = true; before = performance.now(); requestAnimationFrame(step); } };

const walk = () => {
  queued = false;
  if (!moving) mark();
  let k = -1; stops.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .5) k = i; });
  if (trail.getBoundingClientRect().bottom < innerHeight * .4) k = stops.length;   // past the last stop
  if (k < 0 && now.getBoundingClientRect().top < innerHeight * .5) k = -2;   // the Now feature
  if (k === stops.length && inside.getBoundingClientRect().top < innerHeight * .5) k += contact.getBoundingClientRect().top < innerHeight * .5 ? 3 : news.getBoundingClientRect().top < innerHeight * .5 ? 2 : 1;   // Look inside, then the news
  if (k === at) return;
  at = k; const s = stops[k];
  if (!s) { dispatchEvent(new CustomEvent('stop', { detail: k === -2 ? 'clinavis' : k === stops.length ? 'how' : k === stops.length + 1 ? 'inside' : k === stops.length + 2 ? 'news' : k > stops.length ? 'role' : null })); return; }
  when.firstElementChild.textContent = s.dataset.year; {
    const [name, role, dates] = [...s.querySelector('.title').children].map(e => e.textContent), box = when.lastElementChild;
    box.innerHTML = '<strong></strong><span></span><span></span>';
    [name, role, dates === s.dataset.year ? '' : dates].forEach((t, i) => box.children[i].textContent = t);
  }
  when.classList.remove('swap'); void when.offsetWidth; when.classList.add('swap');
  dispatchEvent(new CustomEvent('stop', { detail: s.id }));
};
// Now: swap between what a doctor, a nurse and a patient see. Turns by itself until someone chooses.
const tabs = [...now.querySelectorAll('.tabs button')], cards = [...now.querySelectorAll('.cards img')];
const view = v => { tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === v)); cards.forEach((c, i) => c.classList.toggle('on', i === v)); };
let turn = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : setInterval(() => view((tabs.findIndex(t => t.getAttribute('aria-pressed') === 'true') + 1) % tabs.length), 5000);
tabs.forEach((t, i) => t.onclick = () => { clearInterval(turn); view(i); });
addEventListener('scroll', () => {
  const now = performance.now(), d = scrollY - lastY;
  if (Math.abs(d) > 1) dir = d > 0 ? 'down' : 'up';
  pace = pace * .65 + Math.max(-6, Math.min(6, d / Math.max(8, Math.min(100, now - scrolled)))) * .35;
  lastY = scrollY; scrolled = now; go();
  if (!queued) { queued = true; requestAnimationFrame(walk); } }, { passive: true });
addEventListener('resize', go);
const trailSize = new ResizeObserver(() => { lay(); go(); }); trailSize.observe(paws);

// On a lighter note: Martha knows when she's being talked about
const lighter = news.querySelector('.lighter'); lighter.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 32 32" aria-hidden="true">${PAW}</svg>`);
const fond = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting || !panel.hidden) return;
  fond.disconnect(); dispatchEvent(new CustomEvent('stop', { detail: null })); restAt = 0;
  Martha.say('You may pet me, if you like.'); Martha.mood('happy'); Martha.hello(6000);
  setTimeout(() => cat.dataset.mood === 'happy' && Martha.mood('idle'), 2600);
}, { threshold: 1, rootMargin: '0px 0px -14% 0px' });
fond.observe(lighter);

// How I work: each idea scrolls the code to the lines behind it. It runs through all three once, then waits for you.
const how = document.querySelector('#how'), reel = how.querySelector('.reel'), roll = how.querySelector('.reel-in'), ideas = [...how.querySelectorAll('.ideas article')];
const LINES = [[`<b>func</b> estimateCoreTemp(
    hr: Double) -> Double {
    kalman.predict()
    <b>return</b> kalman.update(with: hr)
}`, 'Works out your core temperature from your heart rate, on your own device.'], [`<b>SELECT</b> provider_id,
       COUNT(*) <b>AS</b> failed_syncs
<b>FROM</b> appointment_sync
<b>WHERE</b> status = 'FAILED'
  <b>AND</b> synced_at > now()
      - interval '1 day'
<b>GROUP BY</b> provider_id;`, "Counts each provider's failed calendar syncs from the last day."], [`@app.post("/summaries/{role}")
<b>async def</b> summarize(
    note_id: str, role: Role):
    chunks = <b>await</b> retrieve(
        note_id, k=12)
    ranked = rerank(
        chunks, role=role)
    <b>return await</b> llm.complete(
        prompt_for(role), ranked)`, 'Pulls the parts of a note that matter to this reader, then writes the summary from those.']];
const code = LINES.map(([c]) => `<pre aria-hidden="true">${c.split('\n').map((l, i) => `<span style="--i:${i}">${l}</span>`).join('')}</pre>`);
roll.innerHTML = code.join('');
ideas.forEach((a, i) => { a.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 32 32" aria-hidden="true">${PAW}</svg>`); a.insertAdjacentHTML('beforeend', `<div class="lines">${code[i]}<p>${LINES[i][1]}</p></div>`); });
let idea = -1;
const pick = i => {
  if (i !== idea) { idea = i; ideas.forEach((a, n) => { a.classList.toggle('on', n === i); a.querySelector('button').setAttribute('aria-pressed', n === i); }); [...roll.children].forEach((p, n) => p.classList.toggle('on', n === i)); reel.lastElementChild.textContent = LINES[i][1]; }
  const p = roll.children[i]; roll.style.transform = `translateY(${(reel.clientHeight - reel.lastElementChild.offsetHeight) / 2 - p.offsetTop - p.offsetHeight / 2}px)`;
};
pick(0);
let tour = 0; const stay = i => { clearInterval(tour); seen.disconnect(); pick(i); };
const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting || calmMotion) return; seen.disconnect(); let n = 0; tour = setInterval(() => { pick(++n % 3); if (n === 3) clearInterval(tour); }, 4500); }, { threshold: .6 });
seen.observe(how.querySelector('.ideas'));
ideas.forEach((a, i) => { a.onclick = () => stay(i); a.onpointerenter = e => e.pointerType === 'mouse' && stay(i); a.querySelector('button').onfocus = () => stay(i); });
new ResizeObserver(() => pick(idea)).observe(reel); document.fonts?.ready.then(() => pick(idea));

// Look inside: a slip of paper travels through each system, step by step. Plays once by itself. "Play it again" sits above the diagram so it is always in view when it runs.
const replay = inside.querySelector('.go'), picks = [...inside.querySelectorAll('.picks button:not(.go)')], systems = [...inside.querySelectorAll('.system')];
let trip = 0;
const place = (sys, n) => {
  const li = [...sys.querySelectorAll('li')], token = sys.querySelector('.token'), dot = li[n].querySelector('.dot'), f = sys.querySelector('.flow').getBoundingClientRect(), d = dot.getBoundingClientRect();
  sys.dataset.at = n; li.forEach((e, i) => { e.classList.toggle('on', i === n); e.classList.toggle('past', i < n); });
  token.style.transform = `translate(${d.left - f.left + d.width / 2}px,${d.top - f.top}px)`;
};
const travel = (sys, asked) => {
  clearTimeout(trip); const has = !!sys.querySelector('li'); replay.hidden = !has; if (!has) return;
  const route = sys.dataset.s === 'clinavis' ? [0, 1, 2, 3, 4, 5, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5];   // Clinavis goes round again once
  let i = 0; const next = () => { const back = i && route[i] < route[i - 1]; sys.classList.toggle('back', !!back); place(sys, route[i++]); const more = i < route.length; replay.lastElementChild.textContent = more ? 'Playing' : 'Play it again'; if (more) trip = setTimeout(next, i === 1 ? 700 : i > 6 ? 1300 : 2100); };
  if (calmMotion && !asked) place(sys, 0); else next();
};
picks.forEach((b, i) => b.onclick = () => { peek.disconnect(); picks.forEach((e, n) => e.setAttribute('aria-pressed', n === i)); systems.forEach((e, n) => e.hidden = n !== i); travel(systems[i]); });
systems.forEach(sys => {
  if (!sys.querySelector('li')) return; place(sys, 0);
  sys.querySelectorAll('li').forEach((li, n) => li.onclick = () => { clearTimeout(trip); replay.lastElementChild.textContent = 'Play it again'; peek.disconnect(); sys.classList.remove('back'); place(sys, n); });
  new ResizeObserver(() => sys.hidden || place(sys, +sys.dataset.at)).observe(sys);
});
replay.onclick = () => { peek.disconnect(); travel(systems.find(e => !e.hidden), true); };
const peek = new IntersectionObserver(([e]) => { if (e.isIntersecting) { peek.disconnect(); travel(systems[0]); } }, { rootMargin: '0px 0px -45% 0px' });
peek.observe(systems[0]);
}
