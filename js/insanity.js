// InsanityStudio on the XMB framework: its columns, icons, links and themes.
// The columns come from links.js, in the same format as on its own site.
window.INSANITY = (function () {
  const D = window.INSANITY_DATA, K = window.K;
  const $ = (id) => document.getElementById(id);
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255)).join(',')})`;
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const id = (i) => 'i' + i;
  const WHITE = id(D.themes.findIndex((t) => t.light));

  // ---------- themes, as entries of the Colour menu ----------
  // Each is only a set of colours for the PS3 wave engine (wave.js, unchanged).
  // The two ends of a theme's colour wash. Seasonal follows the month and hour.
  function ends(t, date) {
    if (!t.seasonal) return t.g && t.g.map(hex);
    const h = date.getHours(), k = h < 6 || h >= 20 ? 0.55 : h < 8 || h >= 18 ? 0.25 : 0;
    return D.months[date.getMonth()].map((c) => mix(hex(c), [0, 0, 0], k));
  }
  // the colour along a theme's waves, all of them averaged; x runs 0 .. 1
  function along(t, x) {
    const cols = t.waves.map(({ c }) => {
      const k = x * (c.length - 1), n = Math.min(c.length - 2, Math.floor(k));
      return c.length < 2 ? hex(c[0]) : mix(hex(c[n]), hex(c[n + 1]), k - n);
    });
    return [0, 1, 2].map((i) => cols.reduce((sum, c) => sum + c[i], 0) / cols.length);
  }
  // Nearly white waves (Ice, Moonlight) would only make a grey glow: bring out their tint.
  const vivid = (c) => { const top = Math.max(...c); return Math.min(...c) / top < 0.6 ? c : c.map((v) => top * (v / top) ** 2.6); };
  // The theme's background colour at a place. The dark themes glow in their wave
  // colours where the wave runs, and the engine tints the wave from that.
  function at(t, x, y, date) {
    const g = ends(t, date);
    if (g) {
      // White a little below full white, or the white wave would not show on it
      if (t.light) g.forEach((c, i) => { g[i] = c.map((v) => v * 0.9); });
      const k = (1 - x + y) / 2, m = mix(g[0], g[1], 0.55);
      return k < 0.5 ? mix(g[0], m, k * 2) : mix(m, g[1], (k - 0.5) * 2);
    }
    const base = hex(t.base.length === 4 ? '#' + [...t.base.slice(1)].map((c) => c + c).join('') : t.base);
    return mix(base, vivid(along(t, x)), 0.03 + 0.5 * Math.exp(-(((y - 0.66) / 0.27) ** 2)));
  }
  // the colour that stands for the theme: side panel, icon tint, list picture
  function accent(t, date) {
    const c = t.waves[0].c;
    return c && !t.light ? hex(c[Math.min(1, c.length - 1)]) : ends(t, date)[0];
  }
  // The same as a palette for the PS3 wave (see wave.js), so the two mix freely.
  function palette(i, date) {
    const t = D.themes[i], out = [];
    for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) out.push(...at(t, x / 8, y / 6, date));
    out.push(...(t.light ? [0.9, 0.92, 0.96] : mix(accent(t, date), [0.45, 0.45, 0.5], 0.35)));
    return Float32Array.from(out);
  }

  // ---------- icons ----------
  // Where the PS3 set has the same thing, that icon is used as it is.
  const SAME = { user: 'cat-users', adduser: 'userplus', toolbox: 'cat-settings', game: 'cat-game', chat: 'sm-chat', cube: 'sm-system',
    palette: 'sm-theme', clock: 'sm-date', speaker: 'sm-sound', display: 'sm-display', power: 'power', folder: 'folder',
    globe: 'cat-network', search: 'search', photo: 'cat-photo' };
  // The rest are drawn the PS3 way on its 100-unit box: one plain solid shape,
  // [solid, cut out], where the background shows through what is cut out.
  const line = (d, w) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const block = (y, r) => `M16 ${y}H25Q27 ${y} 28.5 ${y + 1.5}L31 ${y + 4}Q32.5 ${y + 5.5} 34.5 ${y + 5.5}H40.5Q42.5 ${y + 5.5} 44 ${y + 4}L46.5 ${y + 1.5}Q48 ${y} 50 ${y}H${r - 6}Q${r} ${y} ${r} ${y + 6}` +
    `V${y + 22}Q${r} ${y + 28} ${r - 6} ${y + 28}H50Q48 ${y + 28} 46.5 ${y + 29.5}L44 ${y + 32}Q42.5 ${y + 33.5} 40.5 ${y + 33.5}H34.5Q32.5 ${y + 33.5} 31 ${y + 32}L28.5 ${y + 29.5}Q27 ${y + 28} 25 ${y + 28}H16Q10 ${y + 28} 10 ${y + 22}V${y + 6}Q10 ${y} 16 ${y}Z`;
  const DRAWN = {
    // the wrench of the PS3's own settings badge
    wrench: ['<path transform="translate(50 50) scale(1.32) translate(-47.5 -47)" d="M79 26.2A20 20 0 0 1 53.8 53.6L30.7 76.7A8 8 0 0 1 19.3 65.3L42.4 42.2A20 20 0 0 1 69.8 17L56.4 30.4A6.5 6.5 0 0 0 65.6 39.6z"/>', ''],
    disc: ['<circle cx="50" cy="50" r="42"/>', '<circle cx="50" cy="50" r="6.5"/><circle cx="50" cy="50" r="15.5" fill="none" stroke="#000" stroke-width="4"/>' +
      '<path d="M57.6 26.6L63.3 9A43 43 0 0 1 79.4 18.6L67.4 32.6A25 25 0 0 0 57.6 26.6ZM42.4 73.4L36.7 91A43 43 0 0 1 20.6 81.4L32.6 67.4A25 25 0 0 0 42.4 73.4Z" fill-opacity="0.3"/>'],
    code: ['<rect x="8" y="15" width="84" height="70" rx="9"/>', '<path d="M8 28.5H92V33H8Z"/>' + line('M35 46L23 58.5L35 71M65 46L77 58.5L65 71M54.5 44L45.5 73', 7)],
    notepad: ['<path d="M26 10H74Q82 10 82 18V68L62 90H26Q18 90 18 82V18Q18 10 26 10Z"/>',
      '<circle cx="33" cy="20.5" r="4.4"/><circle cx="50" cy="20.5" r="4.4"/><circle cx="67" cy="20.5" r="4.4"/>' + line('M31 38H69M31 51.5H69M31 65H51', 6.5) + line('M60 92V74Q60 67 67 67H84', 4)],
    blocks: [`<path d="${block(13, 92)}"/><path d="${block(47.5, 74)}"/>`, line('M60 27H78', 6.5) + line('M58 61.5H62', 6.5)],
    upload: ['<path d="M46.4 9.6Q50 6 53.6 9.6L73.4 29.4Q78 34 71.5 34H59V54Q59 58 55 58H45Q41 58 41 54V34H28.5Q22 34 26.6 29.4Z"/>' +
      '<path d="M16 56H28Q31 56 32.5 59L35 64.5Q36.5 68 40 68H60Q63.5 68 65 64.5L67.5 59Q69 56 72 56H84Q91 56 91 63V80Q91 88 83 88H17Q9 88 9 80V63Q9 56 16 56Z"/>', ''],
    astro: ['<rect x="10" y="10" width="80" height="80" rx="15"/>', '<rect x="31.5" y="31" width="9.5" height="20" rx="4.75"/><rect x="59" y="31" width="9.5" height="20" rx="4.75"/>']
  };
  // The gun keeps its own exact outline: the parts of its mask are the shape, and
  // the light line along the slide is cut out.
  function gun() {
    const art = D.icons.agent, end = art.indexOf('</mask>');
    const place = (/<g transform="([^"]+)"/.exec(art) || [])[1];
    const parts = (text) => `<g transform="translate(2 2) scale(4)"><g transform="${place}">` + [...text.matchAll(/<path d="([^"]+)" style="([^"]*)"/g)].map(([, d, style]) =>
      `<path d="${d}"${/fill:none/.test(style) ? ' fill="none"' : ''} stroke="#000" stroke-width="${/stroke-width:([\d.]+)/.exec(style)[1]}" stroke-linecap="round"/>`).join('') + '</g></g>';
    return [parts(art.slice(0, end)), parts(art.slice(art.lastIndexOf('<g transform=')))];
  }
  // any other icon name still works in links.js: its details become cut-outs
  function convert(name) {
    const parts = D.icons[name].match(/<(path|rect|circle)[^>]*>/g) || [], solid = [], cut = [];
    for (const part of parts) {
      const kind = (/ class="(\w+)"/.exec(part) || [])[1], faint = +(/opacity:([\d.]+)/.exec(part) || [0, 1])[1] < 0.5;
      const width = (/stroke-width:([\d.]+)/.exec(part) || [0, kind === 's' ? 2.2 : 1.6])[1];
      const bare = part.replace(/ (class|style|opacity)="[^"]*"/g, '');
      if (kind === 'k') { if (!faint) cut.push(bare); }
      else if (kind) (kind === 's' ? solid : cut).push(bare.replace('/>', ` fill="none" stroke="#000" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`));
      else if (!/style=/.test(part)) solid.push(bare);
    }
    return [solid, cut].map((list) => list.length ? `<g transform="translate(2 2) scale(4)">${list.join('')}</g>` : '');
  }
  // the PS3 finish: a light upper edge, the gloss, a soft shadow (see manifest.js)
  function finish(key, [solid, cut], big) {
    const id = 'cut-' + key.replace(/\W/g, '-'), A = window.ASSETS;
    const fill = (paint) => `<g fill="${paint}">${solid.replace(/stroke="#000"/g, `stroke="${paint}"`)}</g>`;
    const hole = cut ? `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120"><rect x="-10" y="-10" width="120" height="120" fill="#fff"/>${cut}</mask>` : '';
    const holed = (inner) => (cut ? `<g mask="url(#${id})">${inner}</g>` : inner);
    A.icons[key] = hole + `<g filter="url(#${big ? 'soft' : 'softsmall'})">${holed(fill('#f3f9fc'))}<g transform="translate(0 -1.15)">${holed(fill('url(#gloss)'))}</g></g>`;
    // Glow Lines draws the outline of the same shape
    const bare = (solid + cut).replace(/ (fill|stroke|stroke-width|fill-opacity)="[^"]*"/g, '');
    const neon = (colour, w, extra) => `<g fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}>${bare.replace(/<(path|rect|circle)/g, '<$1 vector-effect="non-scaling-stroke"')}</g>`;
    A.glow[key] = neon('#4ab4ff', 5, 'opacity="0.85" filter="url(#neon)"') + neon('#eafaff', 2.4, '');
  }

  function register(item, big) {
    const A = window.ASSETS, name = item.icon, picture = /[./]/.test(name || '');
    if (picture && !D.logos[name]) {       // a game's own logo stays a picture
      const key = 'pic-' + name, dark = item.iconLight, x = item.iconPlain ? 5 : 14;
      const pic = (file, cls) => `<image class="${cls}" href="${esc(file)}" x="${x}" y="${x}" width="${100 - 2 * x}" height="${100 - 2 * x}" preserveAspectRatio="xMidYMid meet"/>`;
      A.icons[key] = pic(name, dark ? 'ondark' : '') + (dark ? pic(dark, 'onlight') : '');
      return key;
    }
    if (SAME[name]) return SAME[name];
    const real = picture ? name : D.icons[name] ? name : 'cube';
    if (SAME[real]) return SAME[real];
    const key = (big ? 'ins-big-' : 'ins-') + real;
    if (!A.icons[key]) finish(key, picture ? D.logos[real] : real === 'agent' ? gun() : DRAWN[real] || convert(real), big);
    return key;
  }

  // ---------- columns ----------
  const repoLabel = (href) => (/github\.com/.test(href) ? 'Source Code' : /scratch\.mit\.edu/.test(href) ? 'Open on Scratch' : 'Second Link');
  function row(x, i, col) {
    const item = { id: `l${col}-${i}`, title: x.title, subtitle: x.desc || '', source: x, icon: x.icon, picture: x.background, music: x.music };
    if (x.action === 'off') item.open = { type: 'dialog', text: 'Do you want to turn off the system?', yes: 'poweroff' };
    else if (x.url) item.open = { type: 'url', href: x.url, sameTab: x.sameTab };
    else item.open = { type: 'dialog', text: x.message || x.desc || 'Nothing here yet.', ok: true };
    if (x.repo) item.repo = { href: x.repo, sameTab: x.sameTab, label: repoLabel(x.repo) };
    if (x.url) item.options = ['Open'].concat(item.repo ? item.repo.label : [], 'Information');
    return item;
  }
  function menu(settings) {
    const sections = [...window.SITE.sections];
    if (!sections.some((s) => s.settings)) sections.splice(1, 0, { settings: true });
    const cats = sections.map((s, i) => (s.settings
      ? Object.assign(settings, s.title && { title: s.title })
      : { id: 'links' + i, title: s.title || '', source: s, selected: s.select | 0,
        items: (s.items || []).map((x, j) => row(x, j, i)) }));
    (cats.slice(cats.indexOf(settings) + 1)[0] || cats[0]).start = true;
    return cats;
  }

  // squares below the PS3's twelve, in the same column and spacing
  const colourOptions = (y, step) => D.themes.map((t, i) => {
    const now = new Date(), c = t.waves[0].c && !t.light ? [0, 0.5, 1].map((x) => along(t, x)) : ends(t, now);
    return { value: id(i), label: t.name, y: y + i * step, swatch: `linear-gradient(135deg, ${c.map(css).join(', ')})` };
  });
  // how far such a long list has moved up, so the chosen row stays on screen
  function scroll(list, pos) {
    const rows = list ? list.options : [], last = rows.length - 1;
    if (!rows[last] || !(rows[last].y > 700)) return 0;
    const n = Math.max(0, Math.min(last - 1, Math.floor(pos)));
    return Math.max(0, rows[n].y + (rows[n + 1].y - rows[n].y) * (pos - n) - 600);
  }
  function extendChoices(choices) {
    // the first value of each is the default: Ice with sparkles, Modern icons
    for (const k of ['theme', 'background']) choices[k] = ['original', ...choices[k].filter((v) => v !== 'original')];
    choices.colour.push(...D.themes.map((t, i) => id(i)));
    choices.colour.unshift(id(D.themes.findIndex((t) => t.name === 'Ice')));
    Object.assign(choices, { icons: ['modern', 'classic'], waves: ['on', 'off'], music: ['on', 'off'] });
  }

  // ---------- upright phones ----------
  // A narrow stage in place of the 1280x720 one, as tall as the screen allows.
  // The numbers in constants.js are swapped for these and put back when it turns.
  let wide = null, phone = false;
  function fit() {
    const ratio = innerWidth / innerHeight;
    phone = ratio < 0.85;
    document.body.classList.toggle('phone', phone);
    wide = wide || JSON.parse(JSON.stringify({ stage: K.stage, cat: K.cat, item: K.item, sub: K.sub, options: K.options, dialog: K.dialog, lists: K.lists }));
    const set = (to, from) => { for (const k in from) if (from[k] && typeof from[k] === 'object') set(to[k], from[k]); else to[k] = from[k]; };
    set(K, wide);
    if (!phone) return;
    const w = Math.round(480 * Math.max(1, ratio / 0.6)), h = Math.round(w / ratio), x = 84, y = Math.round(h * 0.13) + 135;
    set(K, {
      stage: { w, h },
      cat: { x, step: 98, gap: 106, y: y + 6, selY: y, labelY: y + 49, labelSize: 17 },
      item: { x, selY: y + 156, belowY: y + 276, aboveY: y - 110, step: 60, iconSize: 42, titleX: 142, wideTitleX: 210, subY: y + 180 },
      // a submenu takes the whole width: the list it came from slides out of view
      sub: { shift: 190, parentX: -80, titleX: 118, valueX: w - 20, iconSize: 18, selIconSize: 32, above1Y: y + 40 },
      options: { y: (y + 186) / 1.25, sortY: (y + 100) / 1.25 },
      dialog: { yesX: w / 2 - 62 },
      lists: { levels: { shift: 170 }, background: { arrowX: 1040 } }
    });
    const st = $('stage').style;
    st.setProperty('--w', w + 'px'); st.setProperty('--h', h + 'px'); st.setProperty('--row', K.item.selY + 'px');
  }
  // the wave keeps its own size and fills the height of a phone
  const waveView = (view) => {
    if (!phone) return { scale: view.scale, ox: view.ox, oy: view.oy };
    const scale = innerHeight / 720;
    return { scale, ox: (innerWidth - 1280 * scale) / 2, oy: 0 };
  };
  const under = (y) => (phone ? Math.max(0, Math.min(1, (y - 78) / 34)) : 1);

  // once the framework's icons and wave are there
  function ready() {
    for (const c of window.MENU) {
      if (c.source) c.icon = register(c.source, true);
      for (const item of c.items) if (item.source) item.icon = register(item.source, false);
    }
    const now = new Date();
    D.themes.forEach((t, i) => {
      const a = accent(t, now);
      K.iconTone[id(i)] = t.light ? [64, 76, 98] : mix(a, [1, 1, 1], 0.88).map((v) => Math.round(v * 236));
    });
    // icons.js redraws when the tone changes, so no two colours may share one
    const tones = new Set();
    for (const tone of Object.values(K.iconTone)) {
      while (tones.has(tone.join())) tone[0]--;
      tones.add(tone.join());
    }
    modernIcons();
    const own = window.Wave.palette;
    window.Wave.palette = (choice, date) => (/^i\d/.test(choice) ? palette(+choice.slice(1), date) : own(choice, date));
  }

  // ---------- start-up ----------
  // The PS3's notice is left out, so the colour fades in as the logo fades out.
  const B = K.boot, pause = B.colourIn[0] - B.markOut[0];
  for (const k of ['colourIn', 'clockIn']) B[k] = B[k].map((t) => t - pause);
  for (const k of ['rowAt', 'labelAt', 'spinAt', 'itemsAt', 'namesAt', 'aboveAt', 'hintAt', 'end']) B[k] -= pause;

  // ---------- settings ----------
  let settings = null;
  function applied(s) {
    settings = s;
    document.body.classList.toggle('light', s.colour === WHITE && s.background !== 'glow');
  }
  // Glow Lines has its own icons; otherwise the Icons setting decides.
  const iconSet = (s) => (s.theme === 'glow' ? 'glow' : s.icons === 'modern' && 'modern');
  // The hue that stands for a colour, as strong as it gets: a dark theme's waves,
  // otherwise what the side panel takes from it.
  function hue(colour) {
    const t = /^i\d/.test(colour) && D.themes[+colour.slice(1)];
    const c = t && t.base ? mix(mix(along(t, 0), along(t, 1), 0.5), along(t, 0.5), 0.5)
      : [...window.Wave.palette(colour, new Date())].slice(-3);
    const top = Math.max(...c, 0.01);
    return c.map((v) => (v / top) ** (t && t.base ? 1.25 : 1.8));
  }
  // The icons' colour. Modern ones are clear dark glass: the theme shows through
  // them, and only the light on their edges leans slightly to its hue.
  function iconTone(s) {
    const light = css(mix(hue(s.colour), [1, 1, 1], 0.82));
    // on the White theme the glass has to be smokier to look dark
    for (const stop of $('glassfill').children) {
      stop.setAttribute('stop-opacity', s.colour === WHITE ? 0.78 : 0.5);
      if (stop === $('glassfill').firstElementChild) stop.setAttribute('stop-color', s.colour === WHITE ? '#3a414d' : '#98a3b4');
    }
    for (const node of document.querySelectorAll('.glasslight')) node.setAttribute('flood-color', light);
    return K.iconTone[s.colour] || null;
  }
  // The same drawings as shapes for that glass (#glass in index.html). The wrench
  // badge is solid, as it lies over other icons.
  function modernIcons() {
    const A = window.ASSETS;
    A.modern = {};
    const glass = (name, art, under = '') => `<mask id="glass-${name.replace(/\W/g, '-')}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140">${art}</mask>` +
      `${under}<g filter="url(#glass)"><rect x="-20" y="-20" width="140" height="140" fill="url(#glassfill)" mask="url(#glass-${name.replace(/\W/g, '-')})"/></g>`;
    for (const [name, art] of Object.entries(A.icons)) {
      if (!/filter="url\(#soft/.test(art)) continue;       // logos and pictures stay
      A.modern[name] = glass(name, art.replace(/ filter="url\(#soft(small)?\)"/g, ''));
    }
    const disc = '<circle cx="50" cy="50" r="48"/>';
    A.modern.wrench = glass('wrench', disc, disc.replace('/>', ' fill="#05080e" fill-opacity="0.35"/>')) +
      `<g fill="#f4f8fc">${DRAWN.wrench[0].replace('scale(1.32)', 'scale(1.02)')}</g>`;
  }
  function restore(choices) {
    for (const k in choices) settings[k] = choices[k][0];
    window.Menu.applySettings();
    window.Menu.saveSettings();
  }
  function blank() {
    $('off').textContent = '';
    window.Menu.powerOff();
  }

  // ---------- game picture and music, after a second on a name ----------
  // A tune is { ready, volume, stop() }. iPhones ignore the volume of an audio
  // element, and only let it start during a tap. So on touch screens a short copy
  // (clips/, made by build/clips.sh) plays through the same output as the menu
  // sounds, which has neither limit; elsewhere the song itself is streamed.
  let on = null, wait = 0, audio = null, clip = null;
  const fading = new Set();
  const touchOnly = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const clipOf = (song) => encodeURI(`clips/${song.replace(/\.\w+$/, '')}.mp3`);
  function loadClip(song) {
    if (clip && clip.song === song) return clip.sound;
    const ctx = window.Sound.context();
    const sound = !ctx ? Promise.reject(new Error('no audio')) : fetch(clipOf(song)).then((r) => {
      if (!r.ok) throw new Error('no clip');
      return r.arrayBuffer();
    }).then((bytes) => new Promise((done, fail) => ctx.decodeAudioData(bytes, done, fail)));
    const mine = clip = { song, sound };
    sound.catch(() => { if (clip === mine) clip = null; });     // try again next time
    return sound;
  }
  function stream(song) {
    const a = new Audio(song);
    let level = 0;
    a.loop = true; a.volume = 0;
    // a browser that cannot read the song's own file (Chrome and cc2d.wav) gets the copy
    a.onerror = () => { a.onerror = null; a.src = clipOf(song); a.play().catch(() => {}); };
    a.play().catch(() => {});
    return {
      get ready() { return !a.paused; },
      get volume() { return level; }, set volume(v) { a.volume = level = v; },
      stop() { a.onerror = null; a.pause(); a.removeAttribute('src'); }
    };
  }
  function tune(song) {
    if (!touchOnly || location.protocol === 'file:') return stream(song);
    let level = 0, inner = null, source = null, gain = null, stopped = false;
    // heard even with the phone's silent switch on, as other music is
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* stays as it is */ }
    loadClip(song).then((buffer) => {
      if (stopped) return;
      const ctx = window.Sound.context();
      source = ctx.createBufferSource(); gain = ctx.createGain();
      source.buffer = buffer; source.loop = true; gain.gain.value = 0;
      source.connect(gain).connect(ctx.destination);
      source.start();
    }).catch(() => { if (!stopped) inner = stream(song); });
    return {
      get ready() { return inner ? inner.ready : !!source && window.Sound.context().state === 'running'; },
      get volume() { return level; },
      set volume(v) {
        level = v;
        if (inner) inner.volume = v;
        else if (gain) gain.gain.setTargetAtTime(v, window.Sound.context().currentTime, 0.015);
      },
      stop() { stopped = true; if (inner) inner.stop(); if (source) { source.stop(); source.disconnect(); gain.disconnect(); } }
    };
  }
  function preview(dt, awake) {
    const M = window.Menu, item = awake && !M.busy() && !M.S.stack.length && !document.hidden ? M.currentItem() : null;
    const has = item && (item.picture || item.music) ? item : null;
    if (has !== on) {
      on = has; wait = 0;
      $('gamepic').classList.remove('on');
      if (audio) { fading.add(audio); audio = null; }
      if (on && on.picture) new Image().src = on.picture;   // loaded by the time it is due
    } else if (on && wait >= 0 && (wait += dt) >= 1) {
      wait = -1;
      if (on.picture) {
        const mine = on, img = new Image();
        img.onload = () => { if (on === mine) { $('gamepic').style.backgroundImage = `url("${encodeURI(mine.picture)}")`; $('gamepic').classList.add('on'); } };
        img.src = on.picture;
      }
      if (on.music && settings.music === 'on') {
        audio = tune(on.music);
      }
    } else if (touchOnly && wait > 0.35 && on.music && settings.music === 'on' && location.protocol !== 'file:') {
      loadClip(on.music).catch(() => {});       // ready by the time it is due, but not while flicking past
    }
    if (audio && audio.ready) audio.volume = Math.min(0.8, audio.volume + dt * 0.66);
    for (const a of fading) {
      a.volume = Math.max(0, a.volume - dt * 1.6);
      if (!a.volume) { a.stop(); fading.delete(a); }
    }
  }
  // nothing plays on while the tab is hidden (the frame loop stops there)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    for (const a of [...fading, audio]) if (a) a.stop();
    fading.clear(); audio = null; on = null;
    $('gamepic').classList.remove('on');
  });

  // ---------- its extra controls ----------
  function go(href, sameTab) {
    const a = document.createElement('a');
    a.href = href;
    if (!sameTab) { a.target = '_blank'; a.rel = 'noopener'; }
    document.body.appendChild(a); a.click(); a.remove();
  }
  const keys = ['Arrow keys move. Enter or Space opens. Esc goes back.', 'T opens the options menu.', 'Shift+Enter or right-click opens the second link of an item.',
    'Page Up and Page Down jump 5. Home and End jump to the ends.', 'The mouse, its wheel, touch and a gamepad work too.'];
  const free = () => window.App && window.App.bootTime === null;
  const atMenu = () => free() && !window.Menu.busy() && !window.Menu.S.stack.length;
  function second(item) {
    window.Sound.play(item && item.repo ? 'select' : 'system-error');
    if (item && item.repo) go(item.repo.href, item.repo.sameTab);
  }
  // several steps with one sound
  function jump(steps) {
    const S = window.Sound, play = S.play;
    let moved = false;
    S.play = () => {};
    for (let i = 0; i < Math.abs(steps); i++) {
      if (!window.Menu.press(steps < 0 ? 'up' : 'down')) break;
      moved = true;
    }
    S.play = play;
    if (moved) S.play('cursor');
  }
  const JUMPS = { PageUp: -5, PageDown: 5, Home: -99, End: 99 };
  addEventListener('keydown', (e) => {
    if (!free() || e.ctrlKey || e.metaKey || e.altKey || window.Menu.S.off) return;
    if (JUMPS[e.key]) jump(JUMPS[e.key]);
    else if (e.key === 'Enter' && e.shiftKey && atMenu()) { if (!e.repeat) second(window.Menu.currentItem()); }
    else return;
    window.Sound.unlock();
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  // the row under the pointer, if it has a second link
  function linked(target) {
    const el = atMenu() && target.closest && target.closest('.item');
    if (!el) return null;
    const i = +el.dataset.cat, j = +el.dataset.item, M = window.Menu;
    if (i !== M.S.cat || !window.MENU[i].items[j].repo) return null;
    M.S.sel[i] = j; M.A.rows[i].t = j;
    return window.MENU[i].items[j];
  }
  addEventListener('contextmenu', (e) => {
    const item = linked(e.target);
    if (!item) return;                       // elsewhere it opens the options menu
    e.preventDefault(); e.stopImmediatePropagation();
    second(item);
  }, true);

  return { fit, waveView, under, colourOptions, extendChoices, scroll, menu, ready, applied, iconTone, iconSet, restore, blank, preview, go, keys };
})();
