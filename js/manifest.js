// The one place every icon, sound and font is named. Replace entries to re-skin.
// Icons are original drawings on a 100x100 canvas. "url(#gloss)" is the shared
// pale fill defined in index.html.
//
// at(box, cx, cy, shapes) lets a drawing use the pixel sizes measured on a
// 1280x720 capture: `box` is how many of those pixels fill the icon, (cx, cy)
// is the point that sits in the middle. Capture names are noted per group.
(function () {
  const G = 'url(#gloss)';
  const RIM = '#f3f9fc';

  // ---------- shape helpers ----------
  const n = (v) => Math.round(v * 100) / 100;
  const P = (d, extra = '') => `<path fill="${G}" fill-rule="evenodd" d="${d}" ${extra}/>`;
  const S = (d, w, extra = '') => `<path fill="none" stroke="${G}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}" ${extra}/>`;
  const C = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0z`;
  const R = (x, y, w, h, r = 0) => r
    ? `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(2 * r - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(2 * r - h)}a${r} ${r} 0 0 1 ${r} ${-r}z`
    : `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
  // A smile: one curve (left end, control point, right end) of even width w with
  // round ends, turned into an outline so it can be cut out of a face. It is
  // traced point by point, a half width to each side of the curve. flatLeft cuts
  // the left end off square, where another face covers it.
  const smile = (x1, y1, cx, cy, x2, y2, w, flatLeft = false) => {
    const h = w / 2, upper = [], lower = [];
    // the control point is split in two, set apart, for a rounder, flatter bottom
    const ax = x1 + (cx - x1) / 2, ay = y1 + (cy - y1) * 2 / 3, bx = x2 + (cx - x2) / 2, by = y2 + (cy - y2) * 2 / 3;
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, u = 1 - t;
      const x = u * u * u * x1 + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * x2;
      const y = u * u * u * y1 + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * y2;
      const dx = u * u * (ax - x1) + 2 * u * t * (bx - ax) + t * t * (x2 - bx);
      const dy = u * u * (ay - y1) + 2 * u * t * (by - ay) + t * t * (y2 - by), len = Math.hypot(dx, dy);
      upper.push(`${n(x + dy / len * h)} ${n(y - dx / len * h)}`);
      lower.unshift(`${n(x - dy / len * h)} ${n(y + dx / len * h)}`);
    }
    const end = (to) => `A${h} ${h} 0 0 1 ${to}`;
    return `M${upper.join('L')}${end(lower[0])}L${lower.join('L')}${flatLeft ? '' : end(upper[0])}z`;
  };
  // path commands written as arrays, so one drawing can be reused at other sizes
  const map = (cmds, fx, fy) => cmds.map(([c, ...v]) => c + v.map((x, i) => n(i % 2 ? fy(x) : fx(x))).join(' ')).join('');
  const fit = (from, to) => {
    const sx = (to[2] - to[0]) / (from[2] - from[0]), sy = (to[3] - to[1]) / (from[3] - from[1]);
    return [(x) => to[0] + (x - from[0]) * sx, (y) => to[1] + (y - from[1]) * sy, sx, sy];
  };

  // Wrap shapes drawn in capture pixels, with a thin light edge along the bottom.
  const plain = (box, cx, cy, shapes) =>
    `<g transform="translate(50 50) scale(${n(100 / box)}) translate(${-cx} ${-cy})">${shapes}</g>`;
  const at = (box, cx, cy, shapes) => {
    const rim = shapes.split(G).join(RIM);
    // half the lift is added back so the drawing stays centred
    return `<g filter="url(#${box >= 80 ? 'soft' : 'softsmall'})">` +
      plain(box, cx, n(cy - 0.55 * box / 100), `${rim}<g transform="translate(0 ${n(-1.15 * box / 100)})">${shapes}</g>`) + '</g>';
  };
  const cat = (shapes) => at(80, 40.67, 40, shapes);      // cat-*.png, window at 336,147
  const big = (shapes) => at(86, 40.67, 40, shapes);      // selected item, window at 336,297
  const list = (cy, shapes) => at(36, 29.7, cy, shapes);  // unselected item
  const setg = (shapes) => at(36, 33.7, 27.5, shapes);    // unselected settings item

  // ---------- drawings used at more than one size ----------
  const PAD = [['M', 33.5, 24.3], ['L', 51, 24.3], ['C', 55, 21, 57, 18.4, 62, 18.4], ['C', 70, 18.4, 74, 23, 75.6, 31],
    ['L', 80, 57], ['C', 81, 63, 78.5, 66.6, 74, 66.6], ['C', 70, 66.6, 68, 65, 65, 61], ['L', 56, 49.8], ['L', 28.7, 49.8],
    ['L', 19.7, 61], ['C', 16.7, 65, 14.7, 66.6, 10.7, 66.6], ['C', 6.2, 66.6, 3.7, 63, 4.7, 57], ['L', 9.1, 31],
    ['C', 10.7, 23, 14.7, 18.4, 22.7, 18.4], ['C', 27.7, 18.4, 29.7, 21, 33.5, 24.3], ['Z']];
  const gamepad = (to) => { const [fx, fy] = fit([4.3, 18.4, 80.4, 66.6], to); return map(PAD, fx, fy); };

  const notes = (to) => {
    const [fx, fy, sx, sy] = fit([9.4, 8, 67.5, 72], to);
    const beam = map([['M', 24.7, 9.6], ['Q', 24.9, 7.2, 27.6, 8.2], ['Q', 46, 16.4, 64.6, 8.2], ['Q', 67.3, 7.2, 67.5, 9.6],
      ['L', 67.5, 63], ['L', 61.3, 63], ['L', 61.3, 18.4], ['Q', 46, 24.8, 30.9, 18.4], ['L', 30.9, 63], ['L', 24.7, 63], ['Z']], fx, fy);
    const head = (x, fill) => `<ellipse fill="${fill}" cx="${n(fx(x))}" cy="${n(fy(63.6))}" rx="${n(11 * sx)}" ry="${n(8.4 * sy)}" transform="rotate(-24 ${n(fx(x))} ${n(fy(63.6))})"/>`;
    const shine = 'url(#shine)';
    return P(beam) + head(20.3, G) + head(56.9, G) + head(20.3, shine) + head(56.9, shine);
  };

  const film = (to) => {
    const [fx, fy] = fit([1.1, 14.5, 80, 67], to);
    const box = (x0, y0, x1, y1) => map([['M', x0, y0], ['L', x1, y0], ['L', x1, y1], ['L', x0, y1], ['Z']], fx, fy);
    let d = map([['M', 1.1, 14.5], ['L', 6.6, 14.5], ['L', 6.6, 18.6], ['L', 16.8, 18.6], ['L', 16.8, 14.5], ['L', 21.8, 14.5],
      ['L', 21.8, 22], ['L', 59.9, 22], ['L', 59.9, 14.5], ['L', 64.9, 14.5], ['L', 64.9, 18.6], ['L', 75.1, 18.6], ['L', 75.1, 14.5],
      ['L', 80, 14.5], ['L', 80, 67], ['L', 75.1, 67], ['L', 75.1, 63], ['L', 64.9, 63], ['L', 64.9, 67], ['L', 59.9, 67],
      ['L', 59.9, 60], ['L', 21.8, 60], ['L', 21.8, 67], ['L', 16.8, 67], ['L', 16.8, 63], ['L', 6.6, 63], ['L', 6.6, 67], ['L', 1.1, 67], ['Z']], fx, fy);
    for (const y of [23.6, 36.9, 50.2]) d += box(6.6, y, 16.8, y + 8) + box(64.9, y, 75.1, y + 8);
    return P(d + box(21.8, 27, 59.9, 55.2));
  };

  const globe = (cx, cy, r) => {
    const ring = n(r * 0.17), w = n(r * 0.135), e = r - 1.5;
    const lat = (dy, mid) => S(`M${n(cx - e * 0.82)} ${n(cy + dy)}Q${cx} ${n(cy + 2 * mid - dy)} ${n(cx + e * 0.82)} ${n(cy + dy)}`, w);
    return P(C(cx, cy, r) + C(cx, cy, n(r - ring))) +
      `<ellipse fill="none" stroke="${G}" stroke-width="${w}" cx="${cx}" cy="${cy}" rx="${n(r * 0.33)}" ry="${n(r - 2.5)}"/>` +
      S(`M${n(cx - e)} ${cy}L${n(cx + e)} ${cy}`, w) + lat(-r * 0.55, -r * 0.43) + lat(r * 0.55, r * 0.43);
  };

  const handheld = (to) => {
    const [fx, fy] = fit([10, 14, 49.5, 35], to);
    return P(map([['M', 17, 14], ['L', 42.5, 14], ['Q', 49.5, 15.5, 49.5, 24.5], ['Q', 49.5, 33.5, 42.5, 35], ['L', 17, 35],
      ['Q', 10, 33.5, 10, 24.5], ['Q', 10, 15.5, 17, 14], ['Z'],
      ['M', 18.2, 17.4], ['L', 41.2, 17.4], ['L', 41.2, 31.6], ['L', 18.2, 31.6], ['Z']], fx, fy));
  };

  const themeFrame = P(R(10.75, 20, 78.75, 40.5) +
    'M16.8 26.4H83.5V37.8C76 35.8 70 36 63 39.6C54 44.2 49 48.6 36 48.6C28 48.6 21 47.4 16.8 45z');

  // round badge with a wrench cut out of it (head upper right, jaw open)
  const wrench = P(C(50, 50, 50) +
    'M79 26.2A20 20 0 0 1 53.8 53.6L30.7 76.7A8 8 0 0 1 19.3 65.3L42.4 42.2A20 20 0 0 1 69.8 17L56.4 30.4A6.5 6.5 0 0 0 65.6 39.6z');

  const star = (cx, cy, r) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r;
      d += (i ? 'L' : 'M') + n(cx + Math.cos(a) * q) + ' ' + n(cy + Math.sin(a) * q);
    }
    return d + 'z';
  };

  // blue paper bag with thin red handles and neutral shapes (not any button symbols)
  const bag = plain(86, 40.67, 40,
    '<g fill="none" stroke="#cf6b45" stroke-width="2" stroke-linecap="round">' +
      '<path d="M27.4 13C28 -2 33 -10 37.6 -10S46.6 -2 47.6 13M34 13C35 -2 39.6 -10 44.2 -10S53.6 -2 54.6 13"/></g>' +
    '<path fill="#4a7fc2" d="M65.8 12L74 13.2L77 77L62 87.4z"/>' +
    '<path fill="url(#bag)" d="M7.7 11.5L66 12L62 87.4L3.2 79z"/>' +
    '<path fill="#9cc4e8" opacity="0.55" d="M62 87.4L64.2 68L77 77z"/>' +
    '<g fill="#ffffff">' +
      `<path d="${star(23.5, 36, 10.5)}"/>` +
      '<path d="M46.5 46C35 38 36.5 27 42.5 27C45 27 46.5 29 46.8 30.5C47.3 29 49 27 51.5 27C57.5 27 58 38 46.5 46z"/>' +
      '<path d="M22 49.5L31.5 60.5L22 71.5L12.5 60.5z"/>' +
      '<path d="M47 50.5a11 11 0 1 0 8.5 18a9 9 0 0 1-8.5-18z"/></g>');

  // stand-in pictures for the photo stack (drawn, not copied)
  const photo = (cx, cy, w, h, turn, inner) =>
    `<g transform="translate(${cx} ${cy}) rotate(${turn})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#eef1f4"/>` +
    `<svg x="${-w / 2 + 1.6}" y="${-h / 2 + 1.6}" width="${w - 3.2}" height="${h - 3.2}" viewBox="0 0 20 16" preserveAspectRatio="none">${inner}</svg></g>`;
  const stack = plain(36, 29.7, 25,
    photo(18, 18, 25, 21, -14, '<path fill="#8fc0e6" d="M0 0h20v16H0z"/><path fill="#5f8f4a" d="M0 11l6-5 5 5 3-2 6 5v2H0z"/><circle cx="14" cy="4" r="2" fill="#fff3b0"/>') +
    photo(24, 33.5, 25, 19, 13, '<path fill="#7a4a6e" d="M0 0h20v16H0z"/><circle cx="10" cy="8" r="6" fill="#b5473f"/><circle cx="10" cy="8" r="2.6" fill="#f0c27a"/>') +
    photo(38.5, 23, 24, 21, 12, '<path fill="#f0a860" d="M0 0h20v16H0z"/><circle cx="10" cy="9" r="3.6" fill="#fdf0c0"/><path fill="#6d4c64" d="M0 11h20v5H0z"/>'));

  const folderShape = 'M11 34.6V19.4Q11 17.8 12.4 16.8L14.2 14Q14.8 13 16.2 13H24Q25.4 13 26.2 14.2L27.8 17.3H45Q47.5 17.3 47.5 19.8V34.6Q47.5 37.2 45 37.2H13.5Q11 37.2 11 34.6z';

  const icons = {
    // ---------- categories (cat-*.png) ----------
    'cat-users': cat(P('M38.3 8.2Q40.67 6.2 43 8.2L75.7 35.3Q77.6 37 76.7 38.8Q76 40 74 40H63.4L63.2 62.6Q63 71.6 53.6 71.6H27.4Q18 71.6 17.8 62.6L17.5 40H7Q4.1 40 4.1 37.8Q4.1 36.2 5.7 34.9z' +
      C(30, 42.2, 4.1) + C(51.6, 42.2, 4.1) + smile(32, 57.4, 40.5, 63.4, 49, 57.4, 6))),
    'cat-settings': cat(P('M26.4 25.4V21Q26.4 12.2 35.4 12.2H49.4Q58.2 12.2 58.2 21V25.4H52.4V20.4Q52.4 17.8 49.6 17.8H35.2Q32.2 17.8 32.2 20.4V25.4z') +
      P('M5 36.6V33.4Q5 25 13.4 25H71.4Q79.8 25 79.8 33.4V36.6H64.8V35Q64.8 33 62.8 33H53.8Q51.8 33 51.8 35V36.6H32.6V35Q32.6 33 30.6 33H21.8Q19.8 33 19.8 35V36.6z') +
      P('M5 42.8H19.8V46Q19.8 48.2 22 48.2H30.4Q32.6 48.2 32.6 46V42.8H51.8V46Q51.8 48.2 54 48.2H62.6Q64.8 48.2 64.8 46V42.8H79.8V57.6Q79.8 65.8 71.6 65.8H13.2Q5 65.8 5 57.6z')),
    'cat-photo': cat(P('M9.8 30Q9.8 24.7 15 24.7H28.9L30.4 16.4Q31 12.2 35.4 12.2H48.4Q52.8 12.2 53.4 16.4L54.6 24.7H68Q73.2 24.7 73.2 30V60.4Q73.2 65.5 68 65.5H15Q9.8 65.5 9.8 60.4z' +
      C(41.4, 45.4, 14.6) + C(41.4, 45.4, 6.8)) + '<circle cx="41.4" cy="45.4" r="6.8" fill="url(#shine)"/><circle cx="41.4" cy="49.6" r="1.4" fill="#ffffff"/>'),
    'cat-music': cat(notes([9.4, 8, 67.5, 72])),
    'cat-video': cat(film([1.1, 14.5, 80, 67])),
    'cat-game': cat(P(gamepad([4.3, 18.4, 80.4, 66.6]))),
    'cat-network': cat(globe(40.8, 40.3, 30)),
    'cat-online': plain(80, 40.67, 40,
      '<circle cx="40.3" cy="40.6" r="35.3" fill="url(#ball)"/>' +
      '<path d="M14 58Q40 76 67 57" fill="none" stroke="#7fe0ff" stroke-opacity="0.35" stroke-width="1.6"/>' +
      '<path d="M52 9.5Q68 16 73.5 31" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1.8"/>' +
      // neutral emblem: a ring and a dot
      '<circle cx="40.5" cy="41" r="14.5" fill="none" stroke="#ffffff" stroke-width="5.4"/><circle cx="40.5" cy="41" r="4.8" fill="#ffffff"/>'),
    'cat-friends': cat(P('M41 5.5H65.4Q75.6 5.5 75.6 15.7V40Q75.6 50 65.4 50H53.3V63.4Q53.3 73.6 43 73.6H18.2Q8 73.6 8 63.4V38.8Q8 28.6 18.2 28.6H30.7V15.7Q30.7 5.5 41 5.5z' +
      C(43.3, 23, 3.9) + C(63.4, 23, 3.9) + C(20.5, 45.6, 3.9) + C(40.5, 45.6, 3.9) +
      smile(22.9, 58.6, 30.9, 64.7, 38.9, 58.6, 5.8) + smile(53.3, 38.9, 58.6, 39.4, 61.7, 36.4, 6, true))),

    // ---------- users ----------
    power: list(24.7, S('M23.3 14.8A14.2 14.2 0 1 0 36.3 14.8M29.8 8.6V24.8', 3.2)),
    // paler than the other list icons, with no shading inside the edges
    userplus: plain(36, 29.7, 25, `<path fill="url(#pale)" fill-rule="evenodd" d="${
      R(10.4, 19.6, 22.8, 22.4, 5.8) + C(16.9, 28.25, 1.75) + C(26.6, 28.25, 1.75) + smile(18.4, 34.4, 22.05, 38.6, 25.7, 34.4, 3) +
      'M39.9 10h3v4h4v3h-4v4h-3v-4h-4v-3h4z'}"/>`),
    // a neutral grey face with a soft light edge and a faint fill left in the mouth
    avatar: (() => {
      const mouth = smile(27.6, 52.6, 41.1, 62.6, 54.6, 52.6, 8.8);
      return plain(86, 40.67, 40,
        `<path fill="url(#slate)" fill-rule="evenodd" d="${R(3.1, 1.6, 75.5, 75.8, 16.5) + C(24, 31.4, 6) + C(57.8, 31.4, 6) + mouth}"/>` +
        `<path fill="url(#ink)" fill-opacity="0.5" d="${mouth}"/>` +
        `<path fill="none" stroke="url(#edge)" stroke-width="1.5" d="${R(3.85, 2.35, 74, 74.3, 15.8)}"/>`);
    })(),

    // ---------- settings ----------
    update: big((() => {
      const half = 'M4.7 22L32 7.4L34.8 38.2L25.2 33.4C23.6 35 22.6 36.4 22.6 37.4C22.6 48 31 56.6 41.6 56.8L41.8 67C25.4 66.8 12.4 53.6 12.4 37.4C12.4 33 13.4 29 15 25.8z';
      return P(half) + P(half, 'transform="rotate(180 42.2 37.3)"');
    })()),
    wrench: at(100, 50, 50, wrench) + wrench.split(G).join('url(#shine)'),
    'sm-game': setg(P(gamepad([20, 19, 47, 36.2]))),
    'sm-video': setg(film([16.9, 17, 52.7, 41])),
    'sm-music': setg(notes([22.3, 13, 45, 39])),
    'sm-chat': setg(P('M27 19H39Q45.4 19 45.4 25.4V30.6Q45.4 37 39 37H36L28.4 45.2L29 37H27Q20.6 37 20.6 30.6V25.4Q20.6 19 27 19z')),
    'sm-system': setg(P('M34.3 14.8L44.2 20.5L34.3 26.2L24.5 20.5z') + P('M23 23L32.9 28.6V39.2L23 33.6z') + P('M45.7 23L35.8 28.6V39.2L45.7 33.6z')),
    'sm-theme': at(86, 49.67, 42, themeFrame),
    'sm-date': setg(P(C(33.5, 27, 13) + 'M32.4 16.6H35V30H32.4L25.8 26L27.3 23.6L32.4 26.8z')),
    'sm-power': setg(P(R(26.5, 15.3, 16.5, 10.6, 0.8)) + P(R(24, 18, 3, 5)) +
      P('M18.2 21Q19.6 19 21.8 20.4L23 30Q24 33.6 27.4 35.8Q32 38.4 31.8 42H26Q26 38.6 22.4 36Q18.2 33 18.2 29z') +
      P('M50.8 21Q49.4 19 47.2 20.4L46 30Q45 33.6 41.6 35.8Q37 38.4 37.2 42H43Q43 38.6 46.6 36Q50.8 33 50.8 29z')),
    'sm-acc': setg(P(R(28.4, 14.5, 8.8, 24.2, 1.6) + R(31.3, 19.3, 3, 3.2) + R(31.3, 25.2, 3, 3.2) + R(31.3, 31.1, 3, 3.2))),
    'sm-print': setg(S('M26.4 29V16.4H35L39.8 21.4V29M35 16.6V21.4H39.6', 2.3) + P(R(20.8, 28.6, 25.8, 9.2, 1.4))),
    'sm-display': setg(S('M23 23Q23.2 20 27 19.7Q34 18.8 41 19.7Q45 20 45.2 23Q46 28.3 45.2 33.8Q45 37 41 37.2Q34 38 27 37.2Q23 37 22.8 33.8Q22 28.3 23 23z', 2.4)),
    'sm-sound': setg(P('M18 22.6H23.2L30.6 16V39L23.2 32.4H18z') + S('M34.4 22.4Q37.6 27.5 34.4 32.6M38.4 18.6Q44.6 27.5 38.4 36.4', 2.3)),
    'sm-security': at(36, 33.7, 27.7, P(R(23, 17.2, 21.2, 21, 2.4) + 'M31.8 28.6A4.4 4.4 0 1 1 35.2 28.6V34.2H31.8z')),
    'sm-remote': at(36, 33.7, 28, handheld([21, 24, 46.2, 37.8])),
    'sm-network': at(86, 49.67, 42, globe(49.75, 47, 31.3)),

    // ---------- photo, music, video ----------
    playlist: big(P('M11 2.4Q11 0.6 12.8 1.2L69 18.8Q71.6 19.9 69 21L12.8 38.6Q11 39.2 11 37.4z') +
      P(C(16.6, 52.7, 5.5)) + P(C(16.6, 73, 5.5)) + P(R(33, 48.6, 35.4, 6.8, 0.8)) + P(R(33, 69.8, 35.4, 6.8, 0.8))),
    server: list(24.7, S(C(34.3, 16, 7.4), 2.3) + S('M40.4 22L47 28.4', 3) +
      P(R(12.5, 22, 23.6, 8) + R(14.6, 24.4, 17, 2.8)) + P(R(23, 30, 2.4, 6)) + P(C(24.2, 38, 3.2)) + P(R(12.5, 37, 24.4, 2))),
    gallery: stack,
    folder: list(24.7, P(folderShape)),
    editor: big(P('M40.7 2.4L61.6 38.9H19.8zM40.8 14.6L30 32.8H51.6z') + P(C(41, 52.8, 4.9)) + P(C(41, 72.6, 4.9))),

    // ---------- game ----------
    savefolder: list(24.7, P(folderShape + gamepad([18, 20.4, 39.4, 34]))),
    store: bag,

    // ---------- network ----------
    remote: list(24.7, handheld([10, 14, 49.5, 35])),
    www: list(25, [[19.4, 15.4], [25.5, 11.6], [32.6, 11.6], [38.6, 15.4], [19.4, 34.4], [25.5, 38.2], [32.6, 38.2], [38.6, 34.4]]
      .map(([x, y]) => P(R(x - 1.3, y - 1.3, 2.6, 2.6, 0.6))).join('') +
      [11.9, 23.7, 35.5].map((x) => S(`M${x} 21L${n(x + 2.7)} 28.6L${n(x + 5.4)} 22L${n(x + 8.1)} 28.6L${n(x + 10.8)} 21`, 2)).join('')),
    search: big(
      // glass first: pale disc, darker rim, one bright spot
      '<circle cx="38.6" cy="33.8" r="22" fill="#b9cfe2" fill-opacity="0.42"/><circle cx="38.6" cy="33.8" r="22" fill="url(#shine)"/>' +
      '<circle cx="46" cy="24.5" r="3.6" fill="#ffffff" fill-opacity="0.4"/>' +
      P(C(38.6, 33.8, 30.4) + C(38.6, 33.8, 21.4)) + '<circle cx="38.6" cy="33.8" r="25.6" fill="none" stroke="#6f93b4" stroke-opacity="0.45" stroke-width="1.8"/>' +
      P('M54 58.6L62.6 50L87.2 74.6Q88.6 76.2 87.2 77.8L82.4 82.6Q81 84 79.4 82.6z')),

    // ---------- online ----------
    trophy: list(24.7, P('M18 9.4H39.2V16.4Q39.2 26 32.8 29.6L33.4 33H36.8L37.8 40.2H19.4L20.4 33H23.8L24.4 29.6Q18 26 18 16.4z') +
      S('M17.6 11H13.4Q12 11.2 12.2 15Q13.4 24.4 23 28.2M39.6 11H43.8Q45.2 11.2 45 15Q43.8 24.4 34.2 28.2', 2.9)),
    plus: plain(36, 29.7, 25,
      '<g transform="rotate(-7 28 24)">' +
      '<path fill="#c58a00" d="M24.5 11h11v11h9.5v11h-9.5v11h-11V33H15V22h9.5z" transform="translate(-1.6 1.4)"/>' +
      '<path fill="url(#gold)" d="M24.5 9.6h11v11H45v11h-9.5v11h-11v-11H15v-11h9.5z"/></g>'),

    // ---------- start-up ----------
    // two curved arrows that turn while an item loads; frames/boot-menu 210
    spinner: ['', ' transform="rotate(180 50 50)"'].map((turn) =>
      `<path fill="#e3eef6" d="M50 27.9A22.1 22.1 0 0 1 69.9 59.7L75.5 63L58.4 65.8L62.5 56.1A13.9 13.9 0 0 0 50 36.1Z"${turn}/>`).join(''),

    // ---------- wide game pictures (213 x 117, the box in stills/cat-game.png) ----------
    // our own made-up picture: a small rocket among stars on a faint pane
    'thumb-sample': '<rect width="213" height="117" fill="#dfeaf2" fill-opacity="0.16"/>' +
      '<path fill="url(#gloss)" d="M106.5 34Q118 45 117 62L124 74V80L113 76H100L89 80V74L96 62Q95 45 106.5 34zM106.5 49a5 5 0 1 0 0.1 0z" fill-rule="evenodd"/>' +
      '<path fill="url(#gloss)" d="M101 79h11l-5.500 11z" fill-opacity="0.7"/>' +
      '<path fill="#ffffff" fill-opacity="0.6" d="M62 36l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM150 62l1.6 4 4 1.600-4 1.600-1.600 4-1.600-4-4-1.600 4-1.600zM140 30l1.2 3 3 1.200-3 1.200-1.200 3-1.200-3-3-1.200 3-1.200z"/>'
  };

  // ---------- themes ----------
  // the small picture beside the third theme: a few glowing strokes of our own
  icons['theme-glow'] = '<rect width="100" height="100" fill="#14100c"/>' +
    '<g fill="none" stroke="#ffe3a8" stroke-width="7" stroke-linecap="round"><path d="M12 70Q34 14 60 40T90 24"/>' +
    '<path d="M16 86Q46 52 88 62" stroke-opacity="0.6"/></g><circle cx="62" cy="40" r="9" fill="#fff6df"/>';

  // ---------- the third theme, "Glow Lines" ----------
  // Its own icons: loose line drawings that look painted with a light, and its
  // own wallpaper on black. Drawn by us; nothing is traced from any capture.
  const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
  const LINES = {
    'cat-users': ['M13 52C27 39 40 27 50 17C61 27 74 39 88 53', 'M24 45C23 60 21 74 26 82C42 85 62 84 76 81C79 70 77 56 77 45', 'M40 52v6 M60 52v6', 'M37 66Q50 77 64 65'],
    'cat-settings': ['M14 40C38 36 66 37 87 40C89 55 89 68 85 79C62 83 36 82 15 79C11 66 11 52 14 40Z', 'M35 39C34 23 40 18 50 18C61 18 66 25 65 39', 'M11 56C38 60 66 52 90 56', 'M32 49v14 M68 49v14'],
    'cat-photo': ['M13 34C20 31 28 33 33 31C37 22 40 21 50 21C61 21 63 23 66 31C74 33 82 30 87 35C90 48 89 66 86 76C62 81 36 80 15 77C10 64 11 48 13 34Z', 'M50 39C64 39 69 50 66 59C62 69 49 72 41 65C33 58 35 43 45 40C50 38 55 40 58 43', 'M74 42h8'],
    'cat-music': ['M36 72C35 65 21 65 18 74C15 83 31 86 35 78C38 73 36 69 34 68', 'M36 74C38 54 36 36 37 22C52 18 68 16 81 13C79 32 82 50 80 67', 'M80 67C77 59 63 60 61 70C60 80 77 80 80 70', 'M37 34C52 30 66 28 81 25'],
    'cat-video': ['M20 12C23 38 18 62 22 89', 'M80 11C77 36 82 64 78 87', 'M9 31C36 28 66 34 92 29', 'M8 68C34 73 64 66 91 71', 'M20 21h-9 M80 21h10 M21 50h-10 M79 50h11 M21 80h-9 M79 80h10'],
    'cat-game': ['M30 32C42 27 58 30 70 32C83 33 91 52 90 67C89 79 80 81 74 72C69 65 66 61 60 61C52 63 46 61 39 61C33 62 30 69 24 75C17 82 9 76 10 64C11 50 18 31 33 31', 'M24 46h15 M31 39v15', circle(66, 43, 3.5), circle(75, 51, 3.5)],
    'cat-network': ['M52 14C76 14 89 33 86 53C83 74 68 87 49 86C28 85 13 69 14 49C15 29 31 14 56 15', 'M50 14C33 28 32 70 50 86', 'M50 14C68 30 69 70 50 86', 'M16 38C38 45 64 41 84 37', 'M16 65C36 58 66 58 84 65'],
    'cat-online': ['M50 14C73 14 87 30 86 51C85 72 70 87 49 86C28 85 14 70 14 50C14 30 28 15 54 15', 'M50 27L56 42L73 44L60 55L64 72L50 62L35 72L40 55L27 44L44 42L50 27'],
    'cat-friends': ['M12 44C24 40 40 41 51 43C54 56 54 70 51 82C39 85 24 85 13 82C10 70 10 56 12 44Z', 'M24 55v5 M39 55v5', 'M20 68Q31 80 43 67', 'M45 34C45 26 46 20 49 16C61 13 76 14 87 17C90 30 90 44 87 55C79 57 69 58 58 55', 'M60 29v5 M76 29v5', 'M63 42Q71 47 79 38'],
    power: ['M34 25C20 33 14 46 17 60C21 76 34 87 50 86C68 86 84 73 83 54C83 41 76 31 64 25', 'M50 11C48 24 52 37 50 50'],
    userplus: ['M16 29C34 24 56 26 70 29C74 44 73 62 70 78C52 82 33 82 18 78C14 62 13 45 16 29Z', 'M32 46v6 M55 46v6', 'M29 61Q43 75 58 60', 'M80 8v23 M69 20h23'],
    avatar: ['M19 17C38 12 62 13 81 17C86 37 86 62 81 82C62 87 38 87 19 82C14 62 14 38 19 17Z', 'M35 37v9 M65 37v9', 'M31 62Q50 81 69 61'],
    update: ['M23 41C29 22 50 13 66 22C73 25 78 31 80 37', 'M83 21L81 39L65 36', 'M77 59C71 78 51 87 34 78C28 74 23 69 20 63', 'M17 79L20 62L37 65'],
    server: ['M18 22C38 18 62 19 82 22V40C62 43 38 43 18 40Z', 'M18 50C38 47 62 47 82 50V68C62 72 38 71 18 68Z', 'M28 31h6 M28 59h6', 'M50 70v15 M28 85h44'],
    gallery: ['M14 24C38 20 64 22 86 24C89 42 89 60 86 76C62 80 36 79 14 76C11 58 11 40 14 24Z', 'M14 72L38 46L53 61L64 50L87 71', circle(68, 37, 6)],
    playlist: ['M17 26h44 M17 44h44 M17 62h28', 'M76 29V76', 'M76 76C74 66 60 68 60 76C60 85 77 85 76 76', 'M76 29C80 36 90 36 89 47'],
    folder: ['M13 26C20 22 30 23 39 24L47 33C60 35 74 30 86 34C88 48 88 64 85 77C62 81 36 80 15 77C11 62 11 42 13 26Z', 'M12 43C38 39 62 40 88 42'],
    editor: ['M14 27C38 24 62 25 86 27C88 43 88 58 86 72C62 76 38 75 14 72C12 58 11 42 14 27Z', 'M41 36L67 50L41 63Z', 'M23 85h54'],
    savefolder: ['M13 26C20 22 30 23 39 24L47 33C60 35 74 30 86 34C88 48 88 64 85 77C62 81 36 80 15 77C11 62 11 42 13 26Z', 'M50 41v26 M39 56L50 68L61 55'],
    store: ['M24 34C40 30 62 31 77 34C80 50 82 68 81 84C60 88 40 87 20 84C20 66 22 50 24 34Z', 'M37 40C35 19 42 11 51 11C60 11 66 21 64 40', 'M37 58h11 M57 54l9 9 M66 54l-9 9', circle(42, 72, 4), 'M55 76l7-8 6 8z'],
    remote: ['M14 32C38 27 62 28 86 32C92 44 92 58 86 68C62 73 38 72 14 68C8 58 8 44 14 32Z', 'M33 39h34v22H33Z', 'M20 45v11 M15 51h11', circle(79, 50, 3.5)],
    www: ['M46 12C66 12 80 30 78 46 M46 78C27 78 13 63 13 45C13 26 28 12 49 12', 'M46 12C32 28 31 62 46 78 M46 12C58 24 62 40 60 52', 'M16 33C34 38 56 37 76 32 M15 59C27 54 40 54 50 56', 'M60 58L90 71L77 75L71 88Z'],
    search: ['M42 16C58 15 69 27 68 43C67 58 56 69 41 68C26 67 15 56 16 41C17 27 28 16 47 17', 'M60 61L86 87'],
    trophy: ['M28 18C42 15 60 15 73 18C72 40 66 56 50 58C35 56 29 40 28 18Z', 'M28 24C13 21 13 45 35 44', 'M73 24C88 21 88 45 66 44', 'M50 58v20 M30 84C44 80 58 80 72 84'],
    plus: ['M50 14C73 14 87 30 86 51C85 72 70 87 49 86C28 85 14 70 14 50C14 30 28 15 54 15', 'M50 29v42 M29 50h42'],
    wrench: ['M62 16C50 14 39 25 42 39C42 41 43 43 44 45L18 71C13 77 17 85 25 83C28 82 30 80 32 78L56 55C69 60 84 51 84 39C85 35 84 31 83 28L70 41L59 39L57 28L70 16C66 15 63 15 59 17'],
    'sm-chat': ['M18 22C38 16 66 18 82 24C91 35 89 52 80 60C68 66 54 67 45 65L25 83C28 74 30 68 28 63C13 58 10 44 12 34C14 27 16 24 22 21'],
    'sm-system': ['M50 11L85 30V69L50 89L15 69V30L50 11', 'M15 30L50 49L85 30', 'M50 49V89'],
    'sm-theme': ['M11 27C38 25 64 25 89 27C90 43 90 60 89 75C62 77 38 77 11 75C10 59 10 43 11 27Z', 'M11 62C28 43 44 45 55 57S76 66 89 46'],
    'sm-date': [circle(50, 50, 36), 'M50 26v25L69 57'],
    'sm-power': ['M36 12v21 M63 12v21', 'M25 34C42 30 58 30 75 34C75 52 66 63 50 63C34 63 25 52 25 34Z', 'M50 63C51 76 40 72 37 88'],
    'sm-acc': ['M50 11C62 11 65 30 65 50C65 70 61 89 50 89C39 89 35 70 35 50C35 30 39 11 53 11', circle(50, 26, 4), circle(50, 46, 4), circle(50, 66, 4)],
    'sm-print': ['M30 39V13h40v26', 'M28 69H14V39C36 36 66 36 86 39V69H72', 'M28 57h44v30H28Z'],
    'sm-display': ['M13 19C38 17 64 17 87 19C89 35 89 51 87 66C62 69 38 69 13 66C11 50 11 35 13 19Z', 'M50 68v15 M29 84h43'],
    'sm-sound': ['M13 39h17L53 18V82L30 61H13Z', 'M62 36C71 44 71 57 62 65', 'M72 24C88 39 88 61 72 76'],
    'sm-security': ['M23 46C40 42 60 42 77 46C79 60 79 72 77 85C58 88 42 88 23 85C21 72 21 60 23 46Z', 'M34 45C32 23 40 13 50 13C61 13 69 23 66 45', 'M50 59v14']
  };
  // [glow colour, bright core]
  const WARM = ['#ff9b2e', '#fff1cc'], COOL = ['#19c9b4', '#d6fff6'], BLUE = ['#2f8fff', '#e2f1ff'];
  const neon = (lines, [glow, core]) => {
    const p = lines.map((d) => `<path d="${d}"/>`).join('');
    return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      `<g stroke="${glow}" stroke-width="10" opacity="0.85" filter="url(#neon)">${p}</g>` +
      `<g stroke="${glow}" stroke-width="4.8">${p}</g>` +
      // a second, slightly different pass of the light
      `<g stroke="${glow}" stroke-width="1.8" opacity="0.8" transform="translate(2 -1.5) rotate(3.5 50 50)">${p}</g>` +
      `<g stroke="${core}" stroke-width="2">${p}</g></g>`;
  };
  const glowSet = {};
  for (const [name, lines] of Object.entries(LINES)) {
    glowSet[name] = neon(lines, name.startsWith('cat-') || name === 'userplus' || name === 'avatar' ? WARM
      : name === 'wrench' || name.startsWith('sm-') ? BLUE : COOL);
  }
  // the groups under Settings reuse the category drawings, in blue
  for (const [name, like] of Object.entries({ 'sm-game': 'cat-game', 'sm-video': 'cat-video', 'sm-music': 'cat-music',
    'sm-remote': 'remote', 'sm-network': 'cat-network' })) glowSet[name] = neon(LINES[like], BLUE);

  // Our wallpaper: ribbons, a coil and a spring of light on black, kept low and
  // to the right so the menu stays readable.
  const wallpaper = (() => {
    const path = (n, at) => Array.from({ length: n + 1 }, (_, i) => {
      const [x, y] = at(i / n);
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join('');
    const stroke = (d, colour, width, opacity) =>
      `<path d="${d}" stroke="${colour}" stroke-width="${width}" stroke-opacity="${opacity}"/>`;
    const lit = (d, colour, width = 5) =>
      `<g filter="url(#w)">${stroke(d, colour, width * 3.2, 0.55)}</g>` +
      stroke(d, colour, width, 0.9) + stroke(d, '#ffffff', width * 0.3, 0.85);
    let art = '';
    // five ribbons waving together from the bottom up to the right
    ['#ff3d9a', '#ff8a2a', '#f4e23a', '#43e06b', '#2bb8ff'].forEach((colour, k) => {
      art += lit(path(90, (u) => [430 + u * 900,
        738 - u * u * 250 - 74 * Math.sin(u * 7.4 + 0.5) * (0.35 + u * 0.65) + k * (9 + 13 * Math.sin(u * 3.1))]), colour, 4.2);
    });
    // a coil of light
    for (const [turns, grow, colour, shift] of [[4.6, 150, '#38d5ff', 0], [4.1, 126, '#8c6bff', 2.2]]) {
      art += lit(path(220, (u) => {
        const a = u * turns * Math.PI * 2 + shift, r = 10 + grow * u;
        return [1074 + r * Math.cos(a) * 1.08, 494 + r * Math.sin(a) * 0.9];
      }), colour, 3.2);
    }
    // a loose spring
    art += lit(path(260, (u) => {
      const a = u * Math.PI * 2 * 6.5;
      return [470 + u * 430 + 46 * Math.cos(a), 618 - u * 80 + 40 * Math.sin(a) * (1 - u * 0.4)];
    }), '#ff5fd0', 2.4);
    // sparks
    for (const [x, y, r] of [[548, 512, 15], [806, 468, 22], [930, 660, 12], [1190, 318, 18], [1236, 640, 13], [690, 686, 9]]) {
      art += lit(`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}M${x - r * 0.5} ${y - r * 0.5}l${r} ${r}M${x + r * 0.5} ${y - r * 0.5}l${-r} ${r}`, '#ffd98a', 1.8);
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">' +
      '<defs><filter id="w" filterUnits="userSpaceOnUse" x="0" y="0" width="1400" height="800"><feGaussianBlur stdDeviation="6"/></filter></defs>' +
      `<rect width="1280" height="720" fill="#000"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${art}</g></svg>`;
  })();

  // Theme preview pictures (320 x 180), put together from our own icons; laid
  // out as in stills/theme/list-theme.png and list-theme-airpaint.png.
  const put = (name, cx, cy, size) =>
    `<svg x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" viewBox="0 0 100 100" overflow="visible">${icons[name].replace(/url\(#(gloss|slate|pale)\)/g, '#e2e2e2')}</svg>`;
  const tile = (x, y) => `<rect x="${x - 7.5}" y="${y - 7.5}" width="15" height="15" rx="2.5" fill="#ffffff" fill-opacity="0.3"/>`;
  const menuPicture = (back, dots) => `<svg viewBox="0 0 320 180" preserveAspectRatio="none">${back}` +
    [[64, [23, 90, 122]], [128, [90, 122, 155]], [192, [23, 90, 122]], [256, [23, 90]]]
      .map(([x, ys]) => ys.map((y) => tile(x, y)).join('')).join('') +
    '<g fill="none" stroke="#ffffff" stroke-linecap="round">' +
    '<path d="M0 116C60 98 120 104 180 100S270 84 320 78" stroke-opacity="0.55" stroke-width="3"/>' +
    '<path d="M0 126C70 96 140 120 200 102S280 96 320 92" stroke-opacity="0.3" stroke-width="7"/>' +
    '<path d="M0 108C50 112 110 92 170 96S260 104 320 70" stroke-opacity="0.35" stroke-width="1"/></g>' +
    dots +
    ['cat-settings', 'cat-photo', 'cat-music', 'cat-video', 'cat-game', 'cat-network']
      .map((name, i) => put(name, [6, 64, 128, 192, 256, 314][i], 58, 32)).join('') + '</svg>';
  // the sparkles of the Original background, fixed places for the picture
  const specks = (() => {
    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let dots = '';
    for (let i = 0; i < 90; i++) {
      const x = random() * 320, y = 116 - x * 0.1 + (random() + random() - 1) * 34;
      const big = i < 9;   // soft discs towards the sides
      dots += `<circle cx="${(big ? (i % 3 ? 320 - random() * 60 : random() * 46) : x).toFixed(1)}" cy="${(big ? 126 + random() * 44 : y).toFixed(1)}" ` +
        `r="${(big ? 1.6 + random() * 1.6 : 0.4 + random() * random()).toFixed(2)}" fill="#ffffff" fill-opacity="${(big ? 0.34 : 0.4 + random() * 0.55).toFixed(2)}"/>`;
    }
    return dots;
  })();
  // Original and Classic are both the grey of the Original colour; only the
  // first has sparkles
  const grey = '<defs><linearGradient id="pvgrey" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#8c8c8c"/><stop offset="1" stop-color="#6c6c6c"/></linearGradient></defs><rect width="320" height="180" fill="url(#pvgrey)"/>';
  const previews = {
    'preview-original': menuPicture(grey, specks),
    'preview-classic': menuPicture(grey, ''),
    // black, with the third theme's line icons
    'preview-glow': '<svg viewBox="0 0 320 180" preserveAspectRatio="none"><rect width="320" height="180" fill="#000000"/>' +
      ['cat-photo', 'cat-music', 'cat-video', 'cat-game', 'cat-network', 'cat-friends']
        .map((name, i) => `<svg x="${[8, 64, 127, 190, 253, 310][i] - 20}" y="68" width="40" height="40" viewBox="0 0 100 100" overflow="visible">${glowSet[name]}</svg>`).join('') + '</svg>'
  };

  window.ASSETS = {
    icons,
    glow: glowSet,
    wallpaper,
    previews,
    fonts: {
      original: { family: 'TidebarSans', src: () => window.FONT_DATA, fallback: "'Segoe UI', system-ui, sans-serif" },
      // Varela Round and Didact Gothic, both under the Open Font License
      rounded: { family: 'TidebarRounded', src: () => window.FONT_DATA_ROUNDED, fallback: "'Segoe UI', system-ui, sans-serif" },
      pop: { family: 'TidebarPop', src: () => window.FONT_DATA_POP, fallback: "'Segoe UI', system-ui, sans-serif" }
    },
    // Sounds, by name. A recording of the same name in private/sounds.js is used
    // when there is one; these recipes are the synthesised stand-ins. Each
    // follows its original's length, main pitches and loudness:
    //   sec length, step seconds per level value, peak highest sample (of 1),
    //   tones [Hz, share], level loudness over time (RMS of 1), gain to match the
    //   louder of the two stereo channels
    sounds: (() => {
      const tick = { sec: 0.04, step: 0.004, peak: 0.094, tones: [[6850, 1], [8900, 0.25]],
        level: [0.018, 0.008, 0.005, 0.005, 0.004, 0.003, 0.001, 0, 0, 0] };
      return {
        cursor: tick, select: tick, option: tick, 'category-open': tick,
        back: { sec: 0.04, step: 0.004, peak: 0.042, tones: [[6450, 1]],
          level: [0.01, 0.005, 0.003, 0.003, 0.003, 0.002, 0.001, 0, 0, 0] },
        'system-ok': { sec: 0.302, step: 0.03, peak: 0.027, tones: [[3136, 1]],
          level: [0.015, 0.011, 0.002, 0, 0, 0, 0, 0, 0, 0] },
        'system-error': { sec: 0.801, step: 0.08, peak: 0.071, tones: [[1036, 1]],
          level: [0.023, 0.002, 0.002, 0.002, 0.001, 0, 0, 0, 0, 0] },
        // the original error sound is silent, so there is no 'error' entry
        'startup-original': { sec: 9.024, step: 0.25, peak: 0.166, gain: 1.28,
          tones: [[440, 1], [880, 0.55], [1320, 0.5], [220, 0.45], [108, 0.6], [296, 0.45], [1772, 0.15]],
          level: [0.004, 0.005, 0.006, 0.006, 0.008, 0.009, 0.011, 0.012, 0.02, 0.025, 0.022, 0.029, 0.04, 0.036, 0.033,
            0.028, 0.034, 0.025, 0.025, 0.028, 0.02, 0.028, 0.021, 0.016, 0.015, 0.014, 0.009, 0.008, 0.007, 0.005,
            0.003, 0.001, 0, 0, 0, 0, 0] },
        startup: { sec: 10.016, step: 0.25, peak: 0.143, gain: 1.22,
          tones: [[440, 1], [884, 0.65], [296, 0.45], [588, 0.3], [112, 0.35]],
          level: [0, 0, 0.001, 0.002, 0.003, 0.005, 0.009, 0.01, 0.013, 0.012, 0.013, 0.016, 0.017, 0.021, 0.018,
            0.019, 0.03, 0.043, 0.04, 0.02, 0.015, 0.012, 0.012, 0.014, 0.012, 0.01, 0.012, 0.014, 0.008, 0.008,
            0.004, 0.002, 0.001, 0.001, 0, 0, 0, 0, 0, 0, 0] }
      };
    })()
  };
})();
