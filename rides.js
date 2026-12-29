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
