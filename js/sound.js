// Menu sounds, made by sounds-made.js, or as plain tones from manifest.js if that
// fails. Everything is prepared once at load, then played as it is.
window.Sound = (function () {
  const RATE = 48000;
  const buffers = {};
  let ctx = null;
  let enabled = true;
  let boot = null;          // { name, source, gain } while the start-up runs

  function context() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { return null; }
    }
    return ctx;
  }

  // Browsers only allow audio after a key press or click.
  function unlock() {
    const c = context();
    if (c && c.state !== 'running') c.resume().catch(() => {});
  }

  // ---------- preparing ----------
  // A stand-in: a few sine tones following the loudness curve of the original.
  function synth({ sec, step, peak, tones, level, gain = 1 }) {
    const n = Math.round(sec * RATE);
    const buffer = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: RATE });
    const out = buffer.getChannelData(0);
    const norm = Math.sqrt(tones.reduce((sum, [, a]) => sum + a * a / 2, 0));
    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      const at = Math.max(0, t / step - 0.5), k = Math.floor(at);
      const here = level[Math.min(k, level.length - 1)] || 0, next = level[Math.min(k + 1, level.length - 1)] || 0;
      let v = 0;
      for (const [freq, amp] of tones) v += amp * Math.sin(2 * Math.PI * freq * t);
      out[i] = v * gain / norm * (here + (next - here) * (at - k)) * Math.min(1, t / 0.0005, (sec - t) / 0.002);
    }
    // the short sounds start with a sharp tick that reaches their full level
    if (sec < 2) for (let i = 0; i < 4; i++) out[i] = peak * Math.cos(2 * Math.PI * tones[0][0] * i / RATE);
    return buffer;
  }

  async function prepare() {
    let later = 'startup';
    try { if (JSON.parse(localStorage.getItem('insanityxmb.settings')).startup === 'later') later = 'startup-original'; } catch (e) { /* the default */ }
    const load = async ([name, recipe]) => {
      try { buffers[name] = await window.MadeSounds.render(name); return; } catch (e) { /* use the plain tones */ }
      if (window.AudioBuffer) buffers[name] = synth(recipe);
    };
    const all = Object.entries(window.ASSETS.sounds);
    await Promise.all(all.filter(([name]) => name !== later).map(load));
    load(all.find(([name]) => name === later));
  }

  const ready = prepare().catch(() => {});

  // ---------- playing ----------
  // True if the browser will let a sound be heard now. A gamepad press alone does
  // not count, and queued sounds would otherwise all play at once later.
  const audible = () => ctx && (ctx.state === 'running' || !!(navigator.userActivation && navigator.userActivation.hasBeenActive));

  function start(name, when = 0, offset = 0) {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffers[name];
    source.connect(gain).connect(ctx.destination);
    source.start(ctx.currentTime + when, offset);
    return { source, gain };
  }

  // Each call has its own source, so fast repeats never cut each other off.
  function play(name) {
    if (!enabled || !buffers[name] || !audible()) return;
    start(name);
  }

  // ---------- may it be heard? ----------
  // Resolves true if the browser is holding audio back until a key or click.
  function blocked() {
    const c = context();
    if (!c || c.state === 'running') return Promise.resolve(false);
    if (navigator.getAutoplayPolicy) return Promise.resolve(navigator.getAutoplayPolicy('audiocontext') !== 'allowed');
    // elsewhere: ask it to start, and see whether it does
    return new Promise((done) => {
      c.resume().then(() => done(false), () => done(true));
      setTimeout(() => done(c.state !== 'running'), 300);
    });
  }
  // Resolves once audio is really running.
  function running() {
    return new Promise((done) => {
      const c = context();
      if (!c) return done();
      const check = () => { if (c.state === 'running') { c.removeEventListener('statechange', check); done(); } };
      c.addEventListener('statechange', check);
      check();
    });
  }

  // ---------- start-up ----------
  function startBoot(name) {
    boot = { name };
    unlock();
  }
  // Called every frame of the start-up with its time in seconds, so the sound
  // stays in step even if it could only begin late.
  function bootTick(time) {
    if (!boot || boot.source || !enabled || !buffers[boot.name] || !ctx || ctx.state !== 'running') return;
    let offset = time - window.K.boot.sound[boot.name];
    if (offset >= buffers[boot.name].duration) { boot = null; return; }
    if (offset > 0 && offset < 0.3) offset = 0;
    Object.assign(boot, start(boot.name, Math.max(0, -offset), Math.max(0, offset)));
  }
  // Skipped: fade over 30 ms so it stops without a click.
  function stopBoot() {
    if (boot && boot.source) {
      const now = ctx.currentTime;
      boot.gain.gain.setValueAtTime(1, now);
      boot.gain.gain.linearRampToValueAtTime(0, now + 0.03);
      boot.source.stop(now + 0.04);
    }
    boot = null;
  }

  return {
    context, unlock, play, startBoot, bootTick, stopBoot, ready, blocked, running,
    setEnabled: (v) => { enabled = v; if (!v) stopBoot(); },
    loaded: () => Object.fromEntries(Object.entries(buffers).map(([k, b]) => [k, +b.duration.toFixed(3)]))
  };
})();
