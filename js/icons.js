// Shaded icons are costly to redraw while they grow and shrink, so each one is
// rendered once into a canvas at the size it is shown and the canvas is moved
// instead. Until a canvas is ready the SVG itself is on screen.
window.Icons = (function () {
  const SPREAD = 1.5; // canvas is this much wider than the icon box, so parts that stick out are kept
  const BOX = { cbox: 80, ibox: 86, badge: 40 }; // icon box sizes, as in style.css
  const pictures = new Map();
  let wanted = 0;

  function picture(markup, px) {
    const key = px + markup;
    if (!pictures.has(key)) {
      const defs = document.querySelector('body > svg defs').innerHTML;
      const margin = (SPREAD - 1) * 50;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" ` +
        `viewBox="${-margin} ${-margin} ${100 * SPREAD} ${100 * SPREAD}"><defs>${defs}</defs>${markup}</svg>`;
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      pictures.set(key, img.decode().then(() => img));
    }
    return pictures.get(key);
  }

  // The icons take on the chosen colour: the shared gradients and shading in
  // index.html are recoloured, then the canvases are drawn again. `tone` is the
  // body colour, or null for the colours as drawn (square 8's blue).
  let drawn = null, shown = null, baked = null, version = 0;
  const lum = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
  const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  function tint(tone) {
    const key = tone ? tone.join() : '';
    if (key === shown || (shown === null && !key)) return;
    shown = key;
    if (!drawn) {
      drawn = [...document.querySelectorAll('#gloss stop, #slate stop, #pale stop, #ink stop, #soft feFlood, #softsmall feFlood, #shine stop:last-child')]
        .map((node) => {
          const attr = node.nodeName === 'stop' ? 'stop-color' : 'flood-color';
          return { node, attr, was: node.getAttribute(attr), dark: !!node.closest('filter, #shine, #ink') };
        });
    }
    const avg = tone && (tone[0] + tone[1] + tone[2]) / 3;
    for (const d of drawn) {
      let value = d.was;
      if (tone) {
        const old = lum(parse(d.was));
        // shading keeps its darkness and leans further towards the colour
        const to = d.dark ? tone.map((c) => old + (c - avg) * 2.2) : tone.map((c) => c * old / lum([211, 230, 240]));
        value = `rgb(${to.map((c) => Math.round(Math.max(0, Math.min(255, c)))).join(',')})`;
      }
      d.node.setAttribute(d.attr, value);
    }
    version++;
    pictures.clear();
    if (baked) bake(baked, wanted);
  }

  // scale: screen pixels per stage pixel
  function bake(root, scale) {
    if (scale !== wanted) { pictures.clear(); wanted = scale; }
    baked = root;
    const mine = version;
    for (const node of root.querySelectorAll('.cbox > .glyph, .ibox > .glyph, .badge > .glyph')) {
      const holder = node.parentNode;
      const markup = node._markup || node.innerHTML;
      if (!markup.includes('filter="url(#')) continue;
      const size = BOX[['cbox', 'ibox', 'badge'].find((c) => holder.classList.contains(c))];
      const px = Math.min(640, Math.ceil(size * SPREAD * scale));
      picture(markup, px).then((img) => {
        if (scale !== wanted || mine !== version) return; // the window or colour changed again meanwhile
        const old = holder.querySelector(':scope > .glyph');
        if ((old._markup || old.innerHTML) !== markup) return; // a theme replaced it meanwhile
        const canvas = old instanceof HTMLCanvasElement ? old : document.createElement('canvas');
        canvas.width = canvas.height = px;
        canvas.getContext('2d').drawImage(img, 0, 0, px, px);
        canvas.setAttribute('class', 'glyph');
        canvas._markup = markup;
        if (old.dataset.icon) canvas.dataset.icon = old.dataset.icon;
        if (canvas !== old) old.replaceWith(canvas);
      }).catch(() => { /* keep the SVG */ });
    }
  }

  return { bake, tint };
})();
