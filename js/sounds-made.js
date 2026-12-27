// The menu's sounds, made from scratch when the page loads. Nothing here is a
// recording. The short ones follow the measured pitch, length and loudness of the
// console's; the two start-up pieces are original music in the same mood.
window.MadeSounds = (function () {
  const RATE = 48000, TAU = Math.PI * 2;
  // a value along [time, value] points, straight lines between them
  const curve = (points) => (t) => {
    if (t <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++) {
      const [t1, v1] = points[i], [t0, v0] = points[i - 1];
      if (t < t1) return v0 + (v1 - v0) * (t - t0) / (t1 - t0);
    }
    return points[points.length - 1][1];
  };
  const make = (sec, f) => Float32Array.from({ length: Math.round(sec * RATE) }, (_, i) => f(i / RATE));
  function random(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

  // A tick made of short high ringing, and a faint high tone under it.
  const RINGS = [[1900, 0.3], [2860, 0.4], [4870, 0.55], [6240, 0.7], [6840, 0.9], [7460, 0.8], [8660, 1], [8900, 0.7], [10300, 0.5], [12500, 0.75], [13100, 0.4]];
  const TONE = curve([[0.0008, 0], [0.0014, 0.0068], [0.012, 0.0062], [0.018, 0.0068], [0.022, 0.0048], [0.027, 0.0013], [0.032, 0.0004], [0.039, 0]]);
  function click(pitch, peak, tone) {   // peak: the loudest point of the tick
    const rnd = random(11), rings = RINGS.map(([f, a]) => [f * pitch, a, rnd() * 0.9]);
    const tick = make(0.04, (t) => {
      const s = t - 0.00152;
      const env = s < 0 ? Math.max(0, 1 + s / 0.0008) ** 2 : (0.8 * Math.exp(-s / 0.0013) + 0.2 * Math.exp(-s / 0.005));
      return env && rings.reduce((sum, [f, a, ph]) => sum + a * Math.cos(TAU * f * s + ph), 0) * env;
    });
    const top = tick.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    return tick.map((v, i) => v / top * peak + tone * TONE(i / RATE) * Math.sin(TAU * 6840 * pitch * i / RATE));
  }
  // one held tone that is cut off
  const OK = curve([[0.0006, 0], [0.0011, 0.0265], [0.003, 0.0222], [0.02, 0.0215], [0.036, 0.0180], [0.061, 0.0128], [0.064, 0.0115], [0.0665, 0.0007], [0.1, 0.0003], [0.18, 0.0001], [0.3, 0]]);
  // a low beep with its echoes from a hall
  const ERROR = curve([[0.0112, 0], [0.018, 0.006], [0.027, 0.036], [0.036, 0.0705], [0.042, 0.066], [0.05, 0.038], [0.06, 0.02], [0.072, 0.0125], [0.082, 0.0105], [0.096, 0.005], [0.112, 0.002], [0.13, 0.0008],
    [0.16, 0.0011], [0.172, 0.003], [0.186, 0.0010], [0.215, 0.0038], [0.235, 0.0028], [0.255, 0.0036], [0.272, 0.0017], [0.29, 0.0041], [0.308, 0.0007], [0.335, 0.0027],
    [0.36, 0.0005], [0.415, 0.0009], [0.45, 0.0004], [0.48, 0.0006], [0.51, 0.0001], [0.8, 0]]);
  const SHORT = {
    cursor: () => click(1, 0.094, 1),
    back: () => click(0.944, 0.047, 0.72),       // a semitone lower and quieter
    'system-ok': () => make(0.302, (t) => OK(t) * Math.sin(TAU * 3134 * (t - 0.0006))),
    'system-error': () => make(0.802, (t) => ERROR(t) * (Math.sin(TAU * 1045 * t) + 0.012 * Math.sin(TAU * 3137 * t)))
  };
  SHORT.select = SHORT.option = SHORT['category-open'] = SHORT.cursor;

  // ---------- start-up: soft strings swelling through two chords ----------
  // [enters, chord as MIDI notes, level]; loud: loudness every half second
  const MUSIC = {
    'startup-original': { sec: 9.024, gone: 7.4, bright: 2600,
      strings: [[0, [41, 48], 0.8], [0.9, [55, 60], 0.7], [1.9, [64, 67, 71], 0.6], [3.1, [36, 43, 74, 76], 0.6]],
      bells: [],
      loud: [3, 4, 6, 8, 15, 32, 35, 42, 40, 41, 37, 28, 22, 18, 12, 8, 3, 0.4, 0] },
    startup: { sec: 10.016, gone: 7.6, bright: 1700,
      strings: [[0.6, [46, 53], 0.8], [1.6, [57, 62], 0.7], [3.9, [43, 50, 65, 69], 0.8]],
      bells: [[4, 81], [4.12, 86], [4.3, 93]],
      loud: [0, 0.5, 2.5, 7, 13, 18, 22, 24, 34, 45, 24, 15, 14, 15, 12, 6, 2, 0.5, 0.1, 0, 0] }
  };
  async function music({ sec, gone, bright, strings, bells, loud }) {
    const c = new OfflineAudioContext(2, Math.round(sec * RATE), RATE), rnd = random(23);
    const hz = (n) => 440 * 2 ** ((n - 69) / 12);
    const hall = c.createConvolver(), ir = c.createBuffer(2, 1.5 * RATE, RATE);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let soft = 0;
      for (let i = 0; i < d.length; i++) { soft += ((rnd() * 2 - 1) - soft) * 0.35; d[i] = soft * Math.exp(-i / RATE / 0.4); }
    }
    hall.buffer = ir;
    const mix = c.createGain(), wet = c.createGain();
    wet.gain.value = 0.9;
    mix.connect(c.destination); mix.connect(hall).connect(wet).connect(c.destination);
    for (const [at, notes, level] of strings) for (const side of [-1, 1]) {
      const f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner();
      f.type = 'lowpass'; f.Q.value = 0.3;
      f.frequency.setValueAtTime(bright * 0.3, at); f.frequency.linearRampToValueAtTime(bright, at + 2.4); f.frequency.linearRampToValueAtTime(bright * 0.35, gone);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level * 0.06, at + 1.5);
      g.gain.setValueAtTime(level * 0.06, gone - 2); g.gain.linearRampToValueAtTime(0, gone);
      p.pan.value = side * 0.6;
      f.connect(g).connect(p).connect(mix);
      for (const n of notes) {
        const o = c.createOscillator();
        o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = side * 6 + (rnd() - 0.5) * 5;
        o.connect(f); o.start(at); o.stop(gone);
      }
    }
    for (const [at, n] of bells) for (const [ratio, a, fade] of [[1, 0.05, 1.3], [2.76, 0.012, 0.5], [5.4, 0.005, 0.2]]) {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = Math.min(16000, hz(n) * ratio);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(a, at + 0.006); g.gain.setTargetAtTime(0, at + 0.006, fade / 3);
      o.connect(g).connect(mix); o.start(at); o.stop(Math.min(sec, at + fade * 3));
    }
    const out = await c.startRendering();
    // then it is held to its loudness curve
    const step = RATE / 2, k = [], L = out.getChannelData(0), R = out.getChannelData(1);
    for (let b = 0; b * step < L.length; b++) {
      let e = 0, m = 0;
      for (let i = b * step; i < Math.min(L.length, (b + 1) * step); i++, m++) e += (L[i] ** 2 + R[i] ** 2) / 2;
      k.push([(b + 0.5) / 2, Math.min(6, (loud[b] || 0) / 1000 / (Math.sqrt(e / m) + 1e-4))]);
    }
    k.unshift([0, 0]); k.push([sec, 0]);
    const gain = curve(k);
    for (let i = 0; i < L.length; i++) { const v = gain(i / RATE); L[i] *= v; R[i] *= v; }
    return out;
  }

  async function render(name) {
    if (MUSIC[name]) return music(MUSIC[name]);
    const data = SHORT[name](), buffer = new AudioBuffer({ length: data.length, numberOfChannels: 1, sampleRate: RATE });
    buffer.copyToChannel(data, 0);
    return buffer;
  }
  return { render, short: SHORT };
})();
