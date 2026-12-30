/* weglos: the numbers of the climb and every figure in the game.
   Each figure is one picture in art/, drawn from the same small model. BOX says where it sits: left, top, width, height.
   Origin (0,0) is the point where the ride holds the rope, 310 units above the snow. */
window.Weglos = (() => {
  const TOP = 3798, metres = n => `${Math.round(n).toLocaleString('de-AT').replace(/[\s\u00a0\u202f]/g, '.')}\u00a0m`;
  const SUMMITS = [['Hermannskogel', 542], ['Geschriebenstein', 884], ['Schöckl', 1445], ['Ötscher', 1893], ['Schneeberg', 2076], ['Grimming', 2351], ['Hoher Dachstein', 2995], ['Piz Buin', 3312], ['Großvenediger', 3657], ['Großglockner', TOP]].map(([name, alt]) => ({ name, alt }));
  const INK = '#16202b', SNOW = '#ffffff', RED = '#e24d2b', ROPE = '#272e36', LOUD = "'Special Gothic Expanded One', 'Arial Black', sans-serif", TYPE = "'Special Gothic', Arial, sans-serif";
  const HEIGHT = 310, SLOPE = 1 / 3, STEPS = 12;
  const ART = window.WEGLOS_ART ?? (document.currentScript?.src ?? '').replace(/[^/]*$/, '') + 'art/'; // the folder with the pictures: beside this file
  const BOX = {
    'bag-bier': [-19.0, 235.7, 51.0, 55.0], 'bag-ersatz': [-28.3, 241.7, 56.0, 41.3], 'bag-gurkerl': [-16.7, 232.0, 33.3, 59.3], 'bag-krapfen': [-36.0, 241.3, 72.7, 56.3],
    'bag-semmel': [-29.3, 245.3, 58.7, 47.0], 'bag-thermos': [-12.7, 223.7, 35.7, 68.0], 'bag-zeitung': [-26.0, 231.3, 50.3, 60.0], 'f-front': [-46.0, 103.2, 93.2, 211.0],
    'f-pick': [-46.0, 106.2, 93.2, 208.0], 'f-top': [-43.5, 86.5, 93.8, 227.8], 'f-wait': [-42.5, 103.2, 86.8, 211.0], 'f-wave': [-43.5, 103.2, 98.0, 211.0],
    'f-wrong': [-59.5, 103.2, 122.8, 211.0], 'g-chair': [-63.5, -1.5, 203.5, 258.1], 'g-front': [-42.8, 99.5, 96.0, 214.5], 'g-gondola': [-93.1, -2.3, 186.2, 284.2],
    'g-goods': [-156.5, -1.9, 313.1, 303.8], 'g-pick': [-42.8, 99.5, 96.0, 214.5], 'g-still': [-55.0, 98.8, 111.9, 210.8], 'g-tbar': [-164.6, 8.1, 208.5, 350.4],
    'g-top': [-43.2, 99.5, 89.5, 214.8], 'g-wait': [-44.5, 99.5, 87.2, 214.8], 'g-wave': [-43.2, 99.5, 97.2, 214.8], 'g-wrong': [-42.0, 99.5, 85.8, 214.8],
    'g-walk': [-55.0, 98.8, 111.92, 216.92], 'base-shade': [-182.0, 193.0, 405.0, 195.0], base: [-197.5, -115.4, 274.6, 498.8], 'chair-empty': [-63.5, -1.5, 102.7, 235.4],
    'chair-shade': [14.0, 185.0, 181.0, 115.0], chair: [-63.5, -1.5, 203.5, 258.1], clip: [-21.8, -13.2, 43.5, 26.5], fir0: [-34.5, 189.1, 112.3, 135.0],
    fir1: [-31.8, 210.0, 96.8, 111.8], fir2: [-36.4, 173.6, 124.1, 152.3], 'gondola-empty': [-93.1, -2.3, 186.2, 284.2], 'gondola-shade': [-60.0, 185.0, 279.0, 154.0],
    gondola: [-93.1, -2.3, 186.2, 284.2], 'goods-empty': [-156.5, -1.9, 313.1, 288.5], 'goods-shade': [-97.0, 186.0, 304.0, 156.0], goods: [-156.5, -1.9, 313.1, 303.8],
    grip: [-34.0, -25.7, 67.7, 44.0], 'letter-e': [-32.1, -0.9, 64.1, 90.9], 'letter-g': [-33.0, -0.9, 65.3, 101.5], 'letter-l': [-17.4, -0.9, 34.7, 90.3],
    'letter-o': [-32.4, -0.9, 65.0, 90.6], 'letter-s': [-30.9, -0.9, 61.5, 90.9], 'letter-w': [-44.2, -0.9, 88.2, 92.4], 'man-shade': [-22.0, 245.0, 145.0, 72.0],
    mast: [-48.1, -22.3, 96.2, 182.7], peak0: [-82.7, 252.7, 140.9, 79.5], peak1: [-54.5, 252.7, 93.6, 76.4], post: [-37.1, -6.7, 172.9, 317.9],
    rock0: [-58.2, 250.9, 105.9, 75.9], rock1: [-50.5, 265.5, 91.4, 62.7], sign3: [-36.6, 54.1, 73.1, 40.8], sign5: [-53.2, 54.1, 106.2, 40.8],
    still: [-55.0, 98.8, 112.3, 210.8], 'tbar-empty': [-18.5, 8.1, 33.1, 196.2], 'tbar-shade': [-144.0, 186.0, 340.0, 177.0], tbar: [-164.6, 8.1, 208.5, 350.4],
    top: [-400.0, 149.5, 785.5, 320.5], walk: [-55.0, 98.8, 112.31, 216.92], snow: [0, 228, 1171.5, 208] };
  const HILL = 1169.6; // the hill repeats after this many units

  const file = name => ART[name] ?? `${ART}${name}.webp`; // ART can also be a list of the pictures by name
  const art = (name, more = '') => { const [x, y, w, h] = BOX[name]; return `<image href="${file(name)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" decoding="sync" ${more}/>`; };
  /* All pictures are fetched before the first ride, so nothing pops up late. First what everybody sees, then the two riders. load('g') asks for Gitti's pictures right away */
  const fetched = {}, load = who => fetched[who] ??= Promise.all(Object.keys(BOX).filter(name => owner(name) === who).map(name => new Promise(done => { const i = new Image(); i.onload = i.onerror = () => done(i); i.src = file(name); BOX[name].img = i; }))), picture = name => BOX[name].img;
  const owner = name => /^(f-|(still|walk|tbar|chair|gondola|goods)$)/.test(name) ? 'f' : name.startsWith('g-') ? 'g' : /^bag-/.test(name) ? 'bag' : 'all', ready = load('all'); ready.then(() => { load('f'); load('g'); });

  /* The shadow a figure throws on the snow. It stays on the ground while the figure hangs, swings or jumps. */
  const shade = name => art(`${name}-shade`);
  const grip = art('grip'), clip = art('clip'), letter = c => art(`letter-${c}`);

  /* Two people can play the round. who is 'f' for Ferdl (yellow hat, moustache, green jacket) or 'g' for Gitti (bun, red headband, glacier glasses, cream jacket). Both have blue skis, and they throw the same shadow.
     On foot the skis are strapped to the rucksack; every ride has a place for them.
     phase: 0 to 1 is one full step cycle. Without a phase they stand and wait.
     pose: how they stand when they face you: front, pick, wait, wrong, top or wave. */
  const of = (name, who) => who === 'g' ? `g-${name}` : name, facing = (who, pose) => art(`${who}-${pose}`);
  const strip = who => { const [x, y, w, h] = BOX[of('walk', who)]; return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden"><image data-strip="" href="${file(of('walk', who))}" width="${w * STEPS}" height="${h}" preserveAspectRatio="none" decoding="sync"/></svg>`; };
  const legs = (g, phase) => { const walks = phase != null; g.querySelector('[data-still]').style.display = walks ? 'none' : ''; g.querySelector('[data-walks]').style.display = walks ? '' : 'none'; if (walks) { const e = g.querySelector('[data-strip]'); e.setAttribute('x', -e.getAttribute('width') / STEPS * (Math.floor(phase * STEPS + STEPS) % STEPS)); } };
  const person = (phase, who = 'f') => { const walks = phase != null, one = strip(who); return `<g data-body=""><g data-still="" ${walks ? 'style="display:none"' : ''}>${art(of('still', who))}</g><g data-walks="" ${walks ? '' : 'style="display:none"'}>${walks ? one.replace('data-strip=""', `data-strip="" x="${-BOX[of('walk', who)][2] * Math.floor(phase * STEPS)}"`) : one}</g></g>`; };

  /* The rides. on: is somebody on board? Without a rider they come and leave empty. */
  const walk = (on, who) => on ? person(.12, who) : '', by = name => (on, who) => art(on ? of(name, who) : `${name}-empty`), empty = () => art('tbar-empty');

  /* What stands on the slope. Its foot is at (0,310) like his. */
  const FIRS = ['fir0', 'fir1', 'fir2'], ROCKS = ['rock0', 'rock1'], fir = (i = 0) => art(FIRS[i % 3]), rock = (i = 0) => art(ROCKS[i % 2]), peak = (i = 0) => art(`peak${i % 2}`), top = () => art('top'), base = () => `${art('base')}<text x="-93.5" y="124" text-anchor="middle" font-family="${LOUD}" font-size="25" fill="${SNOW}">Tal</text>`;
  const flag = `<path d="M0 0V-46" stroke="${ROPE}" stroke-width="3.4"/><path d="M1.500 -46H31V-24H1.500Z" fill="#fff"/><path d="M1.500 -46H31V-38.700H1.500ZM1.500 -31.300H31V-24H1.500Z" fill="#cf3a22"/>`, TIP = { peak0: [1.2, 253.6], peak1: [-7.2, 253.6] };

  /* Level 0 is a missed question: the bar goes up without anybody. What the riders say about it is in riders.js. on: does it touch the snow (no swinging)? span: how far it reaches to the left and right */
  const RIDES = [
    { name: 'Zeit ist um', gain: 0, sky: 'fog', draw: empty, span: [-24, 16] },
    { name: 'Zu Fuß', gain: 100, sky: 'sun', draw: walk, shade: 'man', on: 'snow', span: [-68, 62] },
    { name: 'Schlepplift', gain: 250, sky: 'pale', draw: by('tbar'), shade: 'tbar', on: 'snow', span: [-150, 44] },
    { name: 'Sessellift', gain: 450, sky: 'rose', draw: by('chair'), shade: 'chair', span: [-66, 124] },
    { name: 'Gondel', gain: 650, sky: 'blue', draw: by('gondola'), shade: 'gondola', span: [-96, 96] },
    { name: 'Materialseilbahn', gain: 900, sky: 'coral', draw: by('goods'), shade: 'goods', span: [-158, 158] },
  ];
  const SKY = { red: '#bf3521', ice: '#bbcdcf', sun: '#e2b04f', pale: '#a4c5cc', rose: '#dea9a8', blue: '#213b80', coral: '#e06d47', fog: '#c8c8c4' };
  /* One finished ride for still pictures. grip false leaves the clamp away. */
  const ride = (level, on = true, who = 'f') => (level && RIDES[level].shade && on ? shade(RIDES[level].shade) : '') + RIDES[level].draw(on, who) + (level === 1 ? '' : grip);
  /* Seven rides side by side on one rope: their size and places, for a width in px. They never touch, whatever the mix. */
  const line = (levels, width, most, edge = .02) => { const sum = levels.reduce((n, l) => n + RIDES[l].span[1] - RIDES[l].span[0], 0), size = Math.min(most, width * (1 - 2 * edge) * .97 / sum), air = (width * (1 - 2 * edge) - sum * size) / levels.length; let x = width * edge; return { size, spots: levels.map(l => { const [a, b] = RIDES[l].span, at = x + air / 2 - a * size; x += air + (b - a) * size; return at; }) }; };

  /* n: the altitude there in metres, or 0 for the end of the rope, on the peak of the Großglockner, which flies the flag */
  const sign = n => { if (!n) return `${art('sign3')}<path d="M-24 59H24V67.500H-24ZM-24 80.500H24V89H-24Z" fill="#cf3a22"/>`; const t = metres(n).slice(0, -2); return `${art(t.length > 3 ? 'sign5' : 'sign3')}<text x="0" y="85.500" text-anchor="middle" font-family="${LOUD}" font-size="27" letter-spacing="-.2" fill="${INK}">${t}</text>`; };
  const pylon = n => `${art(n ? 'post' : 'mast')}<g data-sign="">${sign(n)}</g>`;
  /* A piece of the hill for still pictures: x0 to x1 in units, the same slope as the rope */
  const hill = (x0, x1) => { let s = ''; for (let i = Math.floor(x0 / HILL); i * HILL < x1; i++) s += `<g transform="translate(${i * HILL} ${-i * HILL * SLOPE}) skewY(-18.435)">${art('snow')}</g>`; return s; };
  /* A still picture of a ride: hill, rope and ride, from x0 to x1 */
  const scene = (level, x0, x1, more = '', on = true, who = 'f') => `${hill(x0, x1)}<path d="M${x0} ${HEIGHT + 16 - x0 * SLOPE}L${x1} ${HEIGHT + 16 - x1 * SLOPE}V${HEIGHT + 900}H${x0}Z" fill="${SNOW}"/>${more}<path d="M${x0} ${-x0 * SLOPE}L${x1} ${-x1 * SLOPE}" stroke="${ROPE}" stroke-width="5.6"/>${ride(level, on, who)}`;
  /* The same figure on a canvas, for the picture to share */
  const stamp = (c, name, x, y, k) => { const [a, b, w, h] = BOX[name], i = picture(name), one = i.naturalWidth / STEPS; name.endsWith('walk') ? c.drawImage(i, one, 0, one, i.naturalHeight, x + a * k, y + b * k, w * k, h * k) : c.drawImage(i, x + a * k, y + b * k, w * k, h * k); };
  const names = (level, who = 'f') => [...(level === 1 ? ['man-shade', of('walk', who)] : level ? [`${RIDES[level].shade}-shade`, of(RIDES[level].shade, who)] : ['tbar-empty']), ...(level === 1 ? [] : ['grip'])];
  return { TOP, SUMMITS, RIDES, SKY, HEIGHT, SLOPE, HILL, INK, ROPE, RED, LOUD, TYPE, BOX, TIP, metres, ride, line, grip, clip, letter, pylon, person, facing, legs, shade, fir, rock, peak, top, base, flag, hill, scene, stamp, names, art, file, picture, load, ready };
})();
