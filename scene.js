/* The stage: one rope, one slope, one colour. Everything else hangs on the rope.
   Rope and snow both climb 1 in 3. Along them runs one scale: the altitude. Everything in the landscape has its place on it, in metres, and the camera decides how much of it is visible. */
Weglos.stage = (svg, onclimb) => {
  const { RIDES, SKY, SUMMITS, TOP, HEIGHT, SLOPE, HILL, INK, ROPE, LOUD, TYPE, TIP, grip, clip, letter, pylon, person, facing, legs, shade, fir, rock, peak, top, base, flag, art, metres, line, ready } = Weglos, still = matchMedia('(prefers-reduced-motion:reduce)');
  const AWAY = -170, CAP = 159, RISE = HEIGHT - CAP, TRIP = 4500, BEFORE = 118, AFTER = 150; // AWAY: where he comes from when a round begins, in metres: just before the valley. CAP: where the snow of the Großglockner begins in its picture; the piece of mast above it is covered. RISE: how high its peak is above the slope. The rope begins BEFORE units before 0 m, in the valley station, and ends AFTER units after the last metre, on the peak of the Großglockner. TRIP: ms from pick-up to arrival, the same for every ride. So more metres mean a longer road and a faster ride
  const mk = (tag, at = {}, to = svg) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); to.append(e); return e; };
  const sky = mk('rect', { width: '100%', height: '100%', fill: SKY.red }), wipe = mk('path', { fill: SKY.red }), snow = mk('path', { fill: '#fff' }), edge = mk('clipPath', { id: 'edge' }), rim = mk('path', {}, edge), ground = mk('g', { 'clip-path': 'url(#edge)' }), wood = mk('g'), land = mk('g'), posts = mk('g');
  const rope = mk('path', { fill: 'none', stroke: ROPE, 'stroke-width': 5 }), run = mk('path', { fill: 'none', stroke: '#fff', 'stroke-width': 1.2, 'stroke-dasharray': '10 34', opacity: .16 }), dusk = mk('g'), folk = mk('g'), cargo = mk('g'), doors = mk('g'), names = mk('g'), title = mk('path', { fill: 'none', stroke: ROPE }), sign = mk('g'), gate = mk('clipPath', { id: 'gate' }), way = mk('rect', { y: -999, width: 9999, height: 9999 }, gate); // gate: a ride is seen from the moment it leaves the station

  /* Values that move, and the tweens that move them */
  const v = { g: 600, gap: 300, x: -1, out: 0, mx: .8, ms: .7, hop: 0, wipe: 0, alt: 0, enter: 0, leave: 0, end: 0, trek: 0, map: 0, peak: .9, crown: .6, land: 1, tail: 1, line: 1, high: 140, word: .8 }, tweens = {};
  const inout = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 3, into = t => t * t, cruise = (a, b) => t => { const top = 1 / (1 - (a + b) / 2); return t < a ? top * t * t / 2 / a : t > 1 - b ? 1 - top * (1 - t) ** 2 / 2 / b : top * (t - a / 2); }; // cruise: speeds up, keeps its speed, slows down
  let W = 390, H = 844, wide = false, frame = 0, last = 0, turn = 0, here = 0, pluck = { p: 0, w: 0 }, things = [], rider = null, colour = 'red', shown = 0, words = [390, 844], tell = false, home = false, away = false, lo = -20, hi = 410, rise = { from: 0, long: 1, high: 0 }; // lo, hi: the rope on the screen goes from here to here. rise: see lift()
  const to = (key, goal, ms = 650, ease = inout) => new Promise(done => {
    tweens[key]?.done(); delete tweens[key]; if (still.matches || !ms || v[key] === goal) { v[key] = goal; wake(); return done(); }
    tweens[key] = { from: v[key], goal, t: 0, ms, ease, done }; wake();
  });
  /* On the whole mountain he, his ride and the station are small and the summits are big. So the way gets steeper towards the Großglockner: lift() is how far the rope, and whoever is under it, is above the even slope */
  const lift = x => rise.high * Math.max(0, Math.min(1, (x - rise.from) / rise.long)) ** 3;
  const ropeY = x => { const t = Math.max(0, Math.min(1, (x - lo) / (hi - lo))); return v.g - v.gap - x * SLOPE - lift(x) + 4 * pluck.p * t * (1 - t); }, snowY = x => v.g - x * SLOPE, footY = x => snowY(x) - lift(x);
  const wordY = x => v.high - x * SLOPE + 4 * pluck.p * x / W * (1 - x / W); // the rope that carries the name: close to us, high above the mountain. It is there only on the start screen

  /* A thing hangs on the rope and swings like a pendulum when its point of support speeds up */
  function hang(html, o) {
    const g = mk('g', {}, o.name ? sign : cargo), body = mk('g', {}, g); body.innerHTML = html; if (o.grip) mk('g', {}, g).innerHTML = o.grip;
    const t = { g, body, a: 0, w: 0, px: null, v: 0, long: 200, free: true, ...o }; if (o.dark) { t.low = mk('g', {}, dusk); t.low.innerHTML = o.dark; } things.push(t); return t;
  }
  const drop = t => { t.g.remove(); t.low?.remove(); things = things.filter(o => o !== t); };
  /* A ride holds two pictures, with him and empty. board() switches between them. */
  const cargoOf = (level, o, on = true) => { const r = RIDES[level], t = hang(level ? `<g>${r.draw(true, who)}</g><g>${r.draw(false)}</g>` : r.draw(false), { grip: level === 1 ? '' : grip, free: r.on !== 'snow', dark: level ? shade(r.shade) : '', level, ...o }); board(t, on); return t; };
  const board = (t, on) => { if (!t.level) return; t.body.children[0].style.display = on ? '' : 'none'; t.body.children[1].style.display = on ? 'none' : ''; if (t.low) t.low.style.opacity = on ? 1 : .45; };
  const share = (t, i, n, lag = .09) => out(Math.max(0, Math.min(1, t * (1 + lag * (n - 1)) - lag * (n - 1 - i))));

  /* Start screen: the letters of the name hang on a rope of their own, in front of the whole mountain */
  const word = [['w', 56], ['e', 124], ['g', 183], ['l', 230], ['o', 277], ['s', 334]].map(([c, x], i) => hang(letter(c), { name: true, grip: clip, long: 110, where: () => { if (v.leave >= 1) return [9, 1]; const k = v.word; return [((wide ? W * .0215 : W * .012) + x * k) / W - (1 - share(v.enter, i, 6)) * 1.15 + into(share(v.leave, i, 6)) * 1.3, k]; } }));

  /* The rider. He or she stands on the slope, walks when the world moves under them, and is hidden while a ride carries them.
     pose() turns the figure to the player, in one of the poses from art/. The first step turns it back to the slope. */
  let who = 'f'; const guest = { g: mk('g', {}, folk), low: mk('g', {}, dusk), a: null };
  const man = { g: mk('g', {}, folk), up: true, shy: 0, sw: 0, trek: 0, phase: null, pose: null }; const dress = () => { man.g.innerHTML = `${person(undefined, who)}<g data-front=""></g>`; man.phase = man.pose = null; }; dress(); man.g.setAttribute('class', 'person'); man.low = mk('g', {}, dusk); man.low.innerHTML = guest.low.innerHTML = shade('man');
  const pose = name => { if (man.pose === name) return; man.pose = name; man.g.querySelector('[data-front]').innerHTML = name ? facing(who, name) : ''; man.g.querySelector('[data-body]').style.display = name ? 'none' : ''; };
  /* The landscape. v.trek: his altitude. v.map 0: close to him, the camera follows. 1: the whole mountain, from the valley (left) to the Großglockner, where the rope ends.
     X() gives the place of an altitude on the screen, for both views and everything between them. */
  const massif = () => s() * (1 - v.map) + v.crown * v.map, small = () => wide ? Math.max(15, Math.min(23, W / 62)) : 15, s = () => v.gap / HEIGHT, near = () => wide ? Math.max(2.6, W * .0032) : Math.max(2.1, W * .0062), left = () => Math.max(W * .075, 308 * s() + (wide ? W * .03 : 6)), whole = () => Math.max(20, v.peak * W - AFTER * s() - left()) / TOP;
  const scale = () => near() ** (1 - v.map) * whole() ** v.map, spot = () => v.mx * W + (left() + v.trek * whole() - v.mx * W) * v.map, X = a => spot() + (a - v.trek) * scale();
  const valley = () => X(0) - BEFORE * s(), summit = () => { const x = X(TOP) + AFTER * s(); return x > W + 60 ? x : x + (W + 60 - x) * (1 - v.land); }; // both ends of the rope
  const trees = []; for (let a = 26, i = 0; a < TOP - 60; a += 40 + [0, 34, 8, 52, 20, 3, 41][i % 7], i++) if (a % 100 > 14 && a % 100 < 86 && !SUMMITS.some(o => Math.abs(o.alt - a) < 34)) trees.push({ a, k: [1, .86, 1.12, .78, .95][i % 5], back: [22, 30, 18, 27][i % 4], g: mk('g', {}, wood), i }); trees.reverse().forEach(t => { t.g.innerHTML = t.a < 1900 ? fir(t.i) : rock(t.i); wood.append(t.g); });
  const poles = Array.from({ length: 37 }, (_, i) => { const a = 100 * (i + 1), g = mk('g', {}, posts); g.innerHTML = pylon(a); return { a, g, sign: g.querySelector('[data-sign]') }; });
  const hills = mk('g', {}, land), crown = mk('g', {}, land), flags = mk('g', {}, land), goal = mk('g', {}, doors), hall = mk('g', {}, doors), hallow = mk('g', {}, dusk); goal.innerHTML = pylon(0); mk('rect', { x: -400, y: CAP, width: 800, height: 400 }, mk('clipPath', { id: 'cap' }, crown)); mk('g', { 'clip-path': 'url(#cap)' }, crown).innerHTML = top(); hall.innerHTML = base(); hallow.innerHTML = shade('base');
  const peaks = SUMMITS.slice(0, -1).map(({ alt }, i) => { const g = mk('g', {}, hills), f = mk('g', {}, flags), key = `peak${i}`; g.innerHTML = peak(i); f.innerHTML = flag; v[key] = 1; return { g, flag: f, tip: TIP[`peak${i % 2}`], alt, key, past: false }; }); // a snowy peak; once he is past it, a flag stands on it
  const tiles = []; // the hill itself: the same stretch again and again, held to the slope under him
  function hill(size) {
    const k = size * (1 - v.map) + Math.max(.4, size) * v.map, L = HILL * k, at = spot() - ((v.trek * near() / size) % HILL) * k, from = Math.floor(-at / L) - 1; let n = 0;
    for (let i = from; at + i * L < W; i++) { const x = at + i * L; if (x + L < 0) continue; tiles[n] ??= (g => { g.innerHTML = art('snow'); return g; })(mk('g', {}, ground)); tiles[n].style.display = ''; tiles[n++].setAttribute('transform', `translate(${x.toFixed(2)} ${(snowY(x) - HEIGHT * k).toFixed(2)}) scale(${k.toFixed(4)}) skewY(-18.435)`); }
    for (; n < tiles.length; n++) tiles[n].style.display = 'none';
  }
  const tags = [0, 1].map(() => ({ e: mk('text', { 'font-family': TYPE, 'font-weight': 600, fill: INK }, names), face: '', w: 0 }));
  const tag = (t, text, a, row) => { t.e.style.display = text ? '' : 'none'; if (!text) return; const size = small(), at = a === TOP ? summit() - t.w / 2 : X(a), face = `${text}${at > W - 6 ? ' →' : ''}/${size}`; if (t.face !== face) { t.face = face; t.e.textContent = face.slice(0, face.lastIndexOf('/')); t.e.setAttribute('font-size', size); t.w = t.e.getComputedTextLength(); } const drop = 14 + (tell ? 12 : 22) * (1 - v.map) * Math.min(1, s()) + size * (.95 + row * 1.25), most = words[1] + (tell ? -11 : wide && v.map > .5 ? -4 : 6), y0 = x => snowY(x) + drop; let x = Math.max(12, Math.min(at - 4, W - t.w - 16)); if (x + t.w > words[0] && y0(x) > most && !wide) x = Math.min(W - t.w - 16, (v.g + drop - most) / SLOPE); const y = y0(x); t.e.setAttribute('x', x); t.e.setAttribute('y', y); if (x + t.w > words[0] && y > most + 1) t.e.style.display = 'none'; return x; }; // too close to the text below: move uphill, where there is more room, or leave it out
  function chart(dt) {
    const m = v.map, on = v.land, close = 1 - m, size = s(), big = massif(), high = x => ropeY(x) > -24 * size - 24; land.style.display = names.style.display = on ? '' : 'none'; land.style.opacity = names.style.opacity = on; for (const g of [posts, wood]) g.style.opacity = on; const seen = x => on && x > -190 * size && x < W + 130 * size, thin = Math.max(0, 1 - 2 * m), clear = (x, r) => x + r * size < words[0] || snowY(x) + 8 < words[1]; // clear: does not stand in the text
    for (const { a, g, sign } of poles) { const x = X(a), is = m < .5 && seen(x) && high(x) && clear(x, 70); g.style.display = is ? '' : 'none'; if (is) { g.style.opacity = thin * (wide && ropeY(x) + 54 * size < 78 ? Math.max(0, Math.min(1, (W * .96 - 190 - x - 56 * size) / 50)) : 1); g.setAttribute('transform', `translate(${x.toFixed(1)} ${ropeY(x).toFixed(1)}) scale(${size.toFixed(3)})`); sign.setAttribute('transform', `translate(0 ${tell ? Math.max(0, Math.min(HEIGHT - 110, (64 - ropeY(x)) / size - 54)).toFixed(1) : 0})`); } } // no post without its rope. While he types, no sign stands behind the altitude, and none behind the name at the top right
    for (const { a, k: q, back, g } of trees) { const x = X(a), is = m < .5 && seen(x) && clear(x, 60) && (guest.a == null || Math.abs(x - X(guest.a)) > 74 * size) && (!tell || snowY(x) - 150 * size * q > 40); g.style.display = is ? '' : 'none'; if (is) { g.style.opacity = thin; g.setAttribute('transform', `translate(${x.toFixed(1)} ${(snowY(x) - back * size).toFixed(1)}) scale(${(size * q).toFixed(3)}) translate(0 ${-HEIGHT})`); } }
    doors.style.opacity = on; if (!on) { for (const g of [goal, hall, hallow]) g.style.display = 'none'; return; }
    { const x = valley(), is = x > -140 * size && x < W + 200 * size; for (const g of [hall, hallow]) { g.style.display = is ? '' : 'none'; if (is) g.setAttribute('transform', `translate(${x.toFixed(1)} ${(snowY(x) - HEIGHT * size).toFixed(1)}) scale(${size.toFixed(3)})`); } }
    for (const c of peaks) { const x = X(c.alt), past = v.trek >= c.alt; if (past !== c.past) { c.past = past; if (past && dt) { v[c.key] = 0; to(c.key, 1, 460, t => t); } } const k = size * close + v.crown * (.52 + .46 * c.alt / TOP) * m, y = footY(x) - (20 - 40 * k * m) * k, is = seen(x) || (on && m > 0 && x > -90 * k && x < W + 90 * k); c.g.style.display = is ? '' : 'none'; c.flag.style.display = is && past ? '' : 'none'; if (!is) continue; c.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)}) translate(0 ${-HEIGHT})`); const p = v[c.key]; c.flag.setAttribute('transform', `translate(${(x + c.tip[0] * k).toFixed(1)} ${(y + (c.tip[1] + 2 - HEIGHT) * k).toFixed(1)}) scale(${(out(p) * (1 + .5 * Math.sin(Math.PI * p)) * (size * close + v.crown * .55 * m)).toFixed(3)})`); } // on the whole mountain a higher summit is also a bigger one
    { const x = guest.a == null ? 0 : X(guest.a), k = size * SMALL, is = guest.a != null && m < .5 && seen(x) && clear(x, 40); for (const g of [guest.g, guest.low]) { g.style.display = is ? '' : 'none'; if (is) { g.style.opacity = thin; g.setAttribute('transform', `translate(${x.toFixed(1)} ${(snowY(x) - 16 * size - HEIGHT * k).toFixed(1)}) scale(${k.toFixed(3)})`); } } }
    const e = summit(), ends = e < W + 400 * big; goal.style.display = crown.style.display = ends ? '' : 'none'; if (ends) { const y = footY(e) - HEIGHT * size, put = (g, y, k) => g.setAttribute('transform', `translate(${e.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`); put(goal, y, size); put(crown, snowY(e) - HEIGHT * big, big); goal.querySelector('[data-sign]').setAttribute('transform', `translate(0 ${Math.max(0, Math.min(50, ((tell ? 64 : 10) - y) / size - 54)).toFixed(1)})`); } // its sign slides down the mast while the top is out of view
    const n = !home && v.trek >= 0 && SUMMITS.find(o => o.alt > v.trek), last = n && n.alt === TOP, name = o => tell ? `${o.name}: noch ${metres(o.alt - v.trek)}` : o.name, far = last ? tag(tags[0], name(n), TOP, 0) : v.trek >= TOP || m > .5 || X(TOP) < W - 60 ? tag(tags[0], 'Großglockner', TOP, 0) : tag(tags[0], ''); tags[0].e.setAttribute('opacity', last || home || v.trek >= TOP ? 1 : .6); // on the start screen only the goal has a name
    const x = n && !last ? tag(tags[1], name(n), n.alt, 0) : tag(tags[1], ''); if (x != null && far != null && x + tags[1].w > far - 10) { const z = tag(tags[1], name(n), n.alt, 1); if (z + tags[1].w > far - 10 && Math.abs(tags[1].e.getAttribute('y') - tags[0].e.getAttribute('y')) < small()) tag(tags[0], ''); }
  }
  /* The other one turns up beside the ride and waves. visit() looks for a place: beside the ride, clear of its cabin, of the masts and of the edges. If there is none, nobody comes */
  const SMALL = .66, aim = key => tweens[key]?.goal ?? v[key];
  function visit(level, alt) {
    const size = aim('gap') / HEIGHT, at = aim('mx') * W, [a, b] = RIDES[level].span, half = 46 * size * SMALL; if (aim('map') || size < .5) return;
    for (const side of [b * size + half, a * size - half]) for (let more = 6; more < 60; more += 6) { const x = at + side + Math.sign(side) * more, m = alt + (x - at) / near(); if (x < half + 6 || x > W - half - 6 || m < 30 || m > TOP - 60) break; if (Math.abs(m - 100 * Math.round(m / 100)) * near() < half + 10 * size || SUMMITS.some(o => Math.abs(o.alt - m) * near() < half + 40 * size) || (x + half > words[0] && aim('g') - x * SLOPE + 8 > words[1])) continue; guest.a = m; return; }
  }
  const hop = (ms = 300) => { v.hop = 0; return to('hop', 1, ms, t => t).then(() => { v.hop = 0; }); };

  function draw(dt) {
    const e1 = summit(), ends = e1 < W, size = s(), big = massif(); rise = { from: e1 - 380 * big, long: 380 * big, high: RISE * Math.max(0, big - size) };
    const under = 16 * (size * (1 - v.map) + Math.max(.4, size) * v.map), rest = Math.min(snowY(e1) - 8 * size, words[1] - 12); // rest: behind the peak the snow stays high enough to carry the text
    snow.setAttribute('d', `M0 ${v.g + under}${ends ? `L${e1} ${snowY(e1) + under}V${rest - (W - e1) * .06}L${W} ${rest}` : `L${W} ${snowY(W) + under}`}V${H + 400}H0Z`); rim.setAttribute('d', `M-9 -99H${ends ? e1 : W + 9}V${H + 99}H-9Z`); hill(size);
    const x0 = valley(), open = v.tail === 1 && v.land === 1 && x0 > -200 * size; lo = -20 + (Math.max(-20, x0) + 20) * v.tail * v.land; hi = Math.min(W + 20, e1); if (open) { cargo.setAttribute('clip-path', 'url(#gate)'); way.setAttribute('x', x0 - 48 * size); } else cargo.removeAttribute('clip-path'); chart(dt);
    const d = rise.high < .5 ? `M${lo} ${ropeY(lo)}Q${(lo + hi) / 2} ${v.g - v.gap - (lo + hi) / 2 * SLOPE + 2 * pluck.p} ${hi} ${ropeY(hi)}` : `M${Array.from({ length: 61 }, (_, i) => { const x = lo + (hi - lo) * i / 60; return `${x.toFixed(1)} ${ropeY(x).toFixed(2)}`; }).join('L')}`; for (const e of [rope, run]) e.style.display = v.line ? '' : 'none'; rope.setAttribute('opacity', v.line); rope.setAttribute('d', d); run.setAttribute('d', d); rope.setAttribute('stroke-width', Math.max(2.2, 5.6 * size));
    title.style.display = v.leave < 1 ? '' : 'none'; if (v.leave < 1) { title.setAttribute('d', `M-20 ${wordY(-20)}Q${W / 2} ${v.high - W / 2 * SLOPE + 2 * pluck.p} ${W + 20} ${wordY(W + 20)}`); title.setAttribute('stroke-width', Math.max(2.5, 5 * v.word)); title.setAttribute('opacity', Math.max(0, 1 - 1.7 * v.leave)); }
    run.setAttribute('stroke-dashoffset', (v.trek * scale() * 1.4 - (v.x + v.enter + v.leave + v.end) * W) % 44); const e = v.wipe * (W + H * .36); wipe.setAttribute('d', `M0 0H${e}L${e - H * .36} ${H}H0Z`);
    { const x = spot(), k = v.ms, gone = (v.trek - man.trek) * scale() * (1 + .6 * v.map); man.trek = v.trek; man.g.style.display = man.low.style.display = man.up ? '' : 'none';
      const walks = man.up && dt && Math.abs(gone) > .3 && Math.abs(gone) < 30 && !still.matches; if (walks) pose(null); if (walks || man.phase != null) { man.phase = walks ? ((man.phase ?? .12) - gone / (130 * k) + 9) % 1 : null; legs(man.g, man.phase); }
      man.g.setAttribute('transform', `translate(${(x + man.shy).toFixed(1)} ${(footY(x) - (HEIGHT + 46 * Math.sin(Math.PI * v.hop)) * k).toFixed(1)}) scale(${k.toFixed(3)})`); man.low.setAttribute('transform', `translate(${x.toFixed(1)} ${(footY(x) - HEIGHT * k).toFixed(1)}) scale(${k.toFixed(3)})`); }
    for (const t of things) {
      const [f, k] = t.where(size), x = f * W, road = t === rider ? (v.trek - (t.trek ?? v.trek)) * scale() * (1 - v.map) : 0, way = x - t.px + road, vx = t.px === null || !dt || Math.abs(way) > 200 ? 0 : way / dt, acc = dt ? (vx - t.v) / dt : 0; t.px = x; t.trek = v.trek; t.v = vx;
      if (t.free && dt && !still.matches) { const long = t.long * k; t.w += (-2100 / long * Math.sin(t.a) + Math.max(-9000, Math.min(9000, acc)) * (t.level ? .4 * Math.min(1, 480 / W) : .55) / long - 1.5 * t.w) * dt; t.a = Math.max(-1, Math.min(1, t.a + t.w * dt)); }
      const y = t.name ? wordY(x) : ropeY(x), seen = x > -260 * k && x < W + 260 * k; t.g.style.display = seen ? '' : 'none'; const gone = v.land === 1 && t.level != null ? Math.max(0, Math.min(1, (e1 - x) / (90 * size))) : 1; t.g.setAttribute('opacity', gone); if (t.low) t.low.style.display = seen && v.gap > 0 && gone > .5 && !(open && x < x0) ? '' : 'none'; if (!seen) continue; // a ride that goes on past the peak fades out t.x = x; t.y = y; t.k = k;
      t.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`); t.body.setAttribute('transform', `rotate(${(t.a * 57.3).toFixed(2)})`); if (t.low) t.low.setAttribute('transform', `translate(${(x + Math.sin(-t.a) * 200 * k).toFixed(1)} ${(footY(x + Math.sin(-t.a) * 200 * k) - HEIGHT * k).toFixed(1)}) scale(${k.toFixed(3)})`);
    }
  }
  function tick(now) {
    frame = 0; const dt = last ? Math.min(.034, Math.max(0, now - last) / 1000) : .016; last = now;
    for (const k in tweens) { const t = tweens[k]; t.t += Math.min(50, dt * 1000); const p = Math.min(1, t.t / t.ms); v[k] = t.from + (t.goal - t.from) * t.ease(p); if (p === 1) { delete tweens[k]; t.done(); } }
    pluck.w += (-1500 * pluck.p - 7 * pluck.w) * dt; pluck.p += pluck.w * dt; man.sw += (-2600 * man.shy - 11 * man.sw) * dt; man.shy += man.sw * dt; draw(dt); if (v.alt !== shown) onclimb?.(shown = v.alt);
    const lively = Object.keys(tweens).length || Math.abs(pluck.p) > .15 || Math.abs(pluck.w) > 4 || Math.abs(man.shy) > .2 || Math.abs(man.sw) > 4 || things.some(t => t.free && (Math.abs(t.a) > .002 || Math.abs(t.w) > .006)); if (lively) wake(); else { pluck.p = pluck.w = man.shy = man.sw = 0; last = 0; }
  }
  const wake = () => { if (!frame) { frame = requestAnimationFrame(tick); } };

  /* The new colour is pulled over the sky together with the ride */
  function paint(name, ms = 800) { if (name === colour) return; sky.setAttribute('fill', SKY[colour]); colour = name; svg.dataset.sky = name; wipe.setAttribute('fill', SKY[name]); delete tweens.wipe; v.wipe = 0; to('wipe', 1, ms).then(() => { if (colour === name) sky.setAttribute('fill', SKY[name]); }); }

  /* Touch: whatever hangs there swings, and the rope itself can be plucked */
  let from = null;
  const touch = e => {
    const r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, push = from ? Math.max(-60, Math.min(60, x - from.x)) : 0; if (from && Math.min(Math.abs(y - ropeY(x)), v.leave < 1 ? Math.abs(y - wordY(x)) : 99) < 16) { pluck.w += Math.max(-50, Math.min(50, y - from.y)) * 9; wake(); }
    if (push && !still.matches) for (const t of things) if (t.free && t.y != null && Math.abs(x - t.x) < 80 * t.k && y > t.y && y < t.y + 230 * t.k) { t.w -= push * .035; wake(); } from = { x, y };
  };
  svg.addEventListener('pointermove', touch); svg.addEventListener('pointerleave', () => { from = null; });
  svg.addEventListener('pointerdown', e => { touch(e); if (man.up && Math.abs(e.offsetX - spot()) < 60 * v.ms && e.offsetY < footY(spot()) + 10 && e.offsetY > footY(spot()) - 200 * v.ms) hop(); if (!still.matches) for (const t of things) if (t.free && t.y != null && Math.abs(e.offsetX - t.x) < 90 * t.k && e.offsetY > t.y && e.offsetY < t.y + 230 * t.k) { t.w += (e.offsetX < t.x ? -1 : 1) * 1.6; wake(); } });

  const api = {
    v, ready, RISE, get wide() { return wide; },
    /* g: height of the snow at the left edge. gap: distance from snow to rope. whole: the whole mountain instead of the part around him, and crown is the size of its summits. name: the start screen, how high the rope with the name hangs at the left edge and how big the letters are. tell: the next summit's name comes with the metres to go. */
    fit(box, ms = 650) { W = box.W; H = box.H; wide = box.wide; if (box.whole) { const crown = box.crown ?? box.gap / HEIGHT; to('crown', crown, v.map ? ms : 0); to('peak', Math.min(box.most ?? .9, (box.g - box.gap - RISE * Math.max(0, crown - box.gap / HEIGHT) - (box.room ?? 16)) / (W * SLOPE)), v.map ? ms : 0); } if (box.name) { to('high', box.name.y, ms); to('word', box.name.k, ms); } home = !!box.name; words = box.text ?? [W, H]; tell = !!box.tell; to('map', box.whole ? 1 : 0, ms); for (const t of things) t.px = null; to('g', box.g, ms); to('gap', box.gap, ms); if (box.mx == null) man.up = false; else { to('mx', box.mx, away ? 0 : ms); to('ms', box.ms, away ? 0 : ms); } away = !!box.bare; to('line', box.bare ? 0 : 1, ms ? 300 : 0); if (box.bare) { to('leave', 1, ms ? 700 : 0, t => t); to('land', 0, ms ? 300 : 0); } wake(); }, // no mx: a scene without a rider. bare: only sky and snow
    paint, pose,
    /* Who rides: 'f' or 'g' */
    rider(name) { if (name === who) return; who = name; dress(); wake(); },
    hello() { return to('enter', 1, 1700, t => t); },
    gust() { if (still.matches) return; word.forEach((t, i) => setTimeout(() => { t.w += .5 + Math.random() * .5; wake(); }, i * 90)); },
    /* He shakes his head at a wrong try and jumps when time gets short. While the player writes, nothing moves */
    jerk() { if (!still.matches) { pluck.w += 420; man.sw += 420; for (const t of things) t.w += 1.2; wake(); } },
    hurry() { if (!still.matches && man.up) hop(260); },
    /* He waits for the next question. The ride that brought him leaves empty. */
    wait() {
      turn++; if (v.leave < 1) to('leave', 1, 900, t => t); pose(null); if (v.land < 1) to('land', 1, 400); to('tail', 1, 700); const old = rider; rider = null; man.up = true;
      if (old) { if (!old.level) drop(old); else { board(old, false); const at = v.x; old.where = s => [spot() / W + at + into(v.out) * 1.5, s]; v.out = 0; hop(280); to('out', 1, 1100, t => t).then(() => drop(old)); } }
      if (v.alt !== here) to('alt', here, 450); // he tapped on before the ride had left
      return to('trek', here, v.trek < 0 ? 1700 : 450);
    },
    /* The answer decides what picks him up. It takes him to his new altitude, true to scale: a better ride goes further. */
    async arrive(level, alt, more = {}) { // more.pose: how the rider takes a missed question. more.guest: the other one may turn up
      const me = ++turn; pose(null); guest.a = null; if (more.guest) { guest.g.innerHTML = facing(who === 'f' ? 'g' : 'f', 'wave'); visit(level, alt); } if (rider) drop(rider); rider = null; paint(RIDES[level].sky); v.x = -1;
      if (!level) { rider = cargoOf(0, { where: s => [spot() / W + v.x, s] }, false); setTimeout(() => { if (me === turn) { hop(420); pose(more.pose ?? null); } }, still.matches ? 0 : 950); return to('x', 1.5, 2400, inout); }
      here = alt; const climb = (ms, ease) => { to('alt', alt, ms, ease); return to('trek', alt, ms, ease); };
      if (level === 1) return climb(TRIP + 500, cruise(.08, .08));
      rider = cargoOf(level, { where: s => [spot() / W + v.x, s] }, false); await to('x', 0, 800, out); if (me !== turn) return; await hop(260); if (me !== turn) return;
      man.up = false; board(rider, true); if (!still.matches) { pluck.w += 260; rider.w += .5; } return climb(TRIP, cruise(.2, .28));
    },
    /* The whole round on one rope. small is the size of the rides, spots are shares of the width. */
    finish(levels, spots) { if (rider) drop(rider); rider = null; turn++; man.up = false; to('land', 0, 400); v.leave = 1; v.enter = 1; v.end = 0; api.minis = levels.map((level, i) => cargoOf(level, { where: s => [spots()[i] - (1 - share(v.end, i, levels.length, .12)) * 1.15, s] })); paint('blue'); return to('end', 1, 2200, t => t); },
    choose(i) { api.minis?.forEach((t, n) => { t.g.style.opacity = i < 0 || n === i ? 1 : .35; if (n === i && t.free && !still.matches) { t.w += 1.4; wake(); } }); },
    clear(stay) { api.minis?.forEach(drop); api.minis = null; if (rider) drop(rider); rider = null; turn++; here = 0; guest.a = null; man.up = true; for (const c of peaks) c.past = false; delete tweens.trek; delete tweens.tail; v.tail = stay ? 1 : 0; man.trek = v.trek = stay ? 0 : AWAY; }, // stay: he already stands in the valley, on the start screen
    /* Put him at an altitude without a trip, after a reload */
    place(alt) { here = man.trek = v.trek = alt; for (const c of peaks) c.past = c.alt <= alt; v.leave = v.tail = 1; wake(); },
    skip() { for (const k of ['alt', 'end']) if (tweens[k]) { const t = tweens[k]; delete tweens[k]; v[k] = t.goal; t.done(); } wake(); },
    ropeY, wake, put(key, value) { delete tweens[key]; v[key] = value; wake(); },
  };
  return api;
};
