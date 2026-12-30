// weglos POC: one round in the browser. Nothing is sent or stored.
{
  const SECONDS = 30, READ = 3, CONFIRM = 5, BONUS = 25; // READ: seconds to read before the clock starts. BONUS: highest speed bonus in percent
  const { SUMMITS, TOP, RIDES, SKY, SLOPE, HEIGHT, metres, line } = window.Weglos, Q = window.QUESTIONS;
  const $ = id => document.getElementById(id), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* Answer checking: exact name or alias first, then typos */
  const clean = s => s.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]/gu, '');
  const bare = s => s.trim().replace(/^(der|die|das|den|dem|ein|eine|einen|the)\s+/i, '');
  function distance(a, b) { // a swap of neighbours counts as one typo
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  function check(input, answers) {
    const tries = [...new Set([clean(input), clean(bare(input))])].filter(Boolean);
    if (!tries.length) return { type: 'empty' };
    for (const t of tries) for (const a of answers) if ([a[0], ...a[2]].some(f => clean(f) === t)) return { type: 'match', answer: a };
    const t = tries.at(-1), max = t.length <= 3 ? 0 : t.length <= 7 ? 1 : 2; let best = max + 1, hits = new Set();
    if (max) for (const a of answers) for (const f of [a[0], ...a[2]]) {
      const c = clean(f); if (Math.abs(c.length - t.length) > max) continue; const d = distance(t, c);
      if (d < best) { best = d; hits = new Set([a]); } else if (d === best && d <= max) hits.add(a);
    }
    return hits.size === 1 ? { type: 'near', answer: [...hits][0] } : { type: hits.size ? 'several' : 'none' };
  }

  /* Speed bonus: every second left adds 1 % to the ride's metres, up to BONUS. It stays below the step to the next level, so a rarer answer always wins. */
  const percent = left => Math.min(BONUS, Math.max(0, Math.ceil(left))), extra = (level, left) => Math.round(RIDES[level].gain * percent(left) / 100);

  /* State */
  let q = 0, alt = 0, levels = [], names = [], gains = [], passes = [], phase = 'start', left = SECONDS, ends = 0, ticking = 0, grace = 0, guess = null, asked = 0, typed = 0, picked = -1, hurried = 0, whole = false; // whole: the player has switched from the part around him to the whole mountain
  const game = $('game'), field = $('field'), finger = matchMedia('(pointer:coarse)'), stage = Weglos.stage($('stage'), a => { if (phase === 'ask' || phase === 'result') $('alt').textContent = metres(a); });
  const heights = () => { let a = 0; return gains.map(g => a = Math.min(TOP, a + g)); };
  const paint = sky => { game.dataset.sky = sky; stage.paint(sky); };

  /* Layout: the text decides how much snow is needed, the rope takes the rest.
     On touch screens there is a second layout for writing (focus): the scene scrolls up and away, and only the question, the field and the keyboard are left. Without the keyboard the scene is back.
     Nobody tells a page that the keyboard is open. So it counts as open from the moment the field gets the focus, until the field loses it or the visible part of the page has grown back. */
  const place = () => game.classList.contains('wide') ? .24 : phase === 'ask' && !names.length ? .62 : .45; // before the first ride there is room on the left for the valley station
  let rest = { size: .3, spots: [] }; // the result: how big the rides are and where they hang
  const spots = () => rest.spots.map(x => x / game.clientWidth);
  const above = new Map(), full = new Map(), vv = window.visualViewport; let laid = '', last = '', hung = 200, kb = false, shrunk = false; // kb: the keyboard is open. shrunk: we have seen it take its part of the page
  const now = () => Math.min(game.clientHeight, vv ? vv.height * vv.scale : 1e4);
  function visible(W, H) { full.set(W, Math.max(H, full.get(W) ?? 0)); if (now() < full.get(W) * .8) above.set(W, now()); return above.get(W) ?? H * (W > H ? .46 : H < 600 ? .47 : .53); } // the part above the keyboard: assumed for the first question, measured from then on
  /* Tablets often have a real keyboard, and then nothing covers the page: when no part of it is taken, the scene stays */
  let hard = false, look = 0; const opens = () => { kb = finger.matches && !hard; shrunk = false; clearTimeout(look); if (kb && Math.min(game.clientWidth, game.clientHeight) >= 600) look = setTimeout(() => { if (!kb || shrunk || phase !== 'ask') return; hard = true; kb = false; fit(); }, 1200); };
  function fit(ms = 650) {
    const W = game.clientWidth, H = game.clientHeight, wide = W >= 600 && W / H > (W < 760 ? 1.5 : 1.15), focus = phase === 'ask' && kb, panel = $('panel');
    const seen = visible(W, H), far = whole && !focus && (phase === 'result' || phase === 'ask');
    game.classList.toggle('wide', wide); game.classList.toggle('focus', focus); game.classList.toggle('short', H < 600); game.classList.toggle('cramped', focus && seen < 360); game.toggleAttribute('data-far', far);
    if (phase === 'end') { rest = line(levels, W, wide ? Math.min(W / 2300, H / 1300) : W / 1180, wide ? .035 : .015); const a = $('alt'); a.style.setProperty('--stop', '100px'); const room = wide ? W * .5 : W - 2 * panel.offsetLeft; a.style.setProperty('--stop', `${Math.min(100 * room / a.offsetWidth, wide ? H * .1 : Math.min(H * .056, 60)).toFixed(1)}px`); }
    if (phase === 'result') { const e = $('gain'); e.style.fontSize = ''; const room = panel.clientWidth / e.offsetWidth; if (room < 1) e.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(e).fontSize) * room)}px`; }
    const x = panel.offsetLeft, tall = panel.offsetHeight, foot = wide ? Math.max(20, Math.min(96, H * .08)) : Math.max(18, Math.min(H * .034, 40)), air = wide ? Math.max(16, H * .04) : 22;
    const g = focus ? -90 : Math.max(air + 60, H - foot - tall - air + x * SLOPE), top = focus ? (wide ? 34 : seen < 360 ? 44 : 68) : Math.max(8, g - x * SLOPE + air); // focus: the hill is just above the picture
    const key = [phase, focus, far, W, H, wide, Math.round(g), Math.round(top)].join(); if (key === laid) return; laid = key;
    panel.style.transition = ms && last === phase ? `top ${ms}ms cubic-bezier(.65,0,.35,1)` : 'none'; last = phase; panel.style.top = `${top}px`;
    let crown = 0, lift = 0; // the whole mountain: how big the summits are, and how much higher the rope ends because of them
    let gap; /* 118: on a small phone the station needs room below the altitude */ if (phase === 'start') gap = wide ? Math.min(160 * W * .6 / 390 + 16, g - W * .58 * SLOPE - 40) : Math.min(290 * W / 390, g - W * .86 * SLOPE - 36);
    else if (phase === 'end') gap = HEIGHT * rest.size;
    else if (focus) gap = hung;
    else if (far) { // he, his ride and the station are small, so that the mountain is big
      const size = wide ? Math.max(.15, Math.min(W / 6000, H / 3750, .34)) : Math.max(.135, Math.min(W / 2700, .27)); gap = HEIGHT * size;
      crown = Math.max(wide ? .34 : .5, Math.min(wide ? Math.min(W / 1440, H / 860) : W / 560, 1.4, size + (g - gap - .9 * W * SLOPE - 20) / stage.RISE)); lift = stage.RISE * (crown - size);
    }
    else gap = Math.min(g - place() * W * SLOPE - (wide ? H * (H < 600 ? .17 : names.length ? .215 : .235) : H < 600 ? (heights().at(-2) > 60 ? 80 : 128) : (names.length ? 118 : 138) + W * .1), HEIGHT * (wide ? H / 690 : Math.min(W / 388, 1.9)));
    if (phase !== 'end' && !far) gap = Math.max(50, gap); hung = gap; game.classList.toggle('high', (phase === 'end' || far ? g - gap - lift : g) - W * .92 * SLOPE < 90);
    /* The person: in the middle of the scene. On the start screen he waits below the name */
    const s = gap / HEIGHT, at = phase === 'start' ? (wide ? .69 : .8) : place(), size = phase === 'start' ? (wide ? Math.min(1.1, H / 900, (gap - 20) / 265) : Math.min(.6 * W / 390, gap / 380)) : s;
    stage.fit({ W, H, wide, g, gap, mx: at, ms: size, whole: far, crown, most: !wide && g - gap - lift - .9 * W * SLOPE < 70 ? (W - 88) / W : .9, tell: H < 600 && !far, text: [x, top] }, ms);
    const v = $('view'); v.hidden = focus || (phase !== 'ask' && phase !== 'result'); v.style.left = wide ? '' : `${W - 24 - 44}px`; v.style.top = wide ? '' : '18px'; v.setAttribute('aria-label', whole ? 'Näher heran' : 'Ganzen Berg zeigen'); $('word').textContent = whole ? 'Näher heran' : 'Ganzer Berg';
    if (phase === 'end') [...$('taps').children].forEach((b, i) => { const at = spots()[i] * W; b.style.left = `${at}px`; b.style.top = `${g - gap - at * SLOPE - 6}px`; b.style.height = `${gap + 12}px`; b.style.width = `${Math.max(44, .95 * W / levels.length)}px`; });
  }
  let was = 0, soon = 0; const refit = () => { const W = game.clientWidth; fit(W === was ? 280 : 0); was = W; };
  /* Phones slide the whole page up when they think the keyboard hides the field. This holds the game in place. */
  const pin = () => { if (scrollY) scrollTo(0, 0); const off = vv && vv.scale < 1.05 ? vv.offsetTop : 0; game.style.transform = off > .5 ? `translateY(${off}px)` : ''; };

  function show(name, ms) {
    phase = name; game.dataset.phase = name; for (const id of ['start', 'ask', 'result', 'end']) $(id).hidden = id !== name; $('taps').hidden = name !== 'end'; $('count').hidden = name !== 'ask' && name !== 'result'; if (name !== 'end') $('kicker').textContent = '';
    if (name === 'ask' || name === 'result') $('alt').textContent = metres(stage.v.alt); fit(ms);
  }

  /* Timer: runs against a deadline and never pauses, also not while "Meinst du" is open.
     Above SECONDS is reading time: the clock fills up and nothing can be typed or sent. The field keeps the focus, so the phone keyboard is already open when the clock starts. */
  let slices = -1; $('clock').append(...Array.from({ length: SECONDS }, () => el('i'))); // one slice for each second
  const reading = () => left > SECONDS;
  function clock() {
    const s = Math.max(0, Math.ceil(left)), reads = reading(), put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
    put('secs', reads ? 'Uhr startet gleich' : `${s} s`); put('tempo', reads ? '' : `Tempo +${percent(left)} %`); const lit = reads ? Math.floor(SECONDS * (1 - (left - SECONDS) / READ)) : s; if (lit !== slices) { slices = lit; [...$('clock').children].forEach((e, i) => e.classList.toggle('on', i < lit)); } $('ask').classList.toggle('low', left <= 10); $('ask').classList.toggle('reads', reads); $('send').disabled = $('skip').disabled = reads; if (ticking && s <= 10 && s > 0 && s !== hurried) { hurried = s; stage.hurry(); }
  }
  const start = () => { ends = performance.now() + left * 1000; clearInterval(ticking); ticking = setInterval(tick, 100); clock(); };
  const hold = () => { if (ticking) left = Math.max(0, (ends - performance.now()) / 1000); clearInterval(ticking); ticking = 0; clock(); };
  function tick() { left = (ends - performance.now()) / 1000; clock(); if (left <= 0) { hold(); left = 0; clock(); timeUp(); } }

  const upcoming = a => SUMMITS.find(s => s.alt > a), passed = a => SUMMITS.filter(s => s.alt <= a).at(-1);
  const to = s => `zum ${s.name.replace('Hoher', 'Hohen')}`;
  function next(before = alt) { const n = upcoming(alt), p = passed(alt), fresh = p && p.alt > before; $('next').textContent = `${fresh ? p.name + ' geschafft.\n' : ''}${n ? `${n.name}: noch ${metres(n.alt - alt)}` : ''}`; }

  const count = () => { $('count').textContent = `Frage ${q + 1}/${Q.length}`; $('count').setAttribute('aria-label', `Frage ${q + 1} von ${Q.length}`); };
  function ask(time = SECONDS + READ, typed = '', ms) {
    left = time; guess = null; $('text').textContent = Q[q].text; field.value = typed; forget(); arm(false); count(); next();
    opens(); show('ask', ms); field.focus({ preventScroll: true }); pin(); paint('ice'); stage.wait(); start();
  }
  function say(text) { $('notice').textContent = text; const f = $('form'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); field.select(); stage.jerk(); }
  /* Almost right: the question comes under the field, and what he wrote stays where it is. Ja or Enter takes the suggestion, writing on drops it. */
  function suggest(answer, last) { guess = answer; asked = performance.now(); arm(false); $('notice').textContent = `Meinst du ${answer[0]}?`; $('ask').classList.add('asks'); $('suggest').hidden = false; fit(280); if (last) expire(); }
  function forget() { guess = null; $('notice').textContent = ''; $('ask').classList.remove('asks'); $('suggest').hidden = true; }
  const expire = () => { clearTimeout(grace); grace = setTimeout(() => settle(null), CONFIRM * 1000); }; // time is up, a few seconds to say Ja
  function submit() {
    if (phase !== 'ask' || reading()) return; if (guess) { if (performance.now() - asked > 500) settle(guess); return; } const r = check(field.value, Q[q].answers);
    if (r.type === 'match') settle(r.answer); else if (r.type === 'near') suggest(r.answer, false);
    else if (r.type === 'several') say('Bitte genauer.'); else if (r.type === 'none') say('Steht nicht auf unserer Liste. Probier was anderes.');
  }
  function timeUp() { if (guess) return expire(); const r = check(field.value, Q[q].answers); if (r.type === 'match') settle(r.answer); else if (r.type === 'near') suggest(r.answer, true); else settle(null); }

  /* Skipping counts like a question that ran out of time: no metres. The button asks once before it does it, for 4 seconds. A tap right after a key, or a double tap, is taken for a slip of the thumb */
  let armed = 0, sure = 0;
  function arm(on) { clearTimeout(sure); armed = on ? performance.now() : 0; if (on) sure = setTimeout(() => arm(false), 4000); const text = on ? 'Sicher? Nochmal drücken' : 'Weiß nicht'; if ($('skip').textContent !== text) $('skip').textContent = text; $('skip').classList.toggle('armed', on); $('ask').classList.toggle('sure', on); if (on && !kb) $('notice').textContent = ''; }
  function skip() { const t = performance.now(); if (phase !== 'ask' || reading() || guess || t - typed < 500) return; if (!armed) arm(true); else if (t - armed > 350) settle(null, true); }
  const miss = i => passes[i] ? 'Ausgelassen' : 'Zeit ist um', called = i => levels[i] ? RIDES[levels[i]].name : miss(i);

  const over = () => levels.length >= Q.length || alt >= TOP;
  function settle(answer, pass = false) {
    if (phase !== 'ask') return; hold(); clearTimeout(grace); arm(false); field.blur(); const level = answer ? answer[1] : 0, before = alt, r = RIDES[level], fast = extra(level, left), gain = r.gain + fast, says = r.says[levels.filter(l => l === level).length % r.says.length];
    levels.push(level); names.push(answer ? answer[0] : ''); gains.push(gain); passes.push(pass); alt = Math.min(TOP, alt + gain);
    $('gain').innerHTML = answer ? `<i>+</i>${metres(gain)}` : `${miss(levels.length - 1)}.`; $('on').classList.toggle('win', !!answer); $('fast').textContent = fast ? `davon ${metres(fast)} fürs Tempo` : ''; $('gain').classList.toggle('quietly', !answer); $('name').textContent = answer ? answer[0] : `Du bleibst auf ${metres(alt)}.`; $('level').textContent = answer ? `${r.name}. ${says}` : says;
    $('on').textContent = over() ? 'Zum Ergebnis' : 'Weiter'; if (r.gain) $('next').textContent = ''; show('result'); game.dataset.sky = r.sky; const round = levels, count = levels.length; stage.arrive(level, alt).then(() => { if (phase === 'result' && levels === round && levels.length === count) next(before); }); $('on').focus({ preventScroll: true });
  }

  /* Result: the round as seven rides on one rope */
  function wish(n) { const gap = n.alt - alt, missed = levels.reduce((sum, l, i) => sum + RIDES[l].gain + extra(l, SECONDS) - gains[i], 0); if (gap > 100 && gap <= missed && !levels.includes(0)) return 'Etwas schneller, und du wärst oben gewesen.'; const r = RIDES.find(o => o.gain >= gap); return !r ? 'Morgen ist auch noch ein Tag.' : r.name === 'Zu Fuß' ? 'Das wäre sich zu Fuß ausgegangen.' : `${{ Schlepplift: 'Ein', Sessellift: 'Ein' }[r.name] ?? 'Eine'} ${r.name} mehr, und du wärst oben gewesen.`; }
  function pick(i) { picked = picked === i ? -1 : i; stage.choose(picked); $('detail').textContent = picked < 0 ? $('detail').dataset.rest : levels[i] ? `${names[i]}. ${RIDES[levels[i]].name}, +${metres(gains[i])}.` : `Frage ${i + 1}: ${miss(i)}.`; [...$('taps').children].forEach((b, n) => b.setAttribute('aria-pressed', n === picked)); }
  function finish(ms) {
    const p = passed(alt), n = upcoming(alt); picked = -1; stage.skip(); $('next').textContent = 'Tippe eine Fahrt an, dann siehst du die Antwort.'; $('kicker').textContent = p ? 'Endstation' : 'Noch im Tal'; $('alt').textContent = p ? p.name : 'Talstation';
    $('final').textContent = metres(alt); $('summary').textContent = n ? `Bis ${to(n)} fehlen ${metres(n.alt - alt)}.` : 'Weiter hinauf geht es in Österreich nicht.';
    $('detail').textContent = $('detail').dataset.rest = n ? wish(n) : 'Bitte alle aussteigen.';
    $('taps').replaceChildren(...levels.map((l, i) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', `Frage ${i + 1}: ${names[i] ? names[i] + ', ' : ''}${called(i)}, ${metres(gains[i])}`); b.setAttribute('aria-pressed', false); b.onclick = () => pick(i); return b; }));
    show('end', ms); game.dataset.sky = 'blue'; stage.finish(levels, spots); $('share').focus({ preventScroll: true });
  }

  /* The picture to share: rides and altitude, never an answer */
  async function picture() {
    const { HILL, BOX, INK, ROPE, LOUD, TYPE, stamp, names: parts } = Weglos, S = 1080, c = Object.assign(document.createElement('canvas'), { width: S, height: S }), x = c.getContext('2d'), p = passed(alt), { size: k, spots: at } = line(levels, S, .72, .02), snow = px => 832 - px * SLOPE, rope = px => snow(px) - HEIGHT * k;
    await Promise.all([Weglos.ready, document.fonts.load(`60px ${LOUD}`), document.fonts.load(`600 42px ${TYPE}`)]);
    x.fillStyle = SKY.sun; x.fillRect(0, 0, S, S); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, snow(0) + 12); x.lineTo(S, snow(S) + 12); x.lineTo(S, S); x.lineTo(0, S); x.fill();
    for (let i = 0, L = HILL * .9; i * L < S; i++) { x.setTransform(.9, -.9 * SLOPE, 0, .9, i * L, snow(i * L) - HEIGHT * .9); stamp(x, 'snow', 0, 0, 1); } x.resetTransform();
    x.strokeStyle = ROPE; x.lineWidth = 5.6 * k; x.beginPath(); x.moveTo(-20, rope(-20)); x.lineTo(S + 20, rope(S + 20)); x.stroke(); for (const shade of [true, false]) levels.forEach((l, i) => { for (const n of parts(l)) if (n.endsWith('-shade') === shade) stamp(x, n, at[i], rope(at[i]), k); });
    x.fillStyle = INK; const type = (font, space, text, left, base) => { x.font = font; if ('letterSpacing' in x) x.letterSpacing = `${space}px`; x.fillText(text, left, base); };
    type(`108px ${LOUD}`, -3.8, 'weglos', 52, 134); type(`122px ${LOUD}`, -1.5, metres(alt), 52, 966); type(`600 42px ${TYPE}`, 0, `${p ? 'Endstation ' + p.name : 'Talstation'}. ${alt >= TOP ? 'Schaffst du das auch?' : 'Kommst du weiter?'}`, 58, 1032);
    return new Promise(done => c.toBlob(done, 'image/png'));
  }
  let file = null, url = '';
  $('share').onclick = async () => {
    const b = $('share'); b.disabled = true; try { const blob = await picture(); file = new File([blob], 'weglos.png', { type: 'image/png' }); URL.revokeObjectURL(url); url = URL.createObjectURL(blob); $('picture').src = url; $('picture').alt = `weglos: ${metres(alt)}, ${levels.map((l, i) => called(i)).join(', ')}`; } finally { b.disabled = false; }
    const can = !!navigator.canShare?.({ files: [file] }); $('send-card').hidden = !can; $('how').textContent = can ? 'Deine Antworten sind nicht drauf.' : finger.matches ? 'Bild lange drücken und sichern. Deine Antworten sind nicht drauf.' : 'Rechtsklick auf das Bild, dann sichern oder kopieren. Deine Antworten sind nicht drauf.'; $('card').showModal();
  };
  $('send-card').onclick = () => navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') { $('send-card').hidden = true; $('how').textContent = 'Teilen geht hier nicht. Bild lange drücken und sichern.'; } });
  $('close').onclick = () => $('card').close(); $('card').onclick = e => { if (e.target === $('card')) $('card').close(); };

  function begin() { q = 0; whole = false; alt = 0; levels = []; names = []; gains = []; passes = []; stage.clear(); stage.put('alt', 0); ask(); }
  /* The example on the start screen: two answers and what picks him up for them */
  for (const e of document.querySelectorAll('[data-ride]')) { const level = +e.dataset.ride; e.innerHTML = `<path d="M0 0H164V72L0 126.700Z" fill="${SKY[RIDES[level].sky]}"/><g transform="translate(78 -16) scale(.335)">${Weglos.scene(level, -240, 262, `<g transform="translate(158 -76) scale(1.05)">${level === 1 ? Weglos.fir(0) : Weglos.rock(0)}</g>`)}</g>`; }
  document.querySelector('#view .near').innerHTML = Weglos.art('still');
  $('go').onclick = $('again').onclick = begin;
  $('form').onsubmit = e => { e.preventDefault(); submit(); };
  /* A tap outside the field must not take the focus away (that closes the phone keyboard), and brings it back if it is gone */
  game.addEventListener('mousedown', e => { if (phase === 'ask' && e.target !== field) e.preventDefault(); });
  game.addEventListener('click', e => { if (phase === 'ask' && !e.target.closest('#suggest, #view, #skip')) field.focus({ preventScroll: true }); });
  document.addEventListener('touchmove', e => { if (!e.target.closest?.('dialog')) e.preventDefault(); }, { passive: false }); // the page itself never scrolls
  field.addEventListener('beforeinput', e => { if (reading() || (left <= 0 && e.inputType !== 'insertLineBreak')) e.preventDefault(); }); // Enter still says Ja
  field.addEventListener('focus', () => { if (phase === 'ask' && !kb) { opens(); if (kb) fit(); } });
  field.addEventListener('blur', () => { kb = false; setTimeout(() => { if (phase === 'ask') fit(); }, 60); });
  field.oninput = () => { if (reading()) { field.value = ''; return; } typed = performance.now(); forget(); arm(false); }; // nothing in the picture moves while he writes
  $('skip').onclick = skip;
  $('yes').onclick = () => settle(guess);
  $('no').onclick = () => { if (left <= 0) return settle(null); forget(); field.focus({ preventScroll: true }); field.select(); fit(280); };
  $('on').onclick = () => { if (over()) return finish(); stage.skip(); q++; ask(); };
  $('view').onclick = () => { whole = !whole; fit(700); }; // stays as chosen until the end of the round
  addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.dataset.keys = ''; }); // focus rings only for people who tab
  addEventListener('resize', refit); vv?.addEventListener('scroll', pin); vv?.addEventListener('resize', () => { pin(); clearTimeout(soon); soon = setTimeout(() => { if (phase !== 'ask') return; if (finger.matches && document.activeElement === field) { const small = now() < (full.get(game.clientWidth) ?? 0) * .8; if (small) { kb = shrunk = true; hard = false; } else if (shrunk) kb = shrunk = false; } fit(280); }, 90); });

  /* First picture: the name rides in on the rope */
  refit(); document.fonts?.ready.then(() => fit(0)); stage.hello(); setInterval(() => { if (phase === 'start' && !document.hidden) stage.gust(); }, 5200);

  /* A republish reloads the page: carry the round over */
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ q, levels, names, gains, passes, phase, left: ticking ? (ends - performance.now()) / 1000 : left, typed: field.value }));
  const restore = d => {
    if (!d?.levels || d.phase === 'start') return; levels = d.levels.map(Number); names = d.names ?? levels.map(() => ''); gains = d.gains ?? levels.map(l => RIDES[l].gain); passes = d.passes ?? []; q = d.q; alt = heights().at(-1) ?? 0; stage.put('alt', alt); 
    if (d.phase !== 'end') stage.place(alt);
    if (d.phase === 'end' || (d.phase === 'result' && over())) return finish(0); if (d.phase === 'result') { q = levels.length; return ask(); } ask(Math.max(5, d.left), d.typed, 0);
  };
  hot?.ready ? hot.ready(restore) : restore(hot?.data);
}
