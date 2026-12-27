// Start-up sequence, frame loop, scaling, clock and URL test hooks.
(function () {
  const K = window.K, Menu = window.Menu, Wave = window.Wave;
  const q = new URLSearchParams(location.search);
  const $ = (id) => document.getElementById(id);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ramp = (t, [a, b]) => clamp((t - a) / (b - a));

  const freeze = q.has('freeze') ? Math.max(0, parseFloat(q.get('freeze')) || 0) : null;
  const manual = q.has('manual') || q.has('selftest'); // frames advance only through App.tick()
  const fixedTime = q.has('time') ? new Date(q.get('time')) : null;
  const now = () => (fixedTime && !isNaN(fixedTime) ? new Date(fixedTime) : new Date());
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- fonts ----------
  const font = window.ASSETS.fonts.original;
  const face = document.createElement('style');
  face.textContent = Object.values(window.ASSETS.fonts).map((f) =>
    `@font-face{font-family:'${f.family}';src:url(${f.src()}) format('woff2');font-weight:${K.font.weight};font-display:block}`).join('');
  document.head.appendChild(face);

  // text sizes come from constants.js
  const sizes = { label: K.cat.labelSize, title: K.item.titleSize, sub: K.item.subSize, value: K.sub.valueSize,
    pick: K.choice.size, opt: K.options.size, dialog: K.dialog.textSize, button: K.dialog.buttonSize, foot: K.dialog.hintSize,
    clock: K.clock.size, hint: K.hint.size, cardtitle: K.card.titleSize, card: K.card.textSize };
  for (const [name, px] of Object.entries(sizes)) document.documentElement.style.setProperty('--fs-' + name, px + 'px');

  // ---------- menu ----------
  Menu.loadSettings();
  Menu.build();
  Menu.applySettings();

  // ---------- scaling ----------
  const view = { scale: 1, ox: 0, oy: 0 };
  function resize() {
    window.INSANITY.fit();
    view.scale = Math.min(innerWidth / K.stage.w, innerHeight / K.stage.h) || 1;
    view.ox = (innerWidth - K.stage.w * view.scale) / 2;
    view.oy = (innerHeight - K.stage.h * view.scale) / 2;
    $('stage').style.transform = `translate(${view.ox}px, ${view.oy}px) scale(${view.scale})`;
    Menu.setSlack(view.ox / view.scale);
  }
  // shaded icons are pre-rendered for the size they appear at (icons.js)
  const bakeIcons = () => window.Icons.bake($('ui'), view.scale * (window.devicePixelRatio || 1));
  Menu.onIconsChanged = bakeIcons;   // a theme brought its own icons
  // the third theme's own wallpaper (manifest.js)
  $('wallpaper').style.backgroundImage =
    `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(window.ASSETS.wallpaper)}")`;
  let bakeTimer = 0;
  addEventListener('resize', () => { resize(); clearTimeout(bakeTimer); bakeTimer = setTimeout(bakeIcons, 150); });
  resize();
  bakeIcons();

  const hasGL = Wave.init($('wave'));

  // ---------- clock ----------
  let clockText = '';
  function updateClock() {
    const d = now(), s = Menu.settings;
    const date = s.dateorder === 'md' ? `${d.getMonth() + 1}/${d.getDate()}` : `${d.getDate()}/${d.getMonth() + 1}`;
    const mm = String(d.getMinutes()).padStart(2, '0');
    const time = s.clock === '12'
      ? `${d.getHours() % 12 || 12}:${mm} ${d.getHours() < 12 ? 'AM' : 'PM'}`
      : `${d.getHours()}:${mm}`;
    const text = `${date} ${time}`;
    if (text === clockText) return;
    clockText = text;
    $('clocktext').textContent = text;
    const turn = (n, of) => `rotate(${(n / of) * 360} 12 12)`;
    $('hourhand').setAttribute('transform', turn((d.getHours() % 12) * 60 + d.getMinutes(), 720));
    $('minutehand').setAttribute('transform', turn(d.getMinutes(), 60));
  }

  // ---------- boot ----------
  const B = K.boot;
  let bootTime = q.has('skipboot') || q.has('selftest') || freeze !== null ? null : 0;
  if (q.has('boot')) bootTime = parseFloat(q.get('boot')) || 0;
  let bootStill = q.has('boot') && freeze !== null;

  // Browsers hold sound back until a key or click. Until then the start-up waits
  // at its first (black) frame. Never in the screenshot and test modes.
  const testing = ['skipboot', 'selftest', 'freeze', 'boot', 'keepalive', 'manual'].some((k) => q.has(k));
  let hold = bootTime === 0 && !testing && Menu.settings.sound === 'on';
  const LEAD = 1.85;
  if (bootTime === 0 && !testing && !hold) bootTime = LEAD;
  let starting = false;
  const startSound = () => window.Sound.startBoot(Menu.settings.startup === 'later' ? 'startup' : 'startup-original');
  const release = (withSound) => {
    if (!hold) return;
    hold = false;
    bootTime = LEAD;
    $('anykey').classList.remove('on');
    if (withSound) startSound();
  };
  // begin once the sound can really be heard, or after 0.3 s at most
  function releaseWhenHeard() {
    if (starting) return;
    starting = true;
    $('anykey').classList.remove('on');
    Promise.race([
      Promise.all([window.Sound.running(), window.Sound.ready]),
      new Promise((done) => setTimeout(done, 300))
    ]).then(() => release(true));
  }

  // natural: the start-up ran to its end rather than being skipped
  function endBoot(natural) {   // the sound is left to finish by itself
    bootTime = null;
    hold = false;
    Menu.setArrival(null);
    // the "Options" hint follows the arrival as captured
    Menu.setIdle(natural ? K.hint.delay - (B.hintAt - B.end) * 1000 : 0);
    $('boot').style.display = 'none';
    $('anykey').classList.remove('on');
  }
  let look = { grey: 0, waveAlpha: 0, mark: 0 }, moved = null;
  // A key, click or button during the start-up. kind: 'key', 'click', 'pad', or
  // 'other' (wheel, Escape and the like, which browsers do not let start audio).
  function skipBoot(kind) {
    if (bootTime === null) return false;
    if (hold && !starting) {             // the press that starts it
      if (kind === 'pad') release(false);              // a gamepad cannot unlock audio
      else if (kind !== 'other') releaseWhenHeard();
      return true;
    }
    const to = B.colourIn[0];
    if (!hold && bootTime < to) {
      moved = { ...look, to, by: to - bootTime };
      bootTime = to;
    }
    return true;
  }

  // How far the menu has arrived at boot time t (measured; see constants.js).
  function arrivalAt(t) {
    const frames = (from) => Math.max(0, (t - from) * 60);
    const left = Math.pow(B.rowDecay, frames(B.rowAt));
    const row = 1 - left;
    return {
      clock: ramp(t, B.clockIn),
      row, zoom: 1 + (B.rowZoom - 1) * left,
      label: t >= B.labelAt ? row : 0,
      spin: t >= B.spinAt, angle: ((t - B.spinAt) * B.spinSpeed) % 360,
      itemsOn: t >= B.itemsAt,
      names: t >= B.namesAt ? 1 : 0,
      items: t >= B.itemsAt ? 1 - (1 - B.itemsFrom) * Math.pow(B.itemsDecay, frames(B.itemsAt)) : 0,
      aboveOn: t >= B.aboveAt,
      above: t >= B.aboveAt ? B.aboveFrom + (1 - B.aboveFrom) * ramp(t, [B.aboveAt, B.aboveAt + B.aboveFade]) : 0
    };
  }

  // ---------- frame ----------
  let waveTime = freeze !== null ? freeze : 0;
  let shownColours = null, shownTone = '';
  let sparkle = 0, dim = 0;      // how much of the sparkles and of the dimming shows
  let dirtyStill = true;

  function frame(dt) {
    window.Input.tick(dt);
    Menu.tick(dt);
    if (freeze !== null) Menu.settle();
    const A = Menu.A;
    const still = reduced.matches;
    if (still) Menu.settle();               // reduced motion: no sliding
    // the third theme's own wallpaper covers the wave; the start-up always has it
    const plain = bootTime === null && Menu.settings.background === 'glow';
    if (freeze === null && !still && !plain && Menu.settings.waves === 'on') waveTime += dt;
    $('wallpaper').classList.toggle('on', plain);

    // boot timeline drives the background and brings the menu in
    let grey = 1, colour = 1, waveAlpha = 1, blur = 0, lift = 0;
    if (bootTime !== null) {
      const t = bootTime;
      grey = ramp(t, B.greyIn);
      colour = ramp(t, B.colourIn);
      waveAlpha = ramp(t, B.waveIn);
      $('boot').style.display = 'block';
      let mark = ramp(t, B.markIn) * (1 - ramp(t, B.markOut));
      if (moved) {
        const k = ramp(t, [moved.to, moved.to + 0.5]), blend = (a, b) => a + (b - a) * k;
        grey = blend(moved.grey, grey);
        waveAlpha = blend(moved.waveAlpha, waveAlpha);
        mark = blend(moved.mark, mark);
      }
      look = { grey, waveAlpha, mark };
      $('bootmark').style.opacity = mark;
      Menu.setArrival(arrivalAt(t));
      if (!bootStill && !hold) {
        window.Sound.bootTick(moved ? t - moved.by : t);
        bootTime += dt;
        if (bootTime >= B.end) endBoot(true);
      }
    }

    updateClock();
    Menu.render(freeze !== null || still ? null : waveTime);

    const hint = $('hint');
    const showHint = bootTime === null && Menu.hintVisible();
    hint.classList.toggle('on', showHint);

    // colour changes blend over about half a second
    const target = Wave.palette(Menu.settings.colour, now());
    if (!shownColours || freeze !== null) shownColours = target;
    else {
      const k = 1 - Math.pow(0.9, dt * 60);
      shownColours = shownColours.map((v, i) => v + (target[i] - v) * k);
    }

    // the side panels take their colour from the chosen one
    const tone = [0, 1, 2].map((c) => Math.round(shownColours[Wave.panelAt + c] * 255)).join(', ');
    if (tone !== shownTone) { shownTone = tone; document.documentElement.style.setProperty('--panel', tone); }

    const panel = Menu.messageScreen() ? A.dialog.v : Math.max(A.dialog.v, A.screen.v);
    const behind = Math.max(panel, A.options.v);
    // sparkles belong to the Original background; they arrive with the wave
    sparkle = freeze !== null ? +(Menu.settings.background === 'original')
      : sparkle + ((Menu.settings.background === 'original' ? 1 : 0) - sparkle) * (1 - Math.pow(0.9, dt * 60));
    const level = bootTime === null ? +Menu.settings.brightness : 0;
    dim = freeze !== null ? level : dim + (level - dim) * (1 - Math.pow(0.82, dt * 60));
    if (plain) $('wallpaper').style.filter = dim > 0.01 ? `brightness(${(1 - 0.148 * dim).toFixed(3)})` : '';
    Wave.draw({
      time: waveTime, ...window.INSANITY.waveView(view),
      dpr: Math.min(window.devicePixelRatio || 1, 1.5),
      colors: shownColours, grey: plain ? 0 : grey, colour: plain ? 0 : colour, lift,
      wave: plain ? 0 : waveAlpha,
      blur: Math.max(blur, behind * (panel >= A.options.v ? 1 : 0.6)),
      dim, sparkle: plain ? 0 : sparkle * waveAlpha
    });
    window.INSANITY.preview(dt, bootTime === null);
  }

  // ---------- loop ----------
  let last = null, raf = 0;
  function loop(ts) {
    const dt = last === null ? 1 / 60 : Math.min(0.1, (ts - last) / 1000);
    last = ts;
    frame(dt);
    frames++;
    raf = requestAnimationFrame(loop);
  }
  let frames = 0;
  const start = () => { if (!raf && !manual) { last = null; raf = requestAnimationFrame(loop); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  // Paused while the tab is hidden (the --screenshot and --self-test runs opt out).
  document.addEventListener('visibilitychange', () => (document.hidden && !q.has('keepalive') ? stop() : start()));

  // ---------- input ----------
  window.Input.init({
    send: (action) => Menu.press(action),
    skip: skipBoot
  });

  // ---------- test hooks ----------
  const num = (name) => (q.has(name) ? parseInt(q.get(name), 10) : null);
  if (num('cat') !== null || num('item') !== null) {
    Menu.goto(num('cat') === null ? Menu.S.cat : num('cat'), num('item'));
  }
  const open = q.get('open');
  if (open) {
    const cats = window.MENU;
    const settingsAt = cats.findIndex((c) => c.id === 'settings');
    const theme = () => {
      Menu.goto(settingsAt, cats[settingsAt].items.findIndex((i) => i.id === 's-theme'));
    };
    let item = Menu.currentItem();
    if (open === 'submenu' || open === 'choice') {
      if (!item || !item.open || item.open.type !== 'submenu') { theme(); item = Menu.currentItem(); }
      Menu.openSubmenu(item);
      const lv = Menu.S.stack[0];
      const sub = num('sub') !== null ? num('sub') : (open === 'choice' ? 3 : 1);
      lv.sel = Math.max(0, Math.min(lv.items.length - 1, sub));
      lv.pos.v = lv.pos.t = lv.sel;
      if (open === 'choice' && Menu.currentItem().open.type === 'choice') Menu.openChoice(Menu.currentItem());
    } else if (open === 'options') {
      if (!Menu.openOptions()) { Menu.goto(0, 2); Menu.openOptions(); }
    } else if (open === 'dialog') {
      const d = item && item.open && item.open.type === 'dialog' ? item.open
        : window.MENU[0].items[0].open;
      Menu.openDialog(d);
    }
    Menu.settle();
  }
  if (q.has('hint')) Menu.forceHint();

  // go straight in if the browser already allows audio; otherwise ask for a press
  if (bootTime === 0 && !hold) startSound();
  if (hold) {
    window.Sound.blocked().then((isBlocked) => {
      if (!hold || starting) return;
      if (isBlocked) $('anykey').classList.add('on');
      else releaseWhenHeard();
    });
  }
  if (bootTime === null) endBoot();

  window.App = {
    tick: (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) frame(dt); },
    get frames() { return frames; },
    get bootTime() { return bootTime; },
    get waveTime() { return waveTime; },
    hasGL, skipBoot
  };

  const ready = document.fonts && document.fonts.load
    ? document.fonts.load(`23px '${font.family}'`).catch(() => {}) : Promise.resolve();
  ready.then(() => {
    frame(0);
    document.body.classList.add('ready');
    start();
  });
})();
