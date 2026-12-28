/* The stage: one rope, one slope, one colour. Everything else hangs on the rope.
   Rope and snow both climb 1 in 3. All x positions are shares of the width, so the picture fits any screen. */
Weglos.stage = (svg, onclimb) => {
  const { RIDES, SKY, HEIGHT, SLOPE, INK, grip, pylon, person, legs, fir, rock } = Weglos, SPAN = 2.2, FIRS = [.34, .4, .48, .58], still = matchMedia('(prefers-reduced-motion:reduce)');
  const mk = (tag, at = {}, to = svg) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); to.append(e); return e; };
  const sky = mk('rect', { width: '100%', height: '100%', fill: SKY.red }), wipe = mk('path', { fill: SKY.red }), wood = mk('g'), snow = mk('path', { fill: '#fff' });
  const rope = mk('path', { fill: 'none', stroke: INK, 'stroke-width': 5 }), run = mk('path', { fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-dasharray': '10 34', opacity: .5 }), posts = mk('g'), folk = mk('g'), cargo = mk('g');

  /* Values that move, and the tweens that move them */
  const v = { g: 600, gap: 300, cam: -1, post: .9, x: -1, out: 0, mx: .8, ms: .7, hop: 0, flip: 1, wipe: 0, alt: 0, enter: 0, leave: 0, end: 0 }, tweens = {};
  const inout = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 3, into = t => t * t;
  let W = 390, H = 844, wide = false, frame = 0, last = 0, station = -1, turn = 0, signs = [], pluck = { p: 0, w: 0 }, things = [], rider = null, colour = 'red', shown = 0;
  const to = (key, goal, ms = 650, ease = inout) => new Promise(done => {
    tweens[key]?.done(); delete tweens[key]; if (still.matches || !ms || v[key] === goal) { v[key] = goal; wake(); return done(); }
    tweens[key] = { from: v[key], goal, t: 0, ms, ease, done }; wake();
  });
  const ropeY = x => v.g - v.gap - x * SLOPE + 4 * pluck.p * (x / W) * (1 - x / W), snowY = x => v.g - x * SLOPE;

  /* A thing hangs on the rope and swings like a pendulum when its point of support speeds up */
  function hang(html, o) {
    const g = mk('g', {}, cargo), body = mk('g', {}, g); body.innerHTML = html; if (o.grip) mk('g', {}, g).innerHTML = o.grip;
    const t = { g, body, a: 0, w: 0, px: null, v: 0, long: 200, free: true, ...o }; things.push(t); return t;
  }
  const drop = t => { t.g.remove(); things = things.filter(o => o !== t); };
  const cargoOf = (level, o, on = true) => hang(RIDES[level].draw(on), { grip: level === 1 ? '' : grip, free: RIDES[level].on !== 'snow', level, ...o });
  const share = (t, i, n, lag = .09) => out(Math.max(0, Math.min(1, t * (1 + lag * (n - 1)) - lag * (n - 1 - i))));

  /* Start screen: the letters of the name hang on the rope */
  const word = [['w', 62, 70], ['e', 129, 70], ['g', 190, 70], ['l', 236, 48], ['o', 281, 70], ['s', 336, 70]].map(([c, x, top], i) => hang(
    `<path d="M0 0V${top}" stroke="${INK}" stroke-width="5"/><text x="0" y="118" text-anchor="middle" font-family="Familjen Grotesk, sans-serif" font-weight="700" font-size="100" fill="#fff">${c}</text>`,
    { grip: '<path d="M-11 3.7L11 -3.7" stroke="#14151a" stroke-width="11" stroke-linecap="round"/>', long: 110, where: () => { if (v.leave >= 1) return [9, 1]; const k = letters(); return [((wide ? W * .03 : 0) + x * k) / W - (1 - share(v.enter, i, 6)) * 1.15 + into(share(v.leave, i, 6)) * 1.3, k]; } }));
  const letters = () => wide ? Math.min(W * .6 / 390, (v.gap - 8) / 156) : Math.min(W / 390, (v.gap - 16) / 160);
  const pole = [0, 1].map(() => { const g = mk('g', {}, posts); return { g, n: null }; });

  /* The player. He stands on the slope, walks when the world moves under him, and is hidden while a ride carries him */
  const man = { g: mk('g', {}, folk), up: true, bob: 0, bw: 0, shy: 0, sw: 0, cam: -1, phase: null }; man.g.innerHTML = person(); man.g.setAttribute('class', 'person');
  const trees = FIRS.map((f, i) => ({ f, k: [1, 1.25, .8, 1.1][i], g: mk('g', {}, wood), kind: '' }));
  const hop = (ms = 300) => { v.hop = 0; return to('hop', 1, ms, t => t).then(() => { v.hop = 0; }); };

  function draw(dt) {
    snow.setAttribute('d', `M0 ${v.g}L${W} ${snowY(W)}V${H + 400}H0Z`); const a = v.g - v.gap, d = `M-20 ${a + 20 * SLOPE}Q${W / 2} ${a - W / 2 * SLOPE + 2 * pluck.p} ${W + 20} ${a - (W + 20) * SLOPE}`; rope.setAttribute('d', d); run.setAttribute('d', d);
    run.setAttribute('stroke-dashoffset', (v.cam * 1.4 - v.x - v.enter - v.leave - v.end) * W % 44); const e = v.wipe * (W + H * .36); wipe.setAttribute('d', `M0 0H${e}L${e - H * .36} ${H}H0Z`);
    const s = v.gap / HEIGHT;
    pole.forEach((p, i) => { const n = Math.floor(v.cam) + i, x = (v.post + (n - v.cam) * SPAN) * W, on = n >= 0 && signs[n] != null; p.g.style.display = on ? '' : 'none'; if (!on) return; const face = `${n}/${signs[n]}`; if (p.n !== face) { p.n = face; p.g.innerHTML = pylon(signs[n]); } const sinks = Math.max(0, (10 - ropeY(x)) / s - 46); if (sinks + 92 > HEIGHT) { p.g.style.display = 'none'; return; } /* the sign slides down the post while its top is out of view; no room, no post */
      p.g.querySelector('[data-sign]').setAttribute('transform', `translate(0 ${(67 + sinks).toFixed(1)}) scale(1 ${(n === station && v.flip < 1 ? Math.abs(1 - 2 * v.flip) : 1).toFixed(3)}) translate(0 -67)`); p.g.setAttribute('transform', `translate(${x.toFixed(1)} ${ropeY(x).toFixed(1)}) scale(${s.toFixed(3)})`); });
    for (const t of trees) { const n = Math.floor(v.cam), x = (v.post + (n + t.f - v.cam) * SPAN) * W, on = v.cam > n && x > -90 && x < W + 90, kind = v.alt < 1900 ? 'fir' : 'rock'; t.g.style.display = on ? '' : 'none'; if (!on) { t.kind = ''; continue; } if (!t.kind) { t.kind = kind; t.g.innerHTML = kind === 'fir' ? fir : rock; } t.g.setAttribute('transform', `translate(${x.toFixed(1)} ${snowY(x).toFixed(1)}) scale(${(s * t.k).toFixed(3)})`); }
    { const x = v.mx * W, k = v.ms, gone = (v.cam - man.cam) * SPAN * W; man.cam = v.cam; man.g.style.display = man.up ? '' : 'none';
      const walks = man.up && dt && Math.abs(gone) > .3 && !still.matches; if (walks || man.phase != null) { man.phase = walks ? ((man.phase ?? .06) - gone / (150 * k) + 9) % 1 : null; man.g.querySelector('[data-legs]').innerHTML = legs(man.phase); }
      man.g.setAttribute('transform', `translate(${(x + man.shy).toFixed(1)} ${(snowY(x) - (HEIGHT + 46 * Math.sin(Math.PI * v.hop) + man.bob) * k).toFixed(1)}) scale(${k.toFixed(3)})`); }
    for (const t of things) {
      const [f, k] = t.where(s), x = f * W, vx = t.px === null || !dt ? 0 : (x - t.px) / dt, acc = dt ? (vx - t.v) / dt : 0; t.px = x; t.v = vx;
      if (t.free && dt && !still.matches) { const long = t.long * k; t.w += (-2100 / long * Math.sin(t.a) + Math.max(-9000, Math.min(9000, acc)) * (t.level ? .4 * Math.min(1, 480 / W) : .55) / long - 1.5 * t.w) * dt; t.a = Math.max(-1, Math.min(1, t.a + t.w * dt)); }
      const y = ropeY(x), seen = x > -260 * k && x < W + 260 * k; t.g.style.display = seen ? '' : 'none'; if (!seen) continue; t.x = x; t.y = y; t.k = k;
      t.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`); t.body.setAttribute('transform', `rotate(${(t.a * 57.3).toFixed(2)})`);
    }
  }
  function tick(now) {
    frame = 0; const dt = last ? Math.min(.034, Math.max(0, now - last) / 1000) : .016; last = now;
    for (const k in tweens) { const t = tweens[k]; t.t += Math.min(50, dt * 1000); const p = Math.min(1, t.t / t.ms); v[k] = t.from + (t.goal - t.from) * t.ease(p); if (p === 1) { delete tweens[k]; t.done(); } }
    pluck.w += (-1500 * pluck.p - 7 * pluck.w) * dt; pluck.p += pluck.w * dt; man.bw += (-420 * man.bob - 16 * man.bw) * dt; man.bob += man.bw * dt; man.sw += (-2600 * man.shy - 11 * man.sw) * dt; man.shy += man.sw * dt; draw(dt); if (v.alt !== shown) onclimb?.(shown = v.alt);
    const lively = Object.keys(tweens).length || Math.abs(pluck.p) > .15 || Math.abs(pluck.w) > 4 || Math.abs(man.bob) > .2 || Math.abs(man.bw) > 3 || Math.abs(man.shy) > .2 || Math.abs(man.sw) > 4 || things.some(t => t.free && (Math.abs(t.a) > .002 || Math.abs(t.w) > .006)); if (lively) wake(); else { pluck.p = pluck.w = man.bob = man.bw = man.shy = man.sw = 0; last = 0; }
  }
  const wake = () => { if (!frame) { frame = requestAnimationFrame(tick); } };

  /* The new colour is pulled over the sky together with the ride */
  function paint(name, ms = 800) { if (name === colour) return; sky.setAttribute('fill', SKY[colour]); colour = name; svg.dataset.sky = name; wipe.setAttribute('fill', SKY[name]); delete tweens.wipe; v.wipe = 0; to('wipe', 1, ms).then(() => { if (colour === name) sky.setAttribute('fill', SKY[name]); }); }

  /* Touch: whatever hangs there swings, and the rope itself can be plucked */
  let from = null;
  const touch = e => {
    const r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, push = from ? Math.max(-60, Math.min(60, x - from.x)) : 0; if (from && Math.abs(y - ropeY(x)) < 16) { pluck.w += Math.max(-50, Math.min(50, y - from.y)) * 9; wake(); }
    if (push && !still.matches) for (const t of things) if (t.free && t.y != null && Math.abs(x - t.x) < 80 * t.k && y > t.y && y < t.y + 230 * t.k) { t.w -= push * .035; wake(); } from = { x, y };
  };
  svg.addEventListener('pointermove', touch); svg.addEventListener('pointerleave', () => { from = null; });
  svg.addEventListener('pointerdown', e => { touch(e); if (man.up && Math.abs(e.offsetX - v.mx * W) < 60 * v.ms && e.offsetY < snowY(v.mx * W) + 10 && e.offsetY > snowY(v.mx * W) - 200 * v.ms) hop(); if (!still.matches) for (const t of things) if (t.free && t.y != null && Math.abs(e.offsetX - t.x) < 90 * t.k && e.offsetY > t.y && e.offsetY < t.y + 230 * t.k) { t.w += (e.offsetX < t.x ? -1 : 1) * 1.6; wake(); } });

  const api = {
    v, get wide() { return wide; },
    /* g: height of the snow at the left edge. gap: distance from snow to rope. */
    fit(box, ms = 650) { W = box.W; H = box.H; wide = box.wide; for (const t of things) t.px = null; to('g', box.g, ms); to('gap', box.gap, ms); to('post', box.post, ms); if (box.mx == null) man.up = false; else { to('mx', box.mx, ms); to('ms', box.ms, ms); } wake(); }, // no mx: a scene without him
    paint,
    hello() { return to('enter', 1, 1700, t => t); },
    gust() { if (still.matches) return; word.forEach((t, i) => setTimeout(() => { t.w += .5 + Math.random() * .5; wake(); }, i * 90)); },
    /* He nods along with every key, shakes his head at a wrong try and jumps when time gets short */
    key() { if (!still.matches) { pluck.w += 95; man.bw -= 70; wake(); } },
    jerk() { if (!still.matches) { pluck.w += 420; man.sw += 420; for (const t of things) t.w += 1.2; wake(); } },
    hurry() { if (!still.matches && man.up) hop(260); },
    /* Wait at the current pylon for question n. The ride that brought him leaves empty. A missed question only turns the sign. */
    wait(n) {
      turn++; if (station < 0) station = 0; if (signs[station] !== n) { const old = signs[station]; if (old != null && v.cam >= station - .5) { v.flip = 0; to('flip', 1, 420, t => t); setTimeout(() => { signs[station] = n; wake(); }, still.matches ? 0 : 210); } else signs[station] = n; }
      if (v.leave < 1) to('leave', 1, 900, t => t); const old = rider; rider = null; man.up = true;
      if (old) { if (!old.level) drop(old); else { old.body.innerHTML = RIDES[old.level].draw(false); const at = v.x; old.where = s => [v.mx + at + into(v.out) * 1.5, s]; v.out = 0; hop(280); to('out', 1, 1100, t => t).then(() => drop(old)); } }
      return to('cam', station, v.cam < 0 ? 1300 : 450);
    },
    /* The answer decides what picks him up and takes him to the next pylon, where question n waits (0: last stop) */
    async arrive(level, alt, n) {
      const me = ++turn; if (rider) drop(rider); rider = null; paint(RIDES[level].sky); v.x = -1;
      if (!level) { rider = cargoOf(0, { where: s => [v.mx + v.x, s] }, false); setTimeout(() => { if (me === turn) hop(420); }, 950); return to('x', 1.5, 2400, inout); }
      station++; signs[station] = n; const climb = () => { if (alt !== v.alt) to('alt', alt, 1900, inout); return to('cam', station, 1900, inout); };
      if (level === 1) return climb();
      rider = cargoOf(level, { where: s => [v.mx + v.x, s] }, false); await to('x', 0, 950, out); if (me !== turn) return; await hop(300); if (me !== turn) return;
      man.up = false; rider.body.innerHTML = RIDES[level].draw(true); if (!still.matches) { pluck.w += 260; rider.w += .5; } return climb();
    },
    /* The whole round on one rope. small is the size of the rides, spots are shares of the width. */
    finish(levels, spots) { if (rider) drop(rider); rider = null; turn++; man.up = false; signs = []; v.leave = 1; v.enter = 1; v.end = 0; api.minis = levels.map((level, i) => cargoOf(level, { where: s => [spots()[i] - (1 - share(v.end, i, levels.length, .12)) * 1.15, s] })); paint('blue'); return to('end', 1, 2200, t => t); },
    choose(i) { api.minis?.forEach((t, n) => { t.g.style.opacity = i < 0 || n === i ? 1 : .35; if (n === i && t.free && !still.matches) { t.w += 1.4; wake(); } }); },
    clear() { api.minis?.forEach(drop); api.minis = null; if (rider) drop(rider); rider = null; turn++; signs = []; station = -1; man.up = true; man.cam = v.cam = -1; },
    /* Put him at the pylon of an unfinished round, after a reload */
    place(at) { station = at; man.cam = v.cam = at; v.leave = 1; wake(); },
    skip() { for (const k of ['alt', 'end']) if (tweens[k]) { const t = tweens[k]; delete tweens[k]; v[k] = t.goal; t.done(); } wake(); },
    ropeY, wake, put(key, value) { delete tweens[key]; v[key] = value; wake(); },
  };
  return api;
};
