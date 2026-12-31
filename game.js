// weglos POC: one round in the browser. Nothing is sent. The only thing kept on the phone is who rides, Ferdl or Gitti.
{
  const SECONDS = 30, READ = 3, CONFIRM = 5, BONUS = 25; // READ: seconds to read before the clock starts. BONUS: highest speed bonus in percent
  const { SUMMITS, TOP, RIDES, SKY, SLOPE, HEIGHT, metres, line, RIDERS, BAG, SHARED } = window.Weglos, Q = window.QUESTIONS;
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

  /* The rider. The choice is kept on this device. Without storage (private window) the game simply asks again */
  const KEY = 'weglos.rider', kept = () => { try { const k = localStorage.getItem(KEY); return RIDERS[k] ? k : null; } catch { return null; } };
  let who = kept(), told = {}, turnedUp = 0; const other = () => who === 'f' ? 'g' : 'f';
  const speak = (text, k = who) => text.replaceAll('{N}', RIDERS[k].name);
  const line2 = (what, list) => { const n = told[what] = (told[what] ?? -1) + 1; return speak(list[n % list.length]); }; // the lines of a list in turn
  const near = k => { const e = document.querySelector('#view .near'); e.innerHTML = Weglos.art(k === 'g' ? 'g-still' : 'still'); e.setAttribute('viewBox', k === 'g' ? '-4 98 53 53' : '-2 106 48 48'); }; // the rider's head on the button that brings the camera back
  function board(k, keep = true) { who = k; stage.rider(k); Weglos.load(k); near(k); if (keep) try { localStorage.setItem(KEY, k); } catch { /* private window */ } }

  /* Layout: the text decides how much snow is needed, the rope takes the rest.
     On touch screens there is a second layout for writing (focus): the scene scrolls up and away, and only the question, the field and the keyboard are left. Without the keyboard the scene is back.
     Nobody tells a page that the keyboard is open. So it counts as open from the moment the field gets the focus, until the field loses it or the visible part of the page has grown back. */
  const place = () => game.classList.contains('wide') ? .24 : phase === 'start' || (phase === 'ask' && !names.length) ? .62 : .45; // before the first ride there is room on the left for the valley station
  let rest = { size: .3, spots: [] }; // the result: how big the rides are and where they hang
  const spots = () => rest.spots.map(x => x / game.clientWidth);
  const above = new Map(), full = new Map(), vv = window.visualViewport; let laid = '', last = '', hung = 200, kb = false, shrunk = false; // kb: the keyboard is open. shrunk: we have seen it take its part of the page
  const now = () => Math.min(game.clientHeight, vv ? vv.height * vv.scale : 1e4);
  function visible(W, H) { full.set(W, Math.max(H, full.get(W) ?? 0)); if (now() < full.get(W) * .8) above.set(W, now()); return above.get(W) ?? H * (W > H ? .46 : H < 600 ? .47 : .53); } // the part above the keyboard: assumed for the first question, measured from then on
  /* Tablets often have a real keyboard, and then nothing covers the page: when no part of it is taken, the scene stays */
  let hard = false, look = 0; const opens = () => { kb = finger.matches && !hard; shrunk = false; clearTimeout(look); if (kb && Math.min(game.clientWidth, game.clientHeight) >= 600) look = setTimeout(() => { if (!kb || shrunk || phase !== 'ask') return; hard = true; kb = false; fit(); }, 1200); };
  function fit(ms = 650) {
    const W = game.clientWidth, H = game.clientHeight, wide = W >= 600 && W / H > (W < 760 ? 1.5 : 1.15), focus = phase === 'ask' && kb, panel = $('panel'), chooses = phase === 'choose';
    const seen = visible(W, H), home = phase === 'start', far = home || (whole && !focus && (phase === 'result' || phase === 'ask'));
    game.classList.toggle('wide', wide); game.classList.toggle('focus', focus); game.classList.toggle('short', H < 600); game.classList.toggle('cramped', focus && seen < 360); game.toggleAttribute('data-far', far);
    if (phase === 'end') { rest = line(levels, W, wide ? Math.min(W / 2300, H / 1300) : W / 1180, wide ? .035 : .015); const a = $('alt'); a.style.setProperty('--stop', '100px'); const room = wide ? W * .5 : W - 2 * panel.offsetLeft; a.style.setProperty('--stop', `${Math.min(100 * room / a.offsetWidth, wide ? H * .1 : Math.min(H * .056, 60)).toFixed(1)}px`); }
    if (phase === 'result') { const e = $('gain'); e.style.fontSize = ''; const room = panel.clientWidth / e.offsetWidth; if (room < 1) e.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(e).fontSize) * room)}px`; }
    game.style.setProperty('--friend', `${phase === 'end' ? Math.round(wide ? Math.min(W * .13, H * .26) : W * .29) : 0}px`); // room for the rider beside the text
    const x = panel.offsetLeft, tall = panel.offsetHeight, foot = wide ? Math.max(20, Math.min(96, H * .08)) : Math.max(18, Math.min(H * .034, 40)), air = wide ? Math.max(16, H * .04) : 22;
    let g = focus ? -90 : Math.max(air + 60, H - foot - tall - air + x * SLOPE); const aside = home && wide ? document.querySelector('.sample') : null; if (aside?.offsetHeight) g = Math.min(g, H - foot - aside.offsetHeight - air * .6 + (x + aside.offsetLeft) * SLOPE); // on wide screens the example stands in the snow to the left of the text
    const top = focus ? (wide ? 34 : seen < 360 ? 44 : 68) : aside?.offsetHeight ? H - foot - tall : Math.max(8, g - x * SLOPE + air); // focus: the hill is just above the picture
    const key = [phase, focus, far, W, H, wide, Math.round(g), Math.round(top)].join(); if (key === laid) return; laid = key;
    panel.style.transition = ms && last === phase ? `top ${ms}ms cubic-bezier(.65,0,.35,1)` : 'none'; last = phase; panel.style.top = `${top}px`;
    let crown = 0, lift = 0, name = null, over = 20; // the whole mountain: how big the summits are, and how much higher the rope ends because of them
    let gap; /* 118: on a small phone the station needs room below the altitude */ if (home) { // the name hangs in front of the mountain, as big as the sky allows. The Großglockner stays under its rope
      const k = wide ? Math.min(W * .47 / 390, H / 560) : Math.min(.84 * W / 390, H / 860); name = { k, y: wide ? W * .0215 * SLOPE + 334 * k * SLOPE + H * .05 : W * SLOPE + 14 }; over = Math.max(16, name.y - W * .9 * SLOPE + (wide ? 26 : 58 * k));
    }
    if (phase === 'end') gap = HEIGHT * rest.size;
    else if (chooses) gap = HEIGHT * (wide ? H / 690 : Math.min(W / 330, 1.9));
    else if (focus) gap = hung;
    else if (far) { // he, his ride and the station are small, so that the mountain is big
      const size = (home ? 1.4 : 1) * (wide ? Math.max(.15, Math.min(W / 6000, H / 3750, .34)) : Math.max(.135, Math.min(W / 2700, .27))); gap = HEIGHT * size;
      crown = Math.max(wide ? .34 : .5, Math.min((wide ? Math.min(W / 1440, H / 860) : W / 560) * (home ? 1.45 : 1), 1.4, size + (g - gap - .9 * W * SLOPE - over) / stage.RISE)); lift = stage.RISE * (crown - size);
    }
    else gap = Math.min(g - place() * W * SLOPE - (wide ? H * (H < 600 ? .17 : names.length ? .245 : .25) : H < 600 ? (heights().at(-2) > 60 ? 80 : 128) : (names.length ? 118 : 138) + W * .1), HEIGHT * (wide ? H / 690 : Math.min(W / 388, 1.9)));
    if (phase !== 'end' && !far) gap = Math.max(50, gap); hung = gap; game.classList.toggle('high', (phase === 'end' || far ? g - gap - lift : g) - W * .92 * SLOPE < 90);
    /* The person: in the middle of the scene. On the start screen small in the valley, but still big enough to be recognised */
    const s = gap / HEIGHT, at = place(), size = home ? s * 1.3 : s;
    stage.fit({ W, H, wide, g, gap, bare: chooses, mx: chooses ? null : at, ms: size, whole: far, crown, name, room: home ? over : undefined, most: !wide && !home && g - gap - lift - .9 * W * SLOPE < 70 ? (W - 88) / W : .9, tell: H < 600 && !far, text: [x, top] }, ms);
    const v = $('view'); v.hidden = focus || (phase !== 'ask' && phase !== 'result'); v.style.left = wide ? '' : `${W - 24 - 44}px`; v.style.top = wide ? '' : '18px'; v.setAttribute('aria-label', whole ? 'Näher heran' : 'Ganzen Berg zeigen'); $('word').textContent = whole ? 'Näher heran' : 'Ganzer Berg';
    if (chooses) { // both stand on the slope, facing the player, as big as the room under the headline allows
      const spots = wide ? [W * .155, W * .4] : [W * .25, W * .735], head = $('sky').offsetTop + $('alt').offsetHeight, k = Math.min(wide ? H / 520 : 1.5 * W / 390, (g - spots[1] * SLOPE - head - 6) / 234);
      [...$('pair').querySelectorAll('.one')].forEach((e, i) => { e.style.left = `${spots[i]}px`; e.style.top = `${g - spots[i] * SLOPE + 5 * k}px`; e.style.setProperty('--k', k.toFixed(3)); });
      [...$('pair').querySelectorAll('.tree')].forEach((e, i) => { const at = (wide ? [.02, .53] : [.03, 1.0])[i] * W; e.style.left = `${at}px`; e.style.top = `${g - at * SLOPE}px`; e.style.setProperty('--k', (k * .62).toFixed(3)); });
    }
    friend();
    if (phase === 'end') [...$('taps').children].forEach((b, i) => { const at = spots()[i] * W; b.style.left = `${at}px`; b.style.top = `${g - gap - at * SLOPE - 6}px`; b.style.height = `${gap + 12}px`; b.style.width = `${Math.max(44, .95 * W / levels.length)}px`; });
  }
  /* The rider beside the text, facing the player. After a wrong try on a phone: from behind the keyboard, if it is really there and leaves room. At the end: in the snow beside the buttons */
  let miffed = false;
  function friend() {
    const e = $('friend'), W = game.clientWidth, H = game.clientHeight, up = Weglos.BOX[`${who}-wrong`], box = game.getBoundingClientRect(); let k = 0, foot = 0, x = 0, pose = '';
    if (phase === 'ask' && kb && shrunk && miffed) { const seen = visible(W, H), room = seen - ($('tempo').getBoundingClientRect().bottom - box.top) - 10; k = Math.min(2.06 * W / 390, room / 124); pose = 'wrong'; x = W - (up[0] + up[2]) * k * .92 - 4; foot = seen + (310 - up[1] - 124) * k; if (room < 110 || W > H) k = 0; else e.style.height = `${seen}px`; }
    if (phase === 'end') { pose = 'top'; const from = $('final').getBoundingClientRect().bottom - box.top + 8, to = H - Math.max(12, H * .02), b = Weglos.BOX[`${who}-top`], free = W - 8 - ($('again').getBoundingClientRect().right - box.left) - 8, room = Math.min(free, parseFloat(game.style.getPropertyValue('--friend'))); k = Math.min(room / b[2], (to - from) / b[3], 2); x = W - (game.classList.contains('wide') ? parseFloat(getComputedStyle($('panel')).right) : 8) - (b[0] + b[2]) * k; foot = to - 4 * k; e.style.height = '100%'; if (k < .4) k = 0; }
    game.classList.toggle('miffed', k > 0 && phase === 'ask'); game.style.setProperty('--bust', `${Math.round(Math.max(0, W - x + 60 * k - $('panel').offsetLeft))}px`); const face = k > 0 ? `${who}-${pose}` : '';
    if (e.dataset.face !== face) { e.dataset.face = face; e.innerHTML = face ? `<svg overflow="visible" width="1" height="1"><g>${pose === 'top' ? Weglos.shade('man') : ''}${Weglos.facing(who, pose)}</g></svg>` : ''; } e.hidden = !face;
    if (face) { e.firstChild.style.cssText = `left:${x.toFixed(1)}px;top:${foot.toFixed(1)}px`; e.firstChild.firstChild.setAttribute('transform', `scale(${k.toFixed(3)}) translate(0 -310)`); }
  }
  let was = 0, soon = 0; const refit = () => { const W = game.clientWidth; fit(W === was ? 280 : 0); was = W; };
  /* Phones slide the whole page up when they think the keyboard hides the field. This holds the game in place. */
  const pin = () => { if (scrollY) scrollTo(0, 0); const off = vv && vv.scale < 1.05 ? vv.offsetTop : 0; game.style.transform = off > .5 ? `translateY(${off}px)` : ''; };

  function show(name, ms) {
    phase = name; game.dataset.phase = name; for (const id of ['start', 'choose', 'ask', 'result', 'end']) $(id).hidden = id !== name; $('pair').hidden = name !== 'choose'; miffed = false; $('taps').hidden = name !== 'end'; $('count').hidden = name !== 'ask' && name !== 'result'; if (name !== 'end') $('kicker').textContent = '';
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
  function next(before = alt) { const n = upcoming(alt), p = passed(alt), fresh = p && p.alt > before; const far = n ? `${n.name}: noch ${metres(n.alt - alt)}` : ''; $('next').textContent = fresh ? `${p.name} geschafft.\n${n ? line2('summit', RIDERS[who].summit) : ''}` : far; }

  const count = () => { $('count').textContent = `Frage ${q + 1}/${Q.length}`; $('count').setAttribute('aria-label', `Frage ${q + 1} von ${Q.length}`); };
  function ask(time = SECONDS + READ, typed = '', ms) {
    left = time; guess = null; $('text').textContent = Q[q].text; field.value = typed; forget(); arm(false); count(); next();
    opens(); show('ask', ms); field.focus({ preventScroll: true }); pin(); paint('ice'); stage.wait(); start();
  }
  function say(text, more) { $('notice').textContent = text; if (more) { $('notice').append(el('span', 'aside', ` ${more}`)); miffed = true; stage.pose('wrong'); if (kb) friend(); else fit(280); } const f = $('form'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); field.select(); stage.jerk(); }
  /* Almost right: the question comes under the field, and what he wrote stays where it is. Ja or Enter takes the suggestion, writing on drops it. */
  function suggest(answer, last) { guess = answer; asked = performance.now(); arm(false); $('notice').textContent = `Meinst du ${answer[0]}?`; $('ask').classList.add('asks'); $('suggest').hidden = false; fit(280); if (last) expire(); }
  function forget() { guess = null; if (miffed && kb) { miffed = false; friend(); } $('notice').textContent = ''; $('ask').classList.remove('asks'); $('suggest').hidden = true; }
  const expire = () => { clearTimeout(grace); grace = setTimeout(() => settle(null), CONFIRM * 1000); }; // time is up, a few seconds to say Ja
  function submit() {
    if (phase !== 'ask' || reading()) return; if (guess) { if (performance.now() - asked > 500) settle(guess); return; } const r = check(field.value, Q[q].answers);
    if (r.type === 'match') settle(r.answer); else if (r.type === 'near') suggest(r.answer, false);
    else if (r.type === 'several') say('Bitte genauer.'); else if (r.type === 'none') say('Steht nicht auf unserer Liste.', line2('wrong', RIDERS[who].wrong));
  }
  function timeUp() { if (guess) return expire(); const r = check(field.value, Q[q].answers); if (r.type === 'match') settle(r.answer); else if (r.type === 'near') suggest(r.answer, true); else settle(null); }

  /* Skipping counts like a question that ran out of time: no metres. The button asks once before it does it, for 4 seconds. A tap right after a key, or a double tap, is taken for a slip of the thumb */
  let armed = 0, sure = 0;
  function arm(on) { clearTimeout(sure); armed = on ? performance.now() : 0; if (on) sure = setTimeout(() => arm(false), 4000); const text = on ? 'Sicher? Nochmal drücken' : 'Weiß nicht'; if ($('skip').textContent !== text) $('skip').textContent = text; $('skip').classList.toggle('armed', on); $('ask').classList.toggle('sure', on); if (on && !kb) $('notice').textContent = ''; }
  function skip() { const t = performance.now(); if (phase !== 'ask' || reading() || guess || t - typed < 500) return; if (!armed) arm(true); else if (t - armed > 350) settle(null, true); }
  const miss = i => passes[i] ? 'Ausgelassen' : 'Zeit ist um', called = i => levels[i] ? RIDES[levels[i]].name : miss(i);

  const over = () => levels.length >= Q.length || alt >= TOP;
  function settle(answer, pass = false) {
    if (phase !== 'ask') return; hold(); clearTimeout(grace); arm(false); field.blur(); const level = answer ? answer[1] : 0, before = alt, r = RIDES[level], fast = extra(level, left), gain = r.gain + fast;
    levels.push(level); names.push(answer ? answer[0] : ''); gains.push(gain); passes.push(pass); alt = Math.min(TOP, alt + gain); const me = RIDERS[who], says = pass && !answer ? line2('skipped', me.skipped) : line2(`says${level}`, me.says[level]), rare = level > 2 && !(turnedUp++ % 2); // rare: on every other good ride the one who stayed behind may turn up
    $('gain').innerHTML = answer ? `<i>+</i>${metres(gain)}` : `${miss(levels.length - 1)}.`; $('on').classList.toggle('win', !!answer); $('fast').textContent = fast ? `davon ${metres(fast)} fürs Tempo` : answer ? '' : `Der Lift ist ohne ${me.name} gefahren.`; $('gain').classList.toggle('quietly', !answer); $('name').textContent = answer ? answer[0] : `Ihr bleibt auf ${metres(alt)}.`; $('level').textContent = answer ? `${r.name}. ${says}` : says;
    $('on').textContent = over() ? 'Zum Ergebnis' : 'Weiter'; if (r.gain) $('next').textContent = ''; show('result'); game.dataset.sky = r.sky; const round = levels, count = levels.length; stage.arrive(level, alt, { pose: pass ? 'wait' : 'wrong', guest: rare }).then(() => { if (phase === 'result' && levels === round && levels.length === count) next(before); }); $('on').focus({ preventScroll: true });
  }

  /* Result: the round as seven rides on one rope */
  function pick(i) { picked = picked === i ? -1 : i; stage.choose(picked); $('detail').textContent = picked < 0 ? $('detail').dataset.rest : levels[i] ? `${names[i]}. ${RIDES[levels[i]].name}, +${metres(gains[i])}.` : `Frage ${i + 1}: ${miss(i)}.`; [...$('taps').children].forEach((b, n) => b.setAttribute('aria-pressed', n === picked)); }
  function finish(ms) {
    const p = passed(alt), n = upcoming(alt); picked = -1; stage.skip(); $('next').textContent = 'Tippe eine Fahrt an, dann siehst du die Antwort.'; $('kicker').textContent = p ? 'Endstation' : 'Noch im Tal'; $('alt').textContent = p ? p.name : 'Talstation';
    $('final').textContent = metres(alt); $('summary').textContent = n ? `Bis ${to(n)} fehlen ${metres(n.alt - alt)}.` : 'Weiter hinauf geht es in Österreich nicht.';
    const me = RIDERS[who]; $('detail').textContent = $('detail').dataset.rest = `${speak(!n ? me.topEnd : p ? me.end : me.valleyEnd)}\n${speak(RIDERS[other()].other, other())}`;
    $('taps').replaceChildren(...levels.map((l, i) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', `Frage ${i + 1}: ${names[i] ? names[i] + ', ' : ''}${called(i)}, ${metres(gains[i])}`); b.setAttribute('aria-pressed', false); b.onclick = () => pick(i); return b; }));
    show('end', ms); game.dataset.sky = 'blue'; stage.finish(levels, spots); $('share').focus({ preventScroll: true });
  }

  /* The picture to share: the rider on the best ride of the round, and the altitude. Never an answer */
  async function picture() {
    const { HILL, INK, ROPE, LOUD, TYPE, SNOW, stamp, names: parts } = Weglos, W = 1080, H = 1520, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'), best = levels.reduce((a, l) => Math.max(a, l), 0);
    await Promise.all([Weglos.ready, Weglos.load(who), document.fonts.load(`60px ${LOUD}`), document.fonts.load(`600 42px ${TYPE}`)]);
    const k = 2.05, mid = [.5, .47, .56, .45, .5, .5][best] * W, at = u => 922 - (u - mid) * SLOPE, rope = u => at(u) - HEIGHT * k, sky = SKY[RIDES[best].sky]; // at: the height of the snow
    x.fillStyle = sky; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, at(0) + 16 * k); x.lineTo(W, at(W) + 16 * k); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    for (let i = 0, L = HILL * k; i * L < W; i++) { x.setTransform(k, -k * SLOPE, 0, k, i * L, at(i * L) - HEIGHT * k); stamp(x, 'snow', 0, 0, 1); } x.resetTransform();
    const put = (name, u, size, down = 0) => stamp(x, name, u, at(u) + down - HEIGHT * size, size); // things on the slope
    if (best < 5) { put('fir0', W * .07, k * .85, 6); put('rock1', W * .93, k, 6); } else { put('rock0', W * .1, k, 30); put('rock1', W * .95, k, 6); }
    x.strokeStyle = ROPE; x.lineWidth = 5.6 * k; x.beginPath(); x.moveTo(-20, rope(-20)); x.lineTo(W + 20, rope(W + 20)); x.stroke();
    if (best) for (const n of parts(best, who)) stamp(x, n, mid, rope(mid), k); else { put('man-shade', mid, k); put(`${who}-wrong`, mid, k); }
    x.fillStyle = INK; const type = (font, space, text, left, base) => { x.font = font; if ('letterSpacing' in x) x.letterSpacing = `${space}px`; x.fillText(text, left, base); };
    type(`54px ${LOUD}`, -.8, `${RIDERS[who].name} und ich`, 72, 1182); type(`186px ${LOUD}`, -4.6, metres(alt), 66, 1344); type(`400 41px ${TYPE}`, 0, SHARED[best], 72, 1412); type(`46px ${LOUD}`, -1.4, 'weglos', 72, 1482);
    x.textAlign = 'right'; type(`600 38px ${TYPE}`, 0, alt >= TOP ? 'Schaffst du das auch?' : 'Kommst du weiter?', W - 72, 1480);
    return new Promise(done => c.toBlob(done, 'image/png'));
  }
  let file = null, url = '';
  $('share').onclick = async () => {
    const b = $('share'); b.disabled = true; try { const blob = await picture(); file = new File([blob], 'weglos.png', { type: 'image/png' }); URL.revokeObjectURL(url); url = URL.createObjectURL(blob); $('picture').src = url; $('picture').alt = `${RIDERS[who].name} und ich: ${metres(alt)}. ${SHARED[Math.max(...levels)]}`; } finally { b.disabled = false; }
    const can = !!navigator.canShare?.({ files: [file] }); $('send-card').hidden = !can; $('how').textContent = can ? 'Deine Antworten sind nicht drauf.' : finger.matches ? 'Bild lange drücken und sichern. Deine Antworten sind nicht drauf.' : 'Rechtsklick auf das Bild, dann sichern oder kopieren. Deine Antworten sind nicht drauf.'; $('card').showModal();
  };
  $('send-card').onclick = () => navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') { $('send-card').hidden = true; $('how').textContent = 'Teilen geht hier nicht. Bild lange drücken und sichern.'; } });
  $('close').onclick = () => $('card').close(); $('card').onclick = e => { if (e.target === $('card')) $('card').close(); };

  /* Who rides? Asked once, right after the first Einsteigen. Tapping one of them shows how they get ready: hat down, glasses on */
  let taken = null; const picks = [...document.querySelectorAll('.who')];
  $('pair').innerHTML = `<svg class="tree"><g>${Weglos.fir(0)}</g></svg><svg class="tree"><g>${Weglos.fir(2)}</g></svg>${['f', 'g'].map(k => `<div class="one" data-who="${k}"><svg><g>${Weglos.shade('man')}<g class="front">${Weglos.facing(k, 'front')}</g><g class="ready">${Weglos.facing(k, 'pick')}</g></g></svg></div>`).join('')}`;
  for (const b of picks) { const o = RIDERS[b.dataset.who]; b.append(el('strong', '', o.name), el('span', '', o.trait)); }
  function take(k) { taken = k; game.dataset.pick = k ?? ''; for (const b of picks) b.setAttribute('aria-pressed', b.dataset.who === k); $('hint').textContent = k ? `Du antwortest.\n${RIDERS[k].name} fährt.` : 'Du antwortest.\nEiner von den beiden muss fahren.'; $('ride').textContent = `Mit ${RIDERS[k ?? 'f'].name} fahren`; $('ride').style.visibility = k ? '' : 'hidden'; if (k) Weglos.load(k); }
  for (const e of [...picks, ...document.querySelectorAll('.one')]) e.addEventListener('click', () => take(e.dataset.who));
  function choose(ms) { take(null); $('alt').textContent = 'Wer fährt heute?'; $('next').textContent = ''; show('choose', ms); paint('ice'); }
  $('ride').onclick = () => { board(taken); begin(); };

  /* Coming back: the rider is already there, with something in the rucksack that changes with the day */
  function greet() {
    const known = !!who; document.querySelector('#start .new').hidden = known; document.querySelector('#start .back').hidden = $('swap').hidden = !known; if (!known) return;
    const [thing, text] = BAG[new Date().getDay()], b = Weglos.BOX[`bag-${thing}`]; board(who, false); stage.pose('wave'); $('waits').textContent = `${RIDERS[who].name} steht schon da.`; $('whose').textContent = RIDERS[who].bag; $('inside').textContent = text; $('thing').src = Weglos.file(`bag-${thing}`); $('thing').style.aspectRatio = `${b[2]}/${b[3]}`; $('swap').textContent = `Mit ${RIDERS[other()].name}`;
  }
  $('swap').onclick = () => { board(other()); greet(); };

  function begin() { const stay = phase === 'start'; told = {}; turnedUp = 0; q = 0; whole = false; alt = 0; levels = []; names = []; gains = []; passes = []; stage.clear(stay); stage.put('alt', 0); ask(); }
  /* The example on the start screen: two answers and what they are worth, she on foot and he on the best ride */
  for (const e of document.querySelectorAll('[data-ride]')) { const level = +e.dataset.ride; e.innerHTML = `<path d="M0 0H164V72L0 126.700Z" fill="${SKY[RIDES[level].sky]}"/><g transform="translate(78 -16) scale(.335)">${Weglos.scene(level, -240, 262, `<g transform="translate(158 -76) scale(1.05)">${level === 1 ? Weglos.fir(0) : Weglos.rock(0)}</g>`, true, level === 1 ? 'g' : 'f')}</g>`; }
  if (who) greet(); else near('f');
  $('go').onclick = () => { if (who) begin(); else choose(); }; $('again').onclick = begin;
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
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ who, q, levels, names, gains, passes, phase, left: ticking ? (ends - performance.now()) / 1000 : left, typed: field.value }));
  const restore = d => {
    if (!d?.levels || d.phase === 'start' || d.phase === 'choose') return; board(RIDERS[d.who] ? d.who : who ?? 'f'); levels = d.levels.map(Number); names = d.names ?? levels.map(() => ''); gains = d.gains ?? levels.map(l => RIDES[l].gain); passes = d.passes ?? []; q = d.q; alt = heights().at(-1) ?? 0; stage.put('alt', alt); 
    if (d.phase !== 'end') stage.place(alt);
    if (d.phase === 'end' || (d.phase === 'result' && over())) return finish(0); if (d.phase === 'result') { q = levels.length; return ask(); } ask(Math.max(5, d.left), d.typed, 0);
  };
  hot?.ready ? hot.ready(restore) : restore(hot?.data);
}
