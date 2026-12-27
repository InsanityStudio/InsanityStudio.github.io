// Menu logic and drawing. Input arrives as actions through Menu.press().
window.Menu = (function () {
  const K = window.K;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------- settings ----------
  const STORE_KEY = 'insanityxmb.settings';
  // every setting with the values it can have; the first one is the default
  const CHOICES = {
    theme: ['classic', 'original', 'glow'],
    colour: ['8', 'original', '1', '2', '3', '4', '5', '6', '7', '9', '10', '11', '12'],
    background: ['classic', 'original', 'glow'],
    brightness: ['0', '1', '2', '3', '4', '5'],
    font: ['original', 'rounded', 'pop'],
    clock: ['24', '12'], dateorder: ['dm', 'md'],
    sound: ['on', 'off'], startup: ['original', 'later']
  };
  window.INSANITY.extendChoices(CHOICES);
  const settings = Object.fromEntries(Object.entries(CHOICES).map(([k, v]) => [k, v[0]]));
  // saved values that no longer exist fall back to the default
  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      for (const k in settings) if (CHOICES[k].includes(saved[k])) settings[k] = saved[k];
    } catch (e) { /* storage blocked: keep the defaults */ }
  }
  // what choosing a theme sets with it (captures/NOTES.md, third session)
  const THEMES = {
    original: { colour: 'original', background: 'original', font: 'original' },
    classic: { colour: 'original', background: 'classic', font: 'original' },
    glow: { colour: 'original', background: 'glow', font: 'original' }
  };
  let glowIcons = false;    // the third theme's line icons are showing
  function saveSettings() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ }
  }
  function applySettings() {
    window.INSANITY.applied(settings);
    window.Sound.setEnabled(settings.sound === 'on');
    const font = window.ASSETS.fonts[settings.font] || window.ASSETS.fonts.original;
    document.documentElement.style.setProperty('--font', (font.family ? `'${font.family}', ` : '') + font.fallback);
    const stage = document.getElementById('stage'), level = +settings.brightness;
    stage.classList.toggle('dimmed', level > 0);
    stage.style.setProperty('--iconb', String(1 - 0.0135 * level));
    window.Icons.tint(window.INSANITY.iconTone(settings));
    // a theme has its own icons: draw every one again from the other set
    const glow = window.INSANITY.iconSet(settings);
    if (glow === glowIcons) return;
    glowIcons = glow;
    for (const old of stage.querySelectorAll('[data-icon]')) {
      const fresh = icon(old.dataset.icon, old.getAttribute('class'));
      fresh.setAttribute('viewBox', old.getAttribute('viewBox') || '0 0 100 100');
      old.replaceWith(fresh);
    }
    if (window.Menu && window.Menu.onIconsChanged) window.Menu.onIconsChanged();
  }

  // ---------- animated values ----------
  // Each follows its target exponentially, so a new press simply moves the
  // target and the motion bends towards it from wherever it is.
  const followers = [];
  function follow(value, ratio = K.ease.move) {
    const f = { v: value, t: value, ratio };
    followers.push(f);
    return f;
  }
  const jump = (f, v) => { f.v = f.t = v; };

  const cats = window.MENU;
  const S = {
    cat: Math.max(0, cats.findIndex((c) => c.start)), // the first column of links
    sel: cats.map((c) => clamp(c.selected || 0, 0, Math.max(0, c.items.length - 1))),
    stack: [],            // open submenus
    choice: null, options: null, dialog: null, screen: null, off: false
  };
  const A = {
    cat: follow(S.cat),
    rows: S.sel.map((s) => follow(s)),
    depth: follow(0),
    choice: follow(0, K.ease.panel), choicePos: follow(0), choiceX: follow(K.choice.slide, K.ease.panel),
    levels: follow(0, K.ease.panel),
    options: follow(0, K.ease.panel), optionsX: follow(K.options.slide, K.ease.panel),
    dialog: follow(0, K.ease.overlay),
    screen: follow(0, K.ease.overlay)
  };

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  function el(cls, parent, text) {
    const e = document.createElement('div');
    e.className = cls;
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function icon(name, cls, parent) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', cls);
    svg.dataset.icon = name;
    svg.innerHTML = (glowIcons && window.ASSETS[glowIcons][name]) || window.ASSETS.icons[name] || window.ASSETS.icons.wrench;
    if (parent) parent.appendChild(svg);
    return svg;
  }
  // Only touch the DOM when a value really changes.
  function style(node, prop, value) {
    const cache = node._s || (node._s = {});
    if (cache[prop] !== value) { cache[prop] = value; node.style[prop] = value; }
  }
  const place = (node, x, y, scale = 1) =>
    style(node, 'transform', `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${scale.toFixed(4)})`);
  function alpha(node, a) {
    style(node, 'opacity', a.toFixed(3));
    // 'inherit', not 'visible': a child must never stay clickable inside a hidden row
    style(node, 'visibility', a < 0.004 ? 'hidden' : 'inherit');
  }

  function makeRow(item, layer, isSub) {
    const root = el('item' + (isSub ? ' subitem' : ''), layer);
    root.dataset.id = item.id;
    const n = { root, item };
    n.iconBox = el('ibox', root);
    if (item.thumb) {
      const pic = icon(item.thumb, 'thumb', n.iconBox);
      pic.setAttribute('viewBox', '0 0 213 117');
    } else icon(item.icon, 'glyph', n.iconBox);
    if (item.badge) {
      n.badge = el('badge', root);
      icon('wrench', 'glyph', n.badge);
    }
    if (item.marker) n.marker = el('marker', root);
    n.title = el('title', root, item.title);
    n.glow = el('title glow', root, item.title);
    if (item.subtitle) n.sub = el('subtitle', root, item.subtitle);
    if (isSub) n.val = el('value', root, '');
    return n;
  }

  let catNodes = [], columns = [], subColumns = [], menuLayer, rowLayer, listLayer;

  function build() {
    menuLayer = $('menu'); rowLayer = $('catrow'); listLayer = $('lists');
    for (const c of cats) {
      for (const item of c.items) {
        if (!item.card) continue;
        $('cardtitle').textContent = item.card.title;
        $('cardtext').textContent = item.card.lines.join('\n');
      }
    }
    cats.forEach((c, i) => {
      const root = el('cat', rowLayer);
      root.dataset.cat = i;
      const box = el('cbox', root);
      icon(c.icon, 'glyph', box);
      const label = el('clabel', root, c.title);
      catNodes.push({ root, box, label });
      const col = el('column', listLayer);
      columns.push(c.items.map((item, j) => {
        const n = makeRow(item, col, false);
        n.root.dataset.cat = i; n.root.dataset.item = j;
        return n;
      }));
    });
  }

  // ---------- helpers ----------
  const level = () => S.stack[S.stack.length - 1];
  const currentItems = () => (level() ? level().items : cats[S.cat].items);
  const currentIndex = () => (level() ? level().sel : S.sel[S.cat]);
  const currentItem = () => currentItems()[currentIndex()];
  const overlayOpen = () => S.choice || S.options || S.dialog || S.screen || S.off;

  function hasOptions(item) {
    if (!item || S.stack.length) return false;
    return !!item.options;
  }

  let idleSince = 0;      // ms of quiet, for the "Options" hint
  let hintForced = false;

  // ---------- opening things ----------
  function openSubmenu(item) {
    const items = item.open.items;
    const lv = { items, sel: 0, pos: follow(0), nodes: null, root: null };
    lv.root = el('column', listLayer);
    lv.nodes = items.map((it, j) => {
      const n = makeRow(it, lv.root, true);
      n.root.dataset.sub = S.stack.length + 1; n.root.dataset.item = j;
      return n;
    });
    // drop columns left over from an earlier visit to this depth
    for (const old of subColumns.splice(S.stack.length)) old.root.remove();
    S.stack.push(lv);
    subColumns.push(lv);
    A.depth.t = S.stack.length;
  }

  function closeSubmenu() {
    S.stack.pop();
    A.depth.t = S.stack.length;
  }

  function openChoice(item) {
    const o = item.open;
    // some rows are only offered with their theme
    const options = o.options.filter((x) => !x.when || x.when === settings.theme || x.value === settings[o.setting]);
    const sel = Math.max(0, options.findIndex((x) => x.value === settings[o.setting]));
    // a theme is only shown as a picture until it is chosen; the rest preview live
    S.choice = { setting: o.setting, options, sel, original: settings[o.setting], live: o.setting !== 'theme', levels: null };
    jump(A.levels, 0);
    jump(A.choicePos, sel);
    if (A.choice.v < 0.01) jump(A.choiceX, K.choice.slide);
    A.choice.t = 1;
    A.choiceX.t = 0;
    const list = $('choicelist');
    list.textContent = '';
    options.forEach((opt, i) => {
      const e = el('pick', list);
      e.dataset.pick = i;
      if (opt.swatch) {
        e.classList.add('square');
        e.style.background = opt.swatch;
        e.setAttribute('aria-label', opt.label);
        return;
      }
      if (opt.icon) { e.classList.add('pictured'); icon(opt.icon, 'pickicon', e); }
      e.appendChild(document.createTextNode(opt.label));
      if (opt.arrow) el('more', e).style.left = (K.lists.background.arrowX - K.choice.textX - 5) + 'px';
    });
    drawPreview();
  }

  // the theme picture beside the list; it stays while the list fades out
  function drawPreview() {
    const box = $('preview'), name = S.choice && S.choice.options[S.choice.sel].preview;
    if (S.choice) box.classList.toggle('none', !name);
    if (!name || box.dataset.name === name) return;
    box.dataset.name = name;
    box.innerHTML = window.ASSETS.previews[name];
  }

  function closeChoice(keep) {
    const c = S.choice;
    const picked = c.options[c.sel].value;
    if (!keep || picked === undefined) settings[c.setting] = c.original;
    else {
      settings[c.setting] = picked;
      if (c.setting === 'theme') Object.assign(settings, THEMES[picked]);
    }
    applySettings();
    saveSettings();
    S.choice = null;
    A.choice.t = 0;
    A.choiceX.t = K.choice.slideOut;
  }

  // ---------- the second panel (Brightness) ----------
  const LEVELS = ['Normal', '-1', '-2', '-3', '-4', '-5'];
  function openLevels(setting) {
    const at = +settings[setting];
    S.choice.levels = { setting, sel: at, original: settings[setting] };
    A.levels.t = 1;
    const list = $('levellist'), L = K.lists.levels;
    list.textContent = '';
    LEVELS.forEach((label, i) => {
      const e = el('pick', list, label);
      e.dataset.level = i;
      e.style.top = (L.y + i * L.step) + 'px';
    });
  }
  function pressLevels(action, vertical, snd) {
    const c = S.choice, lv = c.levels;
    if (vertical) {
      if (!move({}, lv, 'sel', vertical, LEVELS.length)) return null;
      settings[lv.setting] = String(lv.sel);          // previewed at once
      applySettings();
      return snd('cursor');
    }
    if (action === 'enter') {                          // keep it; both panels close
      c.levels = null;
      A.levels.t = 0;
      closeChoice(false);
      return snd('enter');
    }
    if (action === 'back' || action === 'left') {
      settings[lv.setting] = lv.original;
      applySettings();
      c.levels = null;
      A.levels.t = 0;
      return snd('back');
    }
    return null;
  }

  function openOptions() {
    const item = currentItem();
    if (!hasOptions(item)) return false;
    const sortable = ['photo', 'music', 'video', 'game'].includes(cats[S.cat].id);
    const entries = (item.options || (item.open ? ['Start', 'Information'] : ['Information']))
      .map((label) => ({ label, group: 'main' }));
    
    const upper = sortable ? [{ label: 'Sort By', group: 'sort' }, { label: 'Group Content', group: 'sort' }] : [];
    const all = upper.concat(entries);
    const list = $('optionslist');
    list.textContent = '';
    let main = 0, top = 0;
    all.forEach((e, i) => {
      const node = el('opt', list, e.label);
      node.dataset.opt = i;
      node.style.top = (e.group === 'sort' ? K.options.sortY + 7 * 0 + (top++) * 18 : K.options.y + (main++) * K.options.step) + 'px';
      if (e.group === 'sort') el('chev', node);
      e.node = node;
    });
    S.options = { entries: all, sel: upper.length, item };
    if (A.options.v < 0.01) jump(A.optionsX, K.options.slide);
    A.options.t = 1;
    A.optionsX.t = 0;
    return true;
  }
  function closeOptions() { S.options = null; A.options.t = 0; A.optionsX.t = K.options.slideOut; }

  function openDialog(d) {
    S.dialog = { text: d.text, yes: d.yes, ok: !!d.ok, sel: 0 };
    A.dialog.t = 1;
    $('dialogtext').textContent = d.text;
    $('yes').textContent = d.ok ? 'OK' : 'Yes';
    $('no').style.display = d.ok ? 'none' : '';
    $('yes').style.left = (d.ok ? K.stage.w / 2 : K.dialog.yesX) + 'px';
  }
  function closeDialog() { S.dialog = null; A.dialog.t = 0; }

  function openScreen(o) {
    S.screen = o;
    A.screen.t = 1;
    // a message sits over the faint menu instead of replacing it
    message = !!o.message;
    $('screen').classList.toggle('message', message);
    $('screentitle').textContent = o.title;
    const body = $('screenbody');
    body.textContent = '';
    for (const line of o.body) el('line', body, line);
    const art = $('screenart');
    art.textContent = '';
    if (o.art) icon(o.art, 'glyph', art);
  }
  function closeScreen() { S.screen = null; A.screen.t = 0; }
  let message = false;      // the screen shown last was a message

  function powerOff() {
    S.off = true;
    closeDialog();
    $('off').classList.add('on');
  }
  function powerOn() {
    S.off = false;
    $('off').classList.remove('on');
  }

  function activate() {
    const item = currentItem();
    if (!item || !item.open) return false;
    const o = item.open;
    // a group opens like a folder; a message has its own sound
    window.Sound.play(o.type === 'submenu' ? 'category-open' : o.type === 'dialog' ? 'system-ok' : 'select');
    if (o.type === 'submenu') openSubmenu(item);
    else if (o.type === 'choice') openChoice(item);
    else if (o.type === 'dialog') openDialog(o);
    else if (o.type === 'screen') openScreen(o);
    else if (o.type === 'url') Menu.openUrl(o.href, o.sameTab);
    else if (o.type === 'run') o.run();
    return true;
  }

  // ---------- input ----------
  function move(follower, list, key, delta, count) {
    const next = clamp(list[key] + delta, 0, count - 1);
    if (next === list[key] || count === 0) return false;
    list[key] = next;
    follower.t = next;
    return true;
  }

  function press(action) {
    idleSince = 0;
    hintForced = false;
    if (S.off) { powerOn(); return 'on'; }
    const vertical = action === 'up' ? -1 : action === 'down' ? 1 : 0;
    const horizontal = action === 'left' ? -1 : action === 'right' ? 1 : 0;
    // what happened -> which sound
    const SOUNDS = { cursor: 'cursor', category: 'cursor', enter: 'select', back: 'back', options: 'option' };
    const snd = (name) => { window.Sound.play(SOUNDS[name]); return name; };

    if (S.screen) {
      if (action === 'back' || action === 'enter') { closeScreen(); return snd('back'); }
      return null;
    }
    if (S.dialog) {
      const d = S.dialog;
      if (horizontal && !d.ok) return move({}, d, 'sel', horizontal, 2) ? snd('cursor') : null;
      if (action === 'back') { closeDialog(); return snd('back'); }
      if (action === 'enter') {
        if (!d.ok && d.sel === 0 && d.yes === 'poweroff') { powerOff(); return snd('enter'); }
        if (!d.ok && d.sel === 0 && d.yes === 'restore') window.INSANITY.restore(CHOICES);
        closeDialog();
        return snd(d.sel === 0 ? 'enter' : 'back');
      }
      return null;
    }
    if (S.choice) {
      const c = S.choice;
      if (c.levels) return pressLevels(action, vertical, snd);
      const levels = c.options[c.sel].levels;            // Brightness
      if (levels && (action === 'enter' || action === 'right')) { openLevels(levels); return snd('enter'); }
      if (vertical) {
        if (!move(A.choicePos, c, 'sel', vertical, c.options.length)) return null;
        if (c.live) {                                     // live preview
          const value = c.options[c.sel].value;
          settings[c.setting] = value === undefined ? c.original : value;
          applySettings();
        }
        drawPreview();
        return snd('cursor');
      }
      if (action === 'enter') {
        const open = c.options[c.sel].open;               // Install, Wallpaper
        closeChoice(true);
        if (open) openScreen(open);
        return snd('enter');
      }
      if (action === 'back' || action === 'left') { closeChoice(false); return snd('back'); }
      return null;
    }
    if (S.options) {
      const o = S.options;
      if (vertical) return move({}, o, 'sel', vertical, o.entries.length) ? snd('cursor') : null;
      if (action === 'back' || action === 'options' || action === 'left') { closeOptions(); return snd('back'); }
      if (action === 'enter') {
        const label = o.entries[o.sel].label;
        const item = o.item;
        closeOptions();
        if (label === 'Open') { activate(); return 'enter'; }
        if (item.repo && label === item.repo.label) { snd('enter'); Menu.openUrl(item.repo.href, item.repo.sameTab); return 'enter'; }
        if (label === 'Start') { activate(); return 'enter'; }  // activate() has its own sound
        if (label === 'Information') openDialog({ ok: true, text: `${item.title}: ${item.subtitle || 'a simulated menu item.'}` });
        else if (label === 'Delete') openDialog({ ok: true, text: 'This item cannot be deleted.' });
        else openDialog({ ok: true, text: `${label} has nothing to change yet.` });
        window.Sound.play(label === 'Information' ? 'system-ok' : 'system-error');
        return 'enter';
      }
      return null;
    }

    const lv = level();
    if (vertical) {
      const moved = lv
        ? move(lv.pos, lv, 'sel', vertical, lv.items.length)
        : move(A.rows[S.cat], S.sel, S.cat, vertical, cats[S.cat].items.length);
      return moved ? snd('cursor') : null;
    }
    if (horizontal) {
      if (lv) {
        if (horizontal < 0) { closeSubmenu(); return snd('back'); }
        return null;
      }
      const next = clamp(S.cat + horizontal, 0, cats.length - 1);
      if (next === S.cat) return null;
      S.cat = next;
      A.cat.t = next;
      return snd('category');
    }
    if (action === 'enter') return activate() ? 'enter' : null;
    if (action === 'back') {
      if (lv) { closeSubmenu(); return snd('back'); }
      return null;
    }
    if (action === 'options') return openOptions() ? snd('options') : null;
    return null;
  }

  // ---------- pointer ----------
  // A first click selects, a click on the selection opens it.
  function click(target) {
    const hit = (sel) => target.closest(sel);
    if (S.off) return press('enter');
    if (S.screen) return press('back');
    if (S.dialog) {
      const b = hit('[data-btn]');
      if (b) { S.dialog.sel = +b.dataset.btn; return press('enter'); }
      if (hit('#dialoghintback')) return press('back');
      return null;
    }
    if (S.choice) {
      const lv = S.choice.levels;
      if (lv) {
        const to = hit('[data-level]');
        if (!to) return press('back');
        const i = +to.dataset.level;
        if (i === lv.sel) return press('enter');
        while (lv.sel !== i) press(i > lv.sel ? 'down' : 'up');
        return 'cursor';
      }
      const p = hit('[data-pick]');
      if (!p) return press('back');
      const i = +p.dataset.pick;
      if (i === S.choice.sel) return press('enter');
      while (S.choice.sel !== i) press(i > S.choice.sel ? 'down' : 'up');
      return 'cursor';
    }
    if (S.options) {
      const o = hit('[data-opt]');
      if (o) { S.options.sel = +o.dataset.opt; return press('enter'); }
      return press('back');
    }
    if (hit('#hint')) return press('options');
    const row = hit('.item');
    const lv = level();
    if (row) {
      const j = +row.dataset.item;
      if (lv) {
        if (+row.dataset.sub !== S.stack.length) return press('back');
        if (j === lv.sel) return press('enter');
        lv.sel = j; lv.pos.t = j; idleSince = 0;
        window.Sound.play('cursor');
        return 'cursor';
      }
      const i = +row.dataset.cat;
      if (row.dataset.sub !== undefined) return null;
      if (i === S.cat && j === S.sel[i]) return press('enter');
      if (i === S.cat) { S.sel[i] = j; A.rows[i].t = j; idleSince = 0; window.Sound.play('cursor'); return 'cursor'; }
      return null;
    }
    const cat = hit('.cat');
    if (cat && !lv) {
      const i = +cat.dataset.cat;
      if (i === S.cat) return null;
      S.cat = i; A.cat.t = i; idleSince = 0;
      window.Sound.play('cursor');
      return 'category';
    }
    if (hit('#backarrow')) return press('back');
    return null;
  }

  // ---------- layout ----------
  const catX = (i, pos) => {
    const d = i - pos;
    return K.cat.x + d * K.cat.step + clamp(d, -1, 1) * (K.cat.gap - K.cat.step);
  };
  function rowY(d, aboveY) {
    const I = K.item;
    if (d >= 1) return I.belowY + (d - 1) * I.step;
    if (d >= 0) return lerp(I.selY, I.belowY, d);
    if (d >= -1) return lerp(I.selY, aboveY, -d);
    return aboveY + (d + 1) * I.step;
  }
  function parentY(d) {
    const P = K.sub, y = K.item.selY;
    if (d >= 1) return y + P.parentBelow + (d - 1) * P.parentStep;
    if (d >= 0) return y + d * P.parentBelow;
    if (d >= -1) return y + d * P.parentAbove;
    return y - P.parentAbove + (d + 1) * P.parentStep;
  }

  function settingLabel(item) {
    if (item.value !== undefined) return item.value;
    const o = item.open;
    if (o && o.type === 'choice') {
      const hit = o.options.find((x) => x.value === settings[o.setting]);
      return hit ? hit.label : '';
    }
    return '';
  }

  // o: { x, pos, rel, vis, isSub, card }
  function drawColumn(nodes, o) {
    const I = K.item, P = K.sub;
    const opt = A.options.v, pick = A.choice.v;
    const rel = clamp(o.rel);                       // 0 current list, 1 parent list
    const fade = o.rel > 1 ? clamp(2 - o.rel) : o.rel < 0 ? clamp(1 + o.rel) : 1;
    nodes.forEach((n, j) => {
      const d = j - o.pos;
      const sel = clamp(1 - Math.abs(d));
      let y = rowY(d, o.isSub ? P.above1Y : I.aboveY);
      let x = o.x - P.shift * rel * sel - Math.max(0, o.rel - 1) * P.shift + Math.max(0, -o.rel) * 24;
      let visible = o.vis * fade;
      if (visible < 0.004 || y < -70 || y > 800) { alpha(n.root, 0); return; }
      visible *= window.INSANITY.under(y);
      const current = 1 - rel;
      if (arrival) visible *= d < 0 ? arrival.above : arrival.items;
      y -= K.options.liftAbove * opt * clamp(-d);      // rows above move up a little
      y = lerp(y, parentY(d), rel * (1 - sel));
      x = lerp(x, P.parentX, rel * (1 - sel));
      alpha(n.root, visible);
      place(n.root, x, y);
      style(n.root, 'zIndex', sel > 0.5 ? '2' : '1');

      const small = o.isSub ? P.iconSize : I.iconSize;
      const big = o.isSub ? P.selIconSize : I.selIconSize;
      let size = lerp(small, big, sel);
      size = lerp(size, lerp(I.iconSize * P.parentScale, big, sel), rel);
      size *= 1 + (K.options.selScale - 1) * opt * sel;
      let ia = lerp(I.iconAlpha, I.selIconAlpha, sel);
      ia = lerp(ia, lerp(P.parentAlpha, I.selIconAlpha, sel), rel);
      if (opt > 0) ia *= 1 - 0.35 * opt * (1 - sel);
      if (pick > 0) ia *= 1 - K.lists.otherRows * pick * (1 - sel) * current;
      const k = size / I.selIconSize;
      if (n.badge) {
        const bs = lerp(17.7, 40, sel);
        place(n.iconBox, lerp(4, 9, sel), lerp(3, 2, sel), k);
        place(n.badge, lerp(-16, -37, sel), lerp(-10, -26, sel), bs / 40);
        alpha(n.badge, ia);
      } else place(n.iconBox, 0, 0, k);
      alpha(n.iconBox, ia);
      if (n.marker) alpha(n.marker, sel * current * current);
      // text: the parent list keeps only its icons
      let text = clamp(1 - rel * 2.2);
      if (pick > 0) text *= lerp(1, sel * 0.55, pick);
      text *= 1 - opt * (1 - sel);                     // only the chosen row keeps its name
      if (o.card) text *= 1 - o.card;
      if (arrival && d >= 0) text *= arrival.names;
      // a wide picture pushes its title clear of the box while it is chosen
      const titleX = o.isSub ? P.titleX - K.item.x : lerp(I.titleX, n.item.thumb ? I.wideTitleX : I.titleX, sel) - I.x;
      const ta = lerp(I.alpha, 1, sel) * text * (1 - 0.45 * opt);
      place(n.title, titleX, 0);
      alpha(n.title, ta);
      place(n.glow, titleX, 0);
      alpha(n.glow, sel * sel * text * (1 - opt) * (1 - pick) * glowPulse);
      if (n.sub) {
        const always = n.item.alwaysSub ? I.alpha : 0;
        place(n.sub, titleX, I.subY - I.selY);
        alpha(n.sub, Math.max(sel * sel, always) * text * (1 - 0.45 * opt));
      }
      if (n.val) {
        const label = settingLabel(n.item);
        if (n.val.textContent !== label) n.val.textContent = label;
        place(n.val, P.valueX - K.item.x, 1);
        alpha(n.val, lerp(I.alpha, 1, sel) * text * (1 - pick));
      }
    });
  }

  let glowPulse = 1;
  let shownChoice = null; // the list last open, still drawn while it fades
  let arrival = null;     // while the menu arrives at start-up (see main.js)

  // the spinning arrows that stand in for the item icons while the menu arrives
  function drawSpinners() {
    const layer = $('spinners');
    const items = arrival && arrival.spin ? cats[S.cat].items : [];
    while (layer.children.length < items.length) icon('spinner', 'spin', layer);
    for (let j = 0; j < layer.children.length; j++) {
      const node = layer.children[j];
      const d = j - S.sel[S.cat];
      const show = j < items.length && !(d < 0 ? arrival.aboveOn : arrival.itemsOn);
      style(node, 'visibility', show ? 'visible' : 'hidden');
      if (!show) continue;
      const size = d === 0 ? 1 : K.item.iconSize / K.item.selIconSize;
      style(node, 'transform',
        `translate(${K.item.x}px, ${rowY(d, K.item.aboveY).toFixed(2)}px) scale(${size.toFixed(4)}) rotate(${arrival.angle.toFixed(1)}deg)`);
      style(node, 'opacity', String(K.boot.spinAlpha));
    }
  }

  function render(time) {
    const depth = A.depth.v;
    glowPulse = time === null ? 1 : 0.82 + 0.18 * Math.cos((time / K.item.glowPeriod) * Math.PI * 2);
    const O = K.options;
    const opt = A.options.v;

    // options menu: the rest of the menu eases back a little
    // (during the arrival the row zooms about the screen centre instead)
    const scale = arrival ? arrival.zoom : lerp(1, O.rowScale, opt);
    const cx = arrival ? K.stage.w / 2 : K.item.x, cy = arrival ? K.stage.h / 2 : K.item.selY;
    style(rowLayer, 'transform', `translate(${(cx * (1 - scale)).toFixed(2)}px, ${(cy * (1 - scale)).toFixed(2)}px) scale(${scale.toFixed(4)})`);

    catNodes.forEach((n, i) => {
      const d = i - A.cat.v;
      const near = clamp(1 - Math.abs(d));
      const mine = i === S.cat;
      let x = catX(i, A.cat.v) - K.sub.shift * clamp(depth);
      let a = lerp(K.cat.alpha, K.cat.selAlpha, near);
      if (depth > 0) a *= mine ? clamp(2 - depth) : clamp(1 - depth * 1.15);
      a *= 1 - 0.45 * opt * (1 - near);
      if (x < -200 - stageSlack || x > 1480 + stageSlack) { alpha(n.root, 0); return; }
      alpha(n.root, 1);
      place(n.root, x, 0);
      place(n.box, 0, lerp(K.cat.y, K.cat.selY, near), lerp(K.cat.smallScale, 1, near));
      alpha(n.box, a * (arrival ? arrival.row : 1));
      place(n.label, 0, K.cat.labelY);
      alpha(n.label, near * near * clamp(1 - depth * 1.4) * (1 - opt) * (arrival ? arrival.label : 1));
    });

    let promo = 0;
    columns.forEach((nodes, i) => {
      const vis = clamp(1 - Math.abs(i - A.cat.v));
      if (vis < 0.004) { for (const n of nodes) alpha(n.root, 0); return; }
      let card = 0;
      nodes.forEach((n, j) => {
        if (n.item.card) card = Math.max(card, clamp(1 - Math.abs(j - A.rows[i].v)));
      });
      if (card > 0) promo = Math.max(promo, card * vis * clamp(1 - depth));
      drawColumn(nodes, { x: catX(i, A.cat.v), pos: A.rows[i].v, rel: depth, vis, card });
    });

    subColumns.forEach((lv, k) => {
      const rel = depth - (k + 1);
      if (rel <= -1) { for (const n of lv.nodes) alpha(n.root, 0); return; }
      drawColumn(lv.nodes, { x: K.item.x, pos: lv.pos.v, rel, vis: 1, isSub: true });
    });
    // forget closed columns once they have faded
    while (subColumns.length > S.stack.length && depth <= subColumns.length - 1 + 0.001) {
      subColumns.pop().root.remove();
    }

    // promo panel
    alpha($('card'), promo * (1 - opt));
    alpha($('promo'), promo);
    alpha($('backarrow'), clamp(depth * 1.3 - 0.3) );

    // options panel
    alpha($('options'), opt);
    document.body.classList.toggle('picking', !!(S.choice || S.options));
    document.body.classList.toggle('levels', !!(S.choice && S.choice.levels));
    style($('options'), 'transform', `translateX(${A.optionsX.v.toFixed(2)}px)`);
    alpha($('band'), opt);
    if (S.options) {
      S.options.entries.forEach((e, i) => e.node.classList.toggle('on', i === S.options.sel));
    }

    // choice list; it slides left to make room for the second panel
    const c = A.choice.v, levels = A.levels.v;
    const second = S.choice && S.choice.levels;
    alpha($('choice'), c);
    style($('choice'), 'transform', `translateX(${(A.choiceX.v - K.lists.levels.shift * levels).toFixed(2)}px)`);
    alpha($('choice2'), levels * c);
    style($('choice2'), 'transform', `translateX(${(A.choiceX.v + K.choice.slide * (1 - levels)).toFixed(2)}px)`);
    const rows = $('levellist').children;
    for (let i = 0; i < rows.length; i++) rows[i].classList.toggle('on', !!second && i === second.sel);
    const picks = $('choicelist').children;
    const shown = S.choice || shownChoice;
    if (S.choice) shownChoice = S.choice;
    const scroll = window.INSANITY.scroll(shown, A.choicePos.v);
    for (let i = 0; i < picks.length; i++) {
      // fixed rows where they were measured; other lists scroll under the choice
      const at = shown && shown.options[i] && shown.options[i].y;
      style(picks[i], 'top', (at ? at - scroll : K.choice.y + (i - A.choicePos.v) * K.choice.step).toFixed(2) + 'px');
      picks[i].classList.toggle('on', !!shown && i === shown.sel && !second);
      const more = picks[i].querySelector('.more');
      if (more) more.classList.toggle('back', !!second);
    }
    alpha($('preview'), c);

    // a panel that is fading out must not swallow the next click or tap
    for (const [id, open] of [['dialog', S.dialog], ['screen', S.screen], ['choice', S.choice], ['choice2', second], ['options', S.options]]) {
      const node = $(id);
      node.classList.toggle('closing', !open);
    }

    // dialog and placeholder screens replace the menu; a message only fades it
    const cover = Math.max(A.dialog.v, message ? 0 : A.screen.v);
    alpha(menuLayer, (1 - cover) * (message ? 1 - 0.9 * A.screen.v : 1));
    alpha($('dialog'), A.dialog.v);
    alpha($('screen'), A.screen.v);
    if (S.dialog) {
      $('yes').classList.toggle('on', S.dialog.sel === 0);
      $('no').classList.toggle('on', S.dialog.sel === 1);
    }
    alpha($('clockbox'), (1 - Math.max(opt, c, cover)) * (arrival ? arrival.clock : 1));
    drawSpinners();
  }

  let stageSlack = 0;

  function tick(dt) {
    for (const f of followers) {
      if (f.v === f.t) continue;
      f.v = f.t + (f.v - f.t) * Math.pow(f.ratio, dt * 60);
      if (Math.abs(f.t - f.v) < K.ease.snap) f.v = f.t;
    }
    idleSince += dt * 1000;
  }

  const hintVisible = () => hintForced ||
    (!overlayOpen() && hasOptions(currentItem()) && idleSince > K.hint.delay && idleSince < K.hint.delay + K.hint.hold);

  // jump straight to a selection (used by the URL test hooks)
  function goto(cat, item) {
    S.cat = clamp(cat, 0, cats.length - 1);
    jump(A.cat, S.cat);
    if (item !== null && item !== undefined && cats[S.cat].items.length) {
      S.sel[S.cat] = clamp(item, 0, cats[S.cat].items.length - 1);
      jump(A.rows[S.cat], S.sel[S.cat]);
    }
  }
  function settle() {
    for (const f of followers) f.v = f.t;
  }

  const Menu = {
    S, A, settings, loadSettings, applySettings, saveSettings, build, press, click, tick, render, goto, settle,
    currentItem, hintVisible, openDialog, openOptions, openChoice, openSubmenu,
    messageScreen: () => message,
    forceHint: () => { hintForced = true; },
    setArrival: (a) => { arrival = a; },
    setIdle: (ms) => { idleSince = ms; },
    setSlack: (v) => { stageSlack = v; },
    powerOn,
    openUrl: (href, sameTab) => window.INSANITY.go(href, sameTab),
    powerOff, busy: () => !!overlayOpen()
  };
  return Menu;
})();
