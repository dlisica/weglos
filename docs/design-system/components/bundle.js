/* @ds-bundle: {"format": 4, "namespace": "Weglos", "components": [{"name": "Wordmark"}, {"name": "Example"}, {"name": "Person"}, {"name": "Stage"}, {"name": "Mountain"}, {"name": "Ride"}, {"name": "Pylon"}, {"name": "Button"}, {"name": "ViewSwitch"}, {"name": "AnswerLine"}, {"name": "Stations"}, {"name": "Suggestion"}, {"name": "Verdict"}, {"name": "SkyLabel"}, {"name": "RoundRope"}, {"name": "ShareCard"}]} */
/* weglos: the numbers of the climb and every drawing in the game. No image files: each ride is SVG text.
   Origin (0,0) is the point where the ride holds the rope, 310 units above the snow. */
window.Weglos = (() => {
  const TOP = 3798, metres = n => `${Math.round(n).toLocaleString('de-AT').replace(/[\s\u00a0\u202f]/g, '.')}\u00a0m`;
  const SUMMITS = [['Hermannskogel', 542], ['Geschriebenstein', 884], ['Schöckl', 1445], ['Ötscher', 1893], ['Schneeberg', 2076], ['Grimming', 2351], ['Hoher Dachstein', 2995], ['Piz Buin', 3312], ['Großvenediger', 3657], ['Großglockner', TOP]].map(([name, alt]) => ({ name, alt }));
  const INK = '#14151a', SNOW = '#ffffff', RED = '#e8291c', DRED = '#b81a12', YELLOW = '#ffc21a', BLUE = '#1d4ed8', PINE = '#0c5a45', SKIN = '#f3b48c', GLASS = '#d5ecff';
  const HEIGHT = 310, SLOPE = 1 / 3;

  const head = (x, y, hat, r = 16) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SKIN}"/><path d="M${x - r - 1} ${y - 2}a${r + 1} ${r + 1} 0 0 1 ${2 * r + 2} 0z" fill="${hat}"/><rect x="${x - r - 2}" y="${y - 5}" width="${2 * r + 4}" height="7" rx="3.5" fill="${SNOW}"/><circle cx="${x}" cy="${y - r - 4}" r="5" fill="${SNOW}"/>`;
  const line = (d, w, c = INK, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const grip = line('M-20 6.7L20 -6.7', 13);

  /* One person plays the whole round: yellow hat, green jacket, red rucksack, blue skis. Everything below draws him.
     On foot the skis are strapped to the rucksack; every ride has a place for them. */
  const DRESS = { hat: YELLOW, coat: PINE, sleeve: '#0a4636', bag: '#cf2015', ski: '#1747d1' };
  const skis = (x1, y1, x2, y2, gap = 9) => line(`M${x1} ${y1}L${x2} ${y2}`, 6.5, DRESS.ski) + line(`M${x1 + gap} ${y1}L${x2 + gap} ${y2}`, 6.5, '#0f349c');
  const bag = (x, y, w = 36, h = 56, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})"><rect width="${w}" height="${h}" rx="8" fill="${DRESS.bag}"/><rect x="-1" y="-10" width="${w + 2}" height="14" rx="7" fill="${YELLOW}"/></g>`;
  function leg(x, lift, tilt, colour) { // hip, knee and foot; x is the foot's place on the slope
    const hip = [-4, 238], foot = [x, 311 - x * SLOPE - lift], up = 47, low = 44, dx = foot[0] - hip[0], dy = foot[1] - hip[1], d = Math.min(up + low - .5, Math.hypot(dx, dy)), t = Math.atan2(dy, dx) - Math.acos((up * up + d * d - low * low) / (2 * up * d)), knee = [hip[0] + up * Math.cos(t), hip[1] + up * Math.sin(t)], f = p => p.map(v => v.toFixed(1)).join(' ');
    return line(`M${f(hip)}L${f(knee)} ${f(foot)}`, 18, colour) + `<path transform="translate(${f(foot)}) rotate(${(tilt - 18.4).toFixed(1)})" d="M-11 -8H11L25 -5V7H-11Z" fill="${DRESS.bag}"/>`;
  }
  const step = (phase, colour) => { const a = phase * Math.PI * 2, lift = Math.max(0, Math.sin(a)) * 24; return leg(-4 + 34 * Math.cos(a), lift, lift ? 26 * Math.sin(a) * (Math.cos(a) < 0 ? 1 : -.4) : 0, colour); };
  /* phase: 0 to 1 is one full step cycle. Without a phase he stands and waits. */
  const legs = phase => phase == null ? leg(-19, 0, 0, '#2a2c35') + leg(9, 0, 0, INK) : step(phase + .5, '#2a2c35') + step(phase, INK);
  const person = phase => `<g data-legs="">${legs(phase)}</g><g data-body="">${skis(-62, 246, -40, 104)}${bag(-62, 176)}<path d="M-28 242L-26 182C-25 168 8 168 11 182L12 242Z" fill="${DRESS.coat}"/>${line('M40 196L52 292', 5)}${line('M-4 192L22 214 40 204', 13, DRESS.sleeve)}${head(-6, 152, DRESS.hat)}</g>`;

  /* The rides. on: is he on board? Without him they come and leave empty. */
  const walk = on => on ? person(.06) : '';
  const bar = `<rect x="-15" y="4" width="30" height="42" rx="6" fill="${RED}"/>`;
  const empty = () => `${bar}${line('M0 46V172', 5)}${line('M-26 175L26 175', 11)}`;
  const drag = on => on ? `${bar}${line('M0 46L-52 236', 5)}${line('M-74 238L-28 232', 11)}${line('M-54 240L-32 282 -40 312M-46 240L-14 278 -18 306', 17)}${bag(-94, 186, 30, 50, 8)}
    <path d="M-74 246L-62 178C-60 168 -28 168 -26 180L-30 244Z" fill="${DRESS.coat}"/>${line('M-42 192L-26 212L-40 222', 13, DRESS.sleeve)}${head(-42, 154, DRESS.hat)}${line('M-84 334L30 296C38 293 42 288 42 282', 8, DRESS.ski)}` : empty();
  const chair = on => `${line('M0 0V40C0 62 -58 58 -58 92V170', 8)}${on ? bag(-53, 122, 22, 38) : ''}${line('M-60 112V166H58', 13)}` + (on ? `
    <path d="M-26 110H-2C8 110 12 118 12 128V160H-36V122C-36 114 -32 110 -26 110Z" fill="${DRESS.coat}"/>${head(-12, 92, DRESS.hat)}<path d="M-22 150H40V206" fill="none" stroke="${INK}" stroke-width="20" stroke-linejoin="round"/><path d="M30 200H50V214H70V224H30Z" fill="${DRESS.bag}"/>
    ${line('M-56 128C-30 128 10 130 46 132', 6, SNOW)}${line('M-8 120L20 131', 13, DRESS.sleeve)}${line('M10 232L104 216', 8, DRESS.ski)}` : line('M-56 122L34 92', 6, SNOW));
  const gondola = on => `${line('M0 0V62', 8)}<path d="M-84 134C-84 84 -58 60 0 60S84 84 84 134C84 188 58 212 0 212S-84 188 -84 134Z" fill="${RED}"/><path d="M-81 158C-74 196 -48 212 0 212S74 196 81 158Z" fill="${DRED}"/>
    <path d="M-73 130C-72 92 -50 74 -6 73V138H-66C-71 138 -73 135 -73 130Z" fill="${GLASS}"/><path d="M73 130C72 92 50 74 6 73V138H66C71 138 73 135 73 130Z" fill="${GLASS}"/>
    ${on ? `${head(-36, 113, DRESS.hat)}<path d="M-58 138C-58 125 -14 125 -14 138Z" fill="${DRESS.coat}"/>` : ''}<path d="M30 138L52 78H64L42 138Z" fill="${SNOW}" opacity=".6"/><path d="M0 73V212" stroke="${INK}" stroke-width="3" opacity=".28"/><rect x="-81" y="150" width="162" height="11" fill="${SNOW}"/>${on ? skis(44, 206, 44, 98, 11) : ''}<rect x="34" y="168" width="30" height="10" rx="4" fill="${INK}"/>`;
  const crate = (x, y, c = YELLOW) => [0, 1, 2, 3].map(i => `<path d="M${x + 8 + i * 13} ${y - 13}h6v5l2 3v7h-10v-7l2-3z" fill="#0f7a5c"/>`).join('') + `<rect x="${x}" y="${y}" width="60" height="40" rx="3" fill="${c}"/><rect x="${x + 17}" y="${y + 8}" width="26" height="8" rx="4" fill="${INK}"/><path d="M${x} ${y + 27}h60" stroke="${INK}" stroke-width="2.5" opacity=".35"/>`;
  const goods = on => `${line('M0 0V26M0 24L-96 196M0 24L96 196', 5)}${on ? skis(88, 192, 66, 62) + bag(-46, 150, 30, 44) : ''}${crate(-88, 156)}${crate(-84, 103, RED)}${crate(30, 156)}` + (on ? `
    <path d="M-20 150C-20 132 22 132 22 150V196H-20Z" fill="${DRESS.coat}"/>${head(1, 118, DRESS.hat)}<path d="M-14 190H30V226M4 190H12V232" fill="none" stroke="${INK}" stroke-width="16" stroke-linejoin="round"/><path d="M22 220H40V228H52V237H22ZM4 226H20V234H30V243H4Z" fill="${DRESS.bag}"/>
    ${line('M18 156L48 146', 12, DRESS.sleeve)}<path d="M46 128h13v20h-13z" fill="${YELLOW}"/><path d="M44 122h17v8h-17z" fill="${SNOW}"/>` : '') + `<rect x="-104" y="194" width="208" height="15" rx="3" fill="#a5673a"/><path d="M-104 204H104" stroke="#7d4a26" stroke-width="3"/>`;

  /* What passes by on the way: firs below 1,900 m, rocks above */
  const fir = `<path d="M-5 -30H5V12H-5Z" fill="${INK}"/><path d="M0 -128L34 -72H-34ZM0 -96L42 -28H-42Z" fill="${PINE}"/>`, rock = `<path d="M-46 24L-30 -26 -6 -44 16 -34 48 4V24Z" fill="#4a505c"/><path d="M-30 -26L-6 -44 16 -34 0 -24 -14 -28Z" fill="${SNOW}"/>`;

  /* Level 0 is a missed question: the bar goes up without you. on: does it touch the snow (no swinging)? */
  const RIDES = [
    { name: 'Zeit ist um', gain: 0, sky: 'fog', draw: empty, says: ['Der Lift ist ohne dich gefahren.'] },
    { name: 'Zu Fuß', gain: 100, sky: 'sun', draw: walk, on: 'snow', says: ['Da geht heute halb Österreich.', 'Dafür gibt es unterwegs eine Jause.', 'Schön ist es trotzdem.'] },
    { name: 'Schlepplift', gain: 250, sky: 'ice', draw: drag, on: 'snow', says: ['Nicht hinsetzen.', 'Oben bitte zügig aussteigen.', 'Den Bügel teilst du dir.'] },
    { name: 'Sessellift', gain: 450, sky: 'rose', draw: chair, says: ['Bügel zu.', 'Kalter Hintern, guter Blick.', 'Da wird es schon ruhiger.'] },
    { name: 'Gondel', gain: 650, sky: 'blue', draw: gondola, says: ['Sitzheizung gibt es keine.', 'Die Ski bleiben draußen.', 'Stehplatz mit Aussicht.'] },
    { name: 'Materialseilbahn', gain: 900, sky: 'coral', draw: goods, says: ['Eigentlich nur für Bier zugelassen.', 'Du, drei Kisten und die Knödel fürs Wochenende.', 'Personen verboten. Gesehen hat dich keiner.'] },
  ];
  const SKY = { red: '#e8291c', ice: '#8fd0ff', sun: '#ffd84d', rose: '#ffb3c7', blue: '#2563f5', coral: '#ff9d8a', fog: '#c9d1dc' };
  /* One finished ride for still pictures. grip false leaves the clamp away. */
  const ride = (level, on = true) => (level === 1 ? '' : grip) + RIDES[level].draw(on);
  /* n: the altitude there in metres, or 0 for the end of the rope, which flies the flag */
  const sign = n => { if (!n) return `<rect x="-27" y="46" width="54" height="42" rx="4" fill="${SNOW}"/><path d="M-20 53H20V60.5H-20ZM-20 73.5H20V81H-20Z" fill="${RED}"/>`; const t = metres(n).slice(0, -2), w = 20 + t.length * 13; return `<rect x="${-w / 2}" y="46" width="${w}" height="36" rx="4" fill="${SNOW}"/><text x="0" y="72.5" text-anchor="middle" font-family="Familjen Grotesk, sans-serif" font-weight="700" font-size="25" fill="${INK}">${t}</text>`; };
  const pylon = (n, height = HEIGHT) => `${line(`M0 4V${height + 8}`, 13, INK, 'style="stroke-linecap:butt"')}${line('M-24 8L24 -8', 10)}<g data-sign="">${sign(n)}</g>`;
  return { TOP, SUMMITS, RIDES, SKY, HEIGHT, SLOPE, INK, metres, ride, grip, pylon, person, legs, fir, rock };
})();
/* The stage: one rope, one slope, one colour. Everything else hangs on the rope.
   Rope and snow both climb 1 in 3. Along them runs one scale: the altitude. Everything in the landscape has its place on it, in metres, and the camera decides how much of it is visible. */
Weglos.stage = (svg, onclimb) => {
  const { RIDES, SKY, SUMMITS, TOP, HEIGHT, SLOPE, INK, grip, pylon, person, legs, fir, rock, metres } = Weglos, still = matchMedia('(prefers-reduced-motion:reduce)');
  const AWAY = -90, TRIP = 4500; // where he stands on the start screen, in metres: just before the valley. TRIP: ms from pick-up to arrival, the same for every ride. So more metres mean a longer road and a faster ride
  const mk = (tag, at = {}, to = svg) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); to.append(e); return e; };
  const sky = mk('rect', { width: '100%', height: '100%', fill: SKY.red }), wipe = mk('path', { fill: SKY.red }), wood = mk('g'), posts = mk('g'), snow = mk('path', { fill: '#fff' });
  const rope = mk('path', { fill: 'none', stroke: INK, 'stroke-width': 5 }), run = mk('path', { fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-dasharray': '10 34', opacity: .5 }), land = mk('g'), folk = mk('g'), cargo = mk('g');

  /* Values that move, and the tweens that move them */
  const v = { g: 600, gap: 300, x: -1, out: 0, mx: .8, ms: .7, hop: 0, wipe: 0, alt: 0, enter: 0, leave: 0, end: 0, trek: AWAY, map: 0, peak: .9, land: 1 }, tweens = {};
  const inout = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 3, into = t => t * t, cruise = (a, b) => t => { const top = 1 / (1 - (a + b) / 2); return t < a ? top * t * t / 2 / a : t > 1 - b ? 1 - top * (1 - t) ** 2 / 2 / b : top * (t - a / 2); }; // cruise: speeds up, keeps its speed, slows down
  let W = 390, H = 844, wide = false, frame = 0, last = 0, turn = 0, here = 0, pluck = { p: 0, w: 0 }, things = [], rider = null, colour = 'red', shown = 0, words = [390, 844], tell = false;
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

  /* The player. He stands on the slope, walks when the world moves under him, and is hidden while a ride carries him */
  const man = { g: mk('g', {}, folk), up: true, bob: 0, bw: 0, shy: 0, sw: 0, trek: AWAY, phase: null }; man.g.innerHTML = person(); man.g.setAttribute('class', 'person');
  /* The landscape. v.trek: his altitude. v.map 0: close to him, the camera follows. 1: the whole mountain, from the valley (left) to the Großglockner, where the rope ends.
     X() gives the place of an altitude on the screen, for both views and everything between them. */
  const small = () => wide ? Math.max(15, Math.min(23, W / 62)) : 15, s = () => v.gap / HEIGHT, near = () => wide ? Math.max(2.6, W * .0032) : Math.max(2.1, W * .0062), left = () => W * .075, whole = () => Math.max(20, v.peak * W - 118 * s() - left()) / TOP;
  const scale = () => near() ** (1 - v.map) * whole() ** v.map, spot = () => v.mx * W + (left() + v.trek * whole() - v.mx * W) * v.map, X = a => spot() + (a - v.trek) * scale();
  const summit = () => { const x = X(TOP) + 118 * s(); return x > W + 60 ? x : x + (W + 60 - x) * (1 - v.land); }; // the end of the rope
  const trees = []; for (let a = 26, i = 0; a < TOP - 40; a += 30 + [0, 17, 5, 26, 11][i % 5], i++) if (a % 100 > 9 && a % 100 < 91 && !SUMMITS.some(o => Math.abs(o.alt - a) < 20)) trees.push({ a, k: [.58, .74, .48, .64][i % 4], g: mk('g', {}, wood) }); trees.forEach(t => { t.g.innerHTML = t.a < 1900 ? fir : rock; });
  const poles = Array.from({ length: 37 }, (_, i) => { const a = 100 * (i + 1), g = mk('g', {}, posts); g.innerHTML = pylon(a); return { a, g }; });
  const hills = mk('g', {}, land), track = mk('g', { fill: 'none' }, land), goal = mk('g', {}, land); goal.innerHTML = pylon(0); let trip = [];
  const peaks = SUMMITS.slice(0, -1).map(({ alt }, i) => { const g = mk('g', {}, hills), key = `peak${i}`; g.innerHTML = `<path d="M-14 6L-1 -11 2 -7 5 -9 14 -3Z" fill="#fff"/><g><path d="M0 -8V-33" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M1 -32H17V-20H1Z" fill="#fff"/><path d="M1 -32H17V-28H1ZM1 -24H17V-20H1Z" fill="#d9231a"/></g>`; v[key] = 1; return { g, flag: g.lastChild, alt, key, past: false }; }); // a snowy peak; once he is past it, a flag stands on it
  const tags = [0, 1].map(() => ({ e: mk('text', { 'font-family': 'Familjen Grotesk, sans-serif', 'font-weight': 700, fill: INK }, land), face: '', w: 0 }));
  const tag = (t, text, a, row) => { t.e.style.display = text ? '' : 'none'; if (!text) return; const size = small(), at = X(a), face = `${text}${at > W - 6 ? ' →' : ''}/${size}`; if (t.face !== face) { t.face = face; t.e.textContent = face.slice(0, face.lastIndexOf('/')); t.e.setAttribute('font-size', size); t.w = t.e.getComputedTextLength(); } const drop = 17 + 6 * (1 - v.map) + size * (.95 + row * 1.25), most = words[1] + (tell ? -3 : 6), y0 = x => snowY(x) + drop; let x = Math.max(12, Math.min(at - 4, W - t.w - 16)); if (x + t.w > words[0] && y0(x) > most && !wide) x = Math.min(W - t.w - 16, (v.g + drop - most) / SLOPE); const y = y0(x); t.e.setAttribute('x', x); t.e.setAttribute('y', y); if (x + t.w > words[0] && y > most + 1) t.e.style.display = 'none'; return x; }; // too close to the text below: move uphill, where there is more room, or leave it out
  function chart(dt) {
    const m = v.map, on = v.land, close = 1 - m, k = small() / 15 * m + (1 + 1.5 * s()) * close, top = x => ropeY(x) > -24; land.style.display = on ? '' : 'none'; land.style.opacity = on; posts.style.opacity = wood.style.opacity = Math.max(0, 1 - 2 * m) * on; const seen = x => on && x > -70 && x < W + 70;
    for (const { a, g } of poles) { const x = X(a), is = m < .5 && seen(x) && top(x); g.style.display = is ? '' : 'none'; if (is) g.setAttribute('transform', `translate(${x.toFixed(1)} ${ropeY(x).toFixed(1)}) scale(${s().toFixed(3)})`); } // no post without its rope
    for (const { a, k, g } of trees) { const x = X(a), is = m < .5 && seen(x) && (!tell || snowY(x) - 215 * s() * k > 54); g.style.display = is ? '' : 'none'; if (is) g.setAttribute('transform', `translate(${x.toFixed(1)} ${snowY(x).toFixed(1)}) scale(${(s() * k).toFixed(3)})`); }
    if (!on) return; const q = 1 + .5 * close;
    trip.forEach(({ e, from, to }) => { const b = Math.min(to, v.trek), is = b > from; e.style.display = is ? '' : 'none'; if (is) { const x = X(from) + 1.5, z = Math.max(x + .1, X(b) - 1.5); e.setAttribute('d', `M${x} ${snowY(x) + 9 * q}L${z} ${snowY(z) + 9 * q}`); } }); track.querySelectorAll('path').forEach(p => p.setAttribute('stroke-width', p.dataset.w * q));
    for (const c of peaks) { const x = X(c.alt), past = v.trek >= c.alt; if (past !== c.past) { c.past = past; if (past && dt) { v[c.key] = 0; to(c.key, 1, 460, t => t); } } const is = seen(x); c.g.style.display = is ? '' : 'none'; if (!is) continue; c.g.setAttribute('transform', `translate(${x.toFixed(1)} ${snowY(x).toFixed(1)}) scale(${k.toFixed(3)})`); c.flag.style.display = past ? '' : 'none'; const p = v[c.key]; c.flag.setAttribute('transform', `translate(0 -8) scale(${(out(p) * (1 + .5 * Math.sin(Math.PI * p))).toFixed(3)}) translate(0 8)`); }
    const e = summit(), ends = e < W + 60; goal.style.display = ends ? '' : 'none'; if (ends) { goal.setAttribute('transform', `translate(${e.toFixed(1)} ${ropeY(e).toFixed(1)}) scale(${s().toFixed(3)})`); goal.querySelector('[data-sign]').setAttribute('transform', `translate(0 ${Math.max(0, Math.min(HEIGHT - 92, (10 - ropeY(e)) / s() - 46)).toFixed(1)})`); } // its sign slides down the post while the top is out of view
    const n = v.trek >= 0 && SUMMITS.find(o => o.alt > v.trek), last = n && n.alt === TOP, name = o => tell ? `${o.name}: noch ${metres(o.alt - v.trek)}` : o.name, far = last ? tag(tags[0], name(n), TOP, 0) : v.trek >= TOP || m > .5 || X(TOP) < W - 60 ? tag(tags[0], 'Großglockner', TOP, 0) : tag(tags[0], ''); tags[0].e.setAttribute('opacity', last || v.trek >= TOP ? 1 : .6);
    const x = n && !last ? tag(tags[1], name(n), n.alt, 0) : tag(tags[1], ''); if (x != null && far != null && x + tags[1].w > far - 10) { const z = tag(tags[1], name(n), n.alt, 1); if (z + tags[1].w > far - 10 && Math.abs(tags[1].e.getAttribute('y') - tags[0].e.getAttribute('y')) < small()) tag(tags[0], ''); }
  }
  const mark = rides => { track.replaceChildren(); trip = rides.filter(r => r.to > r.from).map(r => { const g = mk('g', {}, track), d = [9, 5].map((w, i) => mk('path', { stroke: i ? SKY[r.sky] : INK, 'data-w': w }, g)); return { ...r, e: { style: g.style, setAttribute: (k, x) => d.forEach(p => p.setAttribute(k, x)) } }; }); };
  const hop = (ms = 300) => { v.hop = 0; return to('hop', 1, ms, t => t).then(() => { v.hop = 0; }); };

  function draw(dt) {
    const e1 = summit(), ends = e1 < W, z = Math.min(W + 20, e1), low = snowY(W) + (W - e1) * SLOPE * 1.6; snow.setAttribute('d', `M0 ${v.g}${ends ? `L${e1} ${snowY(e1)}` : ''}L${W} ${ends ? Math.max(snowY(e1), Math.min(low, words[1] - 10)) : snowY(W)}V${H + 400}H0Z`); const a = v.g - v.gap, d = `M-20 ${a + 20 * SLOPE}Q${z / 2} ${a - z / 2 * SLOPE + 2 * pluck.p} ${z} ${a - z * SLOPE}`; chart(dt); rope.setAttribute('d', d); run.setAttribute('d', d); rope.setAttribute('stroke-width', 3 + 2 * Math.min(1, v.gap / 100));
    run.setAttribute('stroke-dashoffset', (v.trek * scale() * 1.4 - (v.x + v.enter + v.leave + v.end) * W) % 44); const e = v.wipe * (W + H * .36); wipe.setAttribute('d', `M0 0H${e}L${e - H * .36} ${H}H0Z`);
    const size = s();
    { const x = spot(), k = v.ms, gone = (v.trek - man.trek) * scale() * (1 + .6 * v.map); man.trek = v.trek; man.g.style.display = man.up ? '' : 'none';
      const walks = man.up && dt && Math.abs(gone) > .3 && Math.abs(gone) < 30 && !still.matches; if (walks || man.phase != null) { man.phase = walks ? ((man.phase ?? .06) - gone / (110 * k) + 9) % 1 : null; man.g.querySelector('[data-legs]').innerHTML = legs(man.phase); }
      man.g.setAttribute('transform', `translate(${(x + man.shy).toFixed(1)} ${(snowY(x) - (HEIGHT + 46 * Math.sin(Math.PI * v.hop) + man.bob) * k).toFixed(1)}) scale(${k.toFixed(3)})`); }
    for (const t of things) {
      const [f, k] = t.where(size), x = f * W, road = t === rider ? (v.trek - (t.trek ?? v.trek)) * scale() * (1 - v.map) : 0, way = x - t.px + road, vx = t.px === null || !dt || Math.abs(way) > 200 ? 0 : way / dt, acc = dt ? (vx - t.v) / dt : 0; t.px = x; t.trek = v.trek; t.v = vx;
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
  svg.addEventListener('pointerdown', e => { touch(e); if (man.up && Math.abs(e.offsetX - spot()) < 60 * v.ms && e.offsetY < snowY(spot()) + 10 && e.offsetY > snowY(spot()) - 200 * v.ms) hop(); if (!still.matches) for (const t of things) if (t.free && t.y != null && Math.abs(e.offsetX - t.x) < 90 * t.k && e.offsetY > t.y && e.offsetY < t.y + 230 * t.k) { t.w += (e.offsetX < t.x ? -1 : 1) * 1.6; wake(); } });

  const api = {
    v, get wide() { return wide; },
    /* g: height of the snow at the left edge. gap: distance from snow to rope. whole: the whole mountain instead of the part around him. tell: the next summit's name comes with the metres to go. */
    fit(box, ms = 650) { W = box.W; H = box.H; wide = box.wide; if (box.whole) to('peak', Math.min(box.most ?? .9, (box.g - box.gap - (box.room ?? 16)) / (W * SLOPE)), v.map ? ms : 0); words = box.text ?? [W, H]; tell = !!box.tell; to('map', box.whole ? 1 : 0, ms); for (const t of things) t.px = null; to('g', box.g, ms); to('gap', box.gap, ms); if (box.mx == null) man.up = false; else { to('mx', box.mx, ms); to('ms', box.ms, ms); } wake(); }, // no mx: a scene without him
    paint,
    hello() { return to('enter', 1, 1700, t => t); },
    gust() { if (still.matches) return; word.forEach((t, i) => setTimeout(() => { t.w += .5 + Math.random() * .5; wake(); }, i * 90)); },
    /* He nods along with every key, shakes his head at a wrong try and jumps when time gets short */
    key() { if (!still.matches) { pluck.w += 95; man.bw -= 70; wake(); } },
    jerk() { if (!still.matches) { pluck.w += 420; man.sw += 420; for (const t of things) t.w += 1.2; wake(); } },
    hurry() { if (!still.matches && man.up) hop(260); },
    /* He waits for the next question. The ride that brought him leaves empty. */
    wait() {
      turn++; if (v.leave < 1) to('leave', 1, 900, t => t); if (v.land < 1) to('land', 1, 400); const old = rider; rider = null; man.up = true;
      if (old) { if (!old.level) drop(old); else { old.body.innerHTML = RIDES[old.level].draw(false); const at = v.x; old.where = s => [spot() / W + at + into(v.out) * 1.5, s]; v.out = 0; hop(280); to('out', 1, 1100, t => t).then(() => drop(old)); } }
      return to('trek', here, v.trek < 0 ? 1300 : 450);
    },
    /* The answer decides what picks him up. It takes him to his new altitude, true to scale: a better ride goes further. rides: the round so far as { sky, from, to }, drawn as a track in the snow. */
    async arrive(level, alt, rides) {
      const me = ++turn; if (rider) drop(rider); rider = null; paint(RIDES[level].sky); v.x = -1; mark(rides);
      if (!level) { rider = cargoOf(0, { where: s => [spot() / W + v.x, s] }, false); setTimeout(() => { if (me === turn) hop(420); }, 950); return to('x', 1.5, 2400, inout); }
      here = alt; const climb = (ms, ease) => { to('alt', alt, ms, ease); return to('trek', alt, ms, ease); };
      if (level === 1) return climb(TRIP + 500, cruise(.08, .08));
      rider = cargoOf(level, { where: s => [spot() / W + v.x, s] }, false); await to('x', 0, 800, out); if (me !== turn) return; await hop(260); if (me !== turn) return;
      man.up = false; rider.body.innerHTML = RIDES[level].draw(true); if (!still.matches) { pluck.w += 260; rider.w += .5; } return climb(TRIP, cruise(.2, .28));
    },
    /* The whole round on one rope. small is the size of the rides, spots are shares of the width. */
    finish(levels, spots) { if (rider) drop(rider); rider = null; turn++; man.up = false; to('land', 0, 400); v.leave = 1; v.enter = 1; v.end = 0; api.minis = levels.map((level, i) => cargoOf(level, { where: s => [spots()[i] - (1 - share(v.end, i, levels.length, .12)) * 1.15, s] })); paint('blue'); return to('end', 1, 2200, t => t); },
    choose(i) { api.minis?.forEach((t, n) => { t.g.style.opacity = i < 0 || n === i ? 1 : .35; if (n === i && t.free && !still.matches) { t.w += 1.4; wake(); } }); },
    clear() { api.minis?.forEach(drop); api.minis = null; if (rider) drop(rider); rider = null; turn++; here = 0; mark([]); man.up = true; for (const c of peaks) c.past = false; delete tweens.trek; man.trek = v.trek = AWAY; },
    /* Put him at an altitude without a trip, after a reload */
    place(alt, rides) { mark(rides); here = man.trek = v.trek = alt; for (const c of peaks) c.past = c.alt <= alt; v.leave = 1; wake(); },
    skip() { for (const k of ['alt', 'end']) if (tweens[k]) { const t = tweens[k]; delete tweens[k]; v[k] = t.goal; t.done(); } wake(); },
    ropeY, wake, put(key, value) { delete tweens[key]; v[key] = value; wake(); },
  };
  return api;
};
