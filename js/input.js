// Keyboard, gamepad, mouse and touch. Everything becomes the same actions, and
// held directions repeat with one set of timings.
window.Input = (function () {
  const R = window.K.repeat;
  const DIRS = ['up', 'down', 'left', 'right'];
  const KEYS = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    Enter: 'enter', Space: 'enter', NumpadEnter: 'enter', Escape: 'back', Backspace: 'back', KeyT: 'options'
  };
  let send = () => {};
  let skip = () => false;       // returns true when a press was used to skip boot
  const held = new Map();       // source -> { action, wait }

  const interval = (action) => (action === 'left' || action === 'right' ? R.category : R.item);

  function down(source, action) {
    if (held.has(source)) return;
    held.set(source, { action, wait: R.delay });
    window.Sound.unlock();
    // a press spent on the start-up must not repeat into the menu while held
    const kind = source.startsWith('pad') ? 'pad' : source === 'key:back' ? 'other' : 'key';
    if (skip(kind)) { held.set(source, { action: null, wait: 0 }); return; }
    send(action);
  }
  const up = (source) => held.delete(source);

  // Called once per frame.
  function tick(dt) {
    pollPads();
    for (const h of held.values()) {
      if (!DIRS.includes(h.action)) continue;
      h.wait -= dt * 1000;
      if (h.wait <= 0.5) {
        send(h.action);
        h.wait += interval(h.action);
        if (h.wait <= 0) h.wait = interval(h.action);   // never burst after a stall
      }
    }
  }

  const BUTTONS = { 12: 'up', 13: 'down', 14: 'left', 15: 'right', 0: 'enter', 1: 'back', 3: 'options' };
  const padState = new Set();
  function pollPads() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const now = new Set();
    for (const pad of pads) {
      if (!pad) continue;
      for (const b in BUTTONS) if (pad.buttons[b] && pad.buttons[b].pressed) now.add(`pad:${BUTTONS[b]}`);
      const x = pad.axes[0] || 0, y = pad.axes[1] || 0;
      if (Math.max(Math.abs(x), Math.abs(y)) > R.stick) {
        now.add('pad:' + (Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down')));
      }
    }
    for (const key of now) if (!padState.has(key)) down(key, key.slice(4));
    for (const key of padState) if (!now.has(key)) up(key);
    padState.clear();
    for (const key of now) padState.add(key);
  }

  function init(opts) {
    send = opts.send;
    skip = opts.skip;

    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const action = KEYS[e.code] || KEYS[e.key];
      if (!action) {
        if (!e.repeat) { window.Sound.unlock(); skip(/^(Shift|Control|Alt|Meta|F\d+$)/.test(e.key) ? 'other' : 'key'); }
        return;
      }
      e.preventDefault();
      if (!e.repeat) down('key:' + action, action);     // our own repeat timing
    });
    addEventListener('keyup', (e) => {
      window.Sound.unlock();
      const action = KEYS[e.code] || KEYS[e.key];
      if (action) up('key:' + action);
    });
    addEventListener('blur', () => held.clear());

    // mouse and touch
    // spent: this press went to the start-up, so its click must do nothing more
    let touch = null, swiped = false, spent = false;
    addEventListener('pointerdown', (e) => {
      window.Sound.unlock();
      spent = skip('click');
      if (spent) return;
      touch = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY };
      swiped = false;
    });
    addEventListener('pointermove', (e) => {
      if (!touch) return;
      const unit = 70 * Math.min(1, window.innerWidth / 800);
      const dx = e.clientX - touch.x, dy = e.clientY - touch.y;
      if (Math.abs(dx) < unit && Math.abs(dy) < unit * 0.8) return;
      // the menu follows the finger: swiping left moves to the next category
      if (Math.abs(dx) > Math.abs(dy)) send(dx < 0 ? 'right' : 'left');
      else send(dy < 0 ? 'down' : 'up');
      touch = { x: e.clientX, y: e.clientY };
      swiped = true;
    });
    addEventListener('pointerup', () => { window.Sound.unlock(); touch = null; });   // a touch unlocks audio on release
    addEventListener('pointercancel', () => { touch = null; });
    addEventListener('click', (e) => {
      if (swiped) { swiped = false; return; }
      if (spent) { spent = false; return; }
      window.Menu.click(e.target);
    });
    addEventListener('contextmenu', (e) => { e.preventDefault(); if (!spent && !skip('click')) send('options'); });

    let lastTap = 0;
    const zoomed = () => !!window.visualViewport && visualViewport.scale > 1.01;
    addEventListener('touchend', (e) => {
      const quick = e.timeStamp - lastTap < 500;
      lastTap = e.timeStamp;
      if (!quick || zoomed() || !e.cancelable) return;
      e.preventDefault();
      const t = e.changedTouches[0];
      if (e.touches.length || swiped) return;
      e.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: t.clientX, clientY: t.clientY }));
    }, { passive: false });
    addEventListener('gesturestart', (e) => { if (!zoomed()) e.preventDefault(); }, { passive: false });
    if (window.visualViewport) visualViewport.addEventListener('resize', () => document.documentElement.classList.toggle('zoomed', zoomed()));

    let wheel = 0;
    addEventListener('wheel', (e) => {
      e.preventDefault();
      if (skip('other')) return;
      const horizontal = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = (horizontal ? (e.deltaX || e.deltaY) : e.deltaY) * (e.deltaMode === 1 ? 40 : 1);
      if (Math.sign(delta) !== Math.sign(wheel)) wheel = 0;
      wheel += delta;
      while (Math.abs(wheel) >= 60) {
        send(horizontal ? (wheel > 0 ? 'right' : 'left') : (wheel > 0 ? 'down' : 'up'));
        wheel -= Math.sign(wheel) * 100;
        if (Math.abs(wheel) < 60) wheel = 0;
      }
    }, { passive: false });
  }

  return { init, tick, down, up };
})();
