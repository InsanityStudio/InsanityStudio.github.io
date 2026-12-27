// Every measured number lives here. All positions are on the 1280x720 stage.
// "stills/x" and "frames/y" name the file in captures/ the number was read from.
// "assumed" marks a choice the captures do not settle.
window.K = {
  stage: { w: 1280, h: 720 },
  font: { weight: 325 }, // stroke thickness; stills/item-first.png, dialog.png (text strokes)

  ease: {
    // Share of the remaining distance that is left after 1/60 s.
    move: 0.755,      // frames/category-single, frames/item-single, frames/submenu (same curve in all three)
    panel: 0.82,      // frames/options 79-96 (side panel edge)
    overlay: 0.82,    // frames/dialog 69-81 and 427-445 (menu fade out and back)
    snap: 0.0008      // below this remainder a value jumps to its target (assumed)
  },

  repeat: {
    delay: 300,       // ms; frames/category-hold 404->422, frames/item-hold 69->88 (18-20 frames)
    category: 50,     // ms; frames/category-hold 431-440 (3 frames per step)
    item: 66.7,       // ms; frames/item-hold 421-473 (4 frames per step)
    stick: 0.5        // left stick dead zone (assumed)
  },

  cat: {
    x: 376.67,        // selected category centre; stills/cat-*.png
    step: 133.33,     // spacing between unselected neighbours; stills/cat-settings.png
    gap: 140,         // spacing either side of the selected one; stills/cat-settings.png
    y: 193.5,         // unselected icon centre; stills/cat-settings.png
    selY: 187,        // selected icon centre; stills/cat-*.png
    size: 80,         // selected icon box; stills/cat-*.png (65-80 px of drawing)
    smallScale: 0.7,  // unselected / selected size; stills/cat-photo.png vs cat-settings.png
    alpha: 0.67,      // unselected icon opacity; stills/cat-settings.png
    selAlpha: 0.86,   // selected icon opacity; stills/cat-settings.png
    labelY: 234.5,    // label centre; stills/cat-*.png
    labelSize: 15.7   // px; stills/cat-settings.png (label width 56)
  },

  item: {
    x: 376.67,        // icon column centre; stills/item-first.png
    selY: 337,        // selected row centre; stills/item-middle.png
    belowY: 453.5,    // first row under the selected one; stills/item-first.png
    aboveY: 80,       // first row above (over the category row); stills/item-middle.png
    step: 53.33,      // row spacing; stills/item-first.png
    iconSize: 36,     // unselected icon box, 0.42 of selected; stills/item-first.png vs item-middle.png
    selIconSize: 86,  // selected icon box; stills/item-middle.png, cat-users.png
    titleX: 454,      // stills/item-middle.png
    wideTitleX: 507,  // selected title beside a wide game picture; stills/cat-game.png
    titleSize: 23.8,  // px, same selected or not; stills/item-first.png (title widths and cap height)
    subSize: 13.7,    // px; stills/item-last.png (subtitle width)
    subY: 356.5,      // subtitle centre; stills/item-middle.png
    alpha: 0.5,       // unselected title opacity; stills/item-first.png
    iconAlpha: 0.91,  // unselected icon opacity; stills/cat-users.png, item-first.png
    selIconAlpha: 0.8, // selected icon opacity; stills/item-middle.png, cat-users.png
    glowPeriod: 2.2   // s, title glow pulse (assumed)
  },

  sub: {
    shift: 173.33,    // how far the menu slides left; frames/submenu 111-132
    parentX: 306,     // other rows of the parent list; stills/submenu.png
    parentAbove: 240, // first parent row above: centre = selY - 240; stills/submenu.png
    parentBelow: 104, // first parent row below: centre = selY + 104; stills/submenu.png
    parentStep: 50,   // stills/submenu.png
    parentScale: 0.93, // parent-list icons; stills/submenu.png
    parentAlpha: 0.36,
    arrowX: 295, arrowY: 336.5, // back marker; stills/submenu.png
    titleX: 417,      // stills/submenu.png
    valueX: 866.5,    // stills/submenu.png
    valueSize: 14,  // px; stills/submenu-font.png (value width 48)
    iconSize: 13,     // unselected row badge; stills/submenu.png
    selIconSize: 28,  // selected row badge; stills/submenu.png
    above1Y: 220      // first child row above the selected one; stills/submenu.png
  },

  choice: {
    x: 884,           // panel left edge; stills/choice-list.png
    textX: 893,       // stills/choice-list.png
    y: 338,           // row of the highlighted choice; stills/choice-list.png
    step: 27,         // stills/choice-list.png
    size: 18,       // px; stills/choice-list.png (widths of the three choices)
    slide: 60,        // px travelled while appearing; frames/submenu 495-508
    slideOut: 37      // px drifted while closing; frames/options 414-424
  },

  // The Theme Settings lists do not scroll: each row has a fixed height (row
  // centres; stills/theme/list-*.png and colour-*.png, same in the clip).
  lists: {
    otherRows: 0.6,   // how much the other rows' icons dim while a list is open
    colour: { original: 125, first: 150, step: 26.67, size: 19 },
    theme: { install: 180, original: 340, classic: 367, third: 394 },
    background: { brightness: 260, arrowX: 1193.5, original: 367, classic: 393, wallpaper: 420,
      theme: 447 },   // assumed: a row for the third theme's wallpaper while it is in use
    // stills/theme-applied/brightness-*: the list moves this far left and a
    // second panel opens with Normal, -1 .. -5 level with Brightness
    levels: { shift: 324, y: 260, step: 26.67 },
    font: { original: 338, rounded: 365, pop: 392 },
    preview: { x: 546, y: 427, w: 320, h: 180 } // stills/theme/list-theme.png
  },

  options: {
    x: 881,           // panel left edge; stills/options.png
    textX: 890,       // stills/options.png
    y: 367,           // first entry centre; frames/options 100
    step: 26.67,      // frames/options 100
    size: 18.4,       // px; stills/options.png (entry width 91)
    sortY: 310,       // upper group (sort/group); frames/options 100
    slide: 90,        // px travelled while appearing; frames/options 79-96
    slideOut: 37,     // px drifted while closing; frames/options 414-424
    selScale: 1.22,   // selected item grows; stills/options.png (avatar 76 -> 94 px)
    rowScale: 0.96,   // rest of the menu shrinks slightly; stills/options.png
    liftAbove: 13,    // px the rows above the selected one move up; stills/options.png
    bandY: 256, bandH: 162, bandX: 285, // darker strip; stills/options.png
    blur: 4           // px, background blur (assumed from stills/options.png)
  },

  dialog: {
    lineTop: 133, lineBottom: 586, // stills/dialog.png
    textY: 335,       // message centre; stills/dialog.png
    textSize: 17.5,   // px; stills/dialog.png
    buttonSize: 18.2,   // px; stills/dialog.png
    buttonY: 384,     // stills/dialog.png
    yesX: 588, noX: 693, // stills/dialog.png
    hintY: 605, hintEnterX: 513, hintBackX: 798, // stills/dialog.png
    hintSize: 16.2,     // footer words; stills/dialog.png
    blur: 9           // px (assumed from stills/dialog.png)
  },

  clock: {
    x: 886, y: 50, h: 39,  // panel box; stills/cat-settings.png
    textRight: 1175,  // right edge of the digits; stills/cat-settings.png
    size: 20.9,       // px; stills/cat-settings.png (digits width 113)
    iconX: 1193.5, iconY: 69.8, iconR: 10.5
  },

  hint: {
    x: 1103, y: 636, w: 108, h: 27, // stills/cat-game.png
    size: 15.8,       // px; stills/cat-game.png (": Options" width)
    delay: 1150,      // ms after the last move; frames/category-hold 439->508
    hold: 3050        // ms it stays; frames/category-hold 508->692
  },

  card: {             // store promo panel; stills/cat-psn.png
    x: 480, y: 278, w: 655, h: 264,
    titleX: 507, titleY: 316, titleSize: 29.8,
    textX: 507, textY: 373, textSize: 17.4, line: 22.7
  },

  boot: {             // seconds from the first frame; frames/boot (60 per second)
    waveIn: [2.25, 4.3],     // wave appears out of black, 135->258
    greyIn: [3.4, 6.9],      // black turns grey, 204->414
    markIn: [3.95, 4.2],     // logo (placeholder here) appears, 237->252
    markOut: [5.7, 6.2],     // 342->372
    blurIn: [8.2, 9.0],      // wave blurs, background brightens, 492->540
    noticeIn: [8.2, 8.6],    // 492->516
    noticeOut: [14.1, 14.55],// 846->873
    blurOut: [14.25, 14.9],  // 855->894
    colourIn: [15.2, 15.9],  // grey turns to colour, 912->954
    // The menu's arrival. It starts when the clock appears (frames/boot 997,
    // 16.6 s); the offsets from there are from frames/boot-menu, whose frame
    // 171 is that moment.
    clockIn: [16.6, 16.733],  // the clock fades in where it stays, 171->179
    rowAt: 16.817,            // category row starts, 184
    rowZoom: 1.08,            // the whole row shrinks from this size about the
                              // screen centre, fading in as it goes, 184->
    rowDecay: 0.9,            // share of the zoom and fade left after 1/60 s
    labelAt: 17.033,          // category name appears, 197
    spinAt: 17.217,           // spinning arrows stand in for the item icons, 208
    spinSpeed: 480,           // degrees per second, clockwise, 208->213
    spinAlpha: 0.4,           // 210
    itemsAt: 17.483,          // chosen row and those below replace them, 224
    itemsFrom: 0.43,          // their opacity on arrival, 224
    itemsDecay: 0.78,         // share of the fade left after 1/60 s, 224->232
    namesAt: 17.533,          // their names appear, 227
    aboveAt: 17.567,          // rows above the category row replace theirs, 229
    aboveFrom: 0.65,
    aboveFade: 0.133,         // s to full, 229->237
    hintAt: 18.53,            // "Options" hint, 287
    // when each start-up sound begins, s from the first frame
    sound: {
      startup: 1.55,          // the file opens with 0.58 s of silence
      'startup-original': 2.1 // assumed: it has no silence at its start
    },
    end: 17.75                // arrival finished, 240
  },

  // The icons' body colour under each Colour square, worked back from the
  // toolbox in stills/theme-applied/colour-*.png and theme-classic.png.
  // Square 8 (not listed) is the icons as drawn. Grey is neutral grey.
  iconTone: {
    original: [225, 225, 225], 1: [237, 237, 237], 2: [239, 239, 213], 3: [229, 236, 212],
    4: [240, 228, 234], 5: [208, 229, 207], 6: [231, 227, 238], 7: [205, 238, 239],
    9: [238, 227, 238], 10: [238, 238, 207], 11: [232, 228, 213], 12: [241, 221, 217]
  },
  wave: {
    speed: 1.0        // multiplier on the drift (assumed; compared by eye with frames/wave)
  }
};
