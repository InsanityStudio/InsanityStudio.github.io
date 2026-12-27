// Background: the colour wash, a translucent wave and, for the Original
// background, drifting sparkles, drawn by our own shaders. WebGL, with a CSS
// gradient if WebGL is unavailable.
window.Wave = (function () {
  // The wash is a GW x GH grid of colours, interpolated across the screen.
  const GW = 9, GH = 7;

  // Square 8, the fixed blue of every other capture, measured on a grid over
  // captures/frames/wave.
  const BLUE = [
    '#255d7d', '#256788', '#2f7795', '#3a86a5', '#3d8ca8', '#368ca6', '#26839b', '#147690', '#056b85',
    '#194c74', '#1d567d', '#226589', '#297194', '#2c799a', '#267a99', '#1a7693', '#0f6f8b', '#056784',
    '#093166', '#0e3b6d', '#124474', '#134c7b', '#12547e', '#0f5982', '#0b5e80', '#055e7f', '#015d7d',
    '#001751', '#032158', '#062a62', '#063368', '#05396e', '#044269', '#04486c', '#024f70', '#005171',
    '#06144c', '#03124c', '#031a55', '#082761', '#0c2f64', '#063460', '#063e67', '#054871', '#034f78',
    '#000130', '#000738', '#040e44', '#091850', '#0d235b', '#11346c', '#123f76', '#104980', '#0c4d81',
    '#000029', '#00012e', '#030a3b', '#0b144b', '#14235e', '#18306b', '#1a3976', '#14417a', '#103e7b'
  ].map((c) => c.slice(1)).join('');
  // Sampled behind the wave, icons, text and side panel of each Theme Settings
  // still (stills/theme/colour-00..12.png): side panel colour, then the grid as
  // 63 RRGGBB values. The number is the place in the Colour list; 0 is Original
  // as it looked on 27 December at 19:03. The squares do not change with time.
  const SAMPLED = {
    0: ['#877d7f', '5151515050505454544f4f4f4f4f4f5050505050504d4d4d4949495858585252524f4f4f4f4f4f5151515555555959595d5d5d5e5e5e5b5b5b5252525050505151515555555c5c5c6565656e6e6e7474745e5e5e5555555353535454545959595f5f5f6767677070707777776f6f6f6868686565656464646565656767676969696d6d6d7171719595959090908d8d8d8888888383837e7e7e787878757575747474b5b5b5b6b6b6b5b5b5b0b0b0a7a7a79c9c9c909090878787838383'],
    1: ['#a2a2a2', '8585858c8c8c9a9a9aa4a4a4a8a8a8a1a1a19192927a7d7d686b6b8686868383838a8a8a9393939797979494948a8a8a7c7c7c7070707e7e7e7373737373737979797e7e7e8080807d7d7d7878787676767575756767676464646869696e6e6e7272727474747474747676767c7c7c7171716e6e6e7171717575757878787a7a7a7979797b7b7b9797979292929292929494949696969696969393938e8e8e8a8a8aadadadaeaeaeb4b4b4b8b8b8b9b9b9b4b4b4adadada2a2a2999999'],
    2: ['#bcac5d', '80871d8a90229a9d33a5a638a9ab3da5a6399a9c318b8e2581852085851d8b861d948c239b92289e952b9c932a948d2589851f817f1e867e1a8274128472118773148a76168a7717877716827716817a1a7e7112796509785f067a5f077c62097f670c7f6b0e7e6f117f74168373147f6a0e7f650c81650d83680f866d12887215887718877a1b9383219682229881229a81249d83269e87289f8a299d8c2a968b29978d299f8f2ca4912fa89332ab9636a99735a99935a599349b9230'],
    3: ['#99af56', '4661104b67135a792160842367902c648d265b871f4776142f5a0b4e67144c6714507018547a1d56802053801e4b7918406c0f335e0b536716476112436412446a13456e14446f13436d0f40690b3e630c4c61153f5c0f3b5e0d3b610d3e640e40660e42670c45680a4a690d4e6818466715456a14486e154b6f174f70185271175672155c73175b7c245c8326618929668c2c6a8d2f6d8c2f6e892d6f86286f8222628929668f2f6f9834769d387d9d3d7d9a3b7c953a7b8e32788326'],
    4: ['#bb798d', '8b2f4a963652a54c67b05972b36277ab5f709f58668f4d588446508d314d953a549f4860a6546aa75a6ea15a6c9756648b505c834c548c3a528d3b52914359954b609552639255648b556185555e83585f873b51853b508741558a485a8a4f5e885460855860825a61815e648e465a8e485c914e60925565925c6991626b8e656c8b676d89676ea05b6ca66274aa6b7bac7380ac7983a97d85a57e84a07c829a767ea66372ad6c7db27785b6818bb6858fb58991b18990aa858ca07882'],
    5: ['#3a9659', '023803094108154f141655171b5f1b1a611a155f160e590e095208043904063e060c480c125112155815145c15105b110c580d0a5309033704033b030741070b490b0d4f0d0d520d0a540b0854090a5409013502013801043d04064307084908084d08065007065107085308043805053c040741070a470a0b4d0b0c520c0b560c0b580c0c5a0d0b410b0e470e124d12155415175b181962191966191868181466160c430d124a111652161a59191f621f20691f206e201e6f1e186919'],
    6: ['#856aa0', '372e5a43356a56487d6551916e5aa06d57a268509d5b44904f3a823c305a433364523f77604b8a68519869519c634a965b428b5c448c3f2e58432e5f4e366e593f7d60448961458c5e41895a3d825a3e83422b56452b5b4e31685839765e3d80603f835f3e815d3c7c603f804c305b5132625c397067417e6e468971498e714a8c704988714b8a5c3b67654272744c838256958c5ea39162a89163a68d629f865e9a613e6b6e467781538b905f9e9d69aea06eb3a271b39e6faa9266a0'],
    7: ['#52abb6', '006d6e067677188a8c1e999c26a6a824a7a61ea3a01498930c8d89016b6b0472720c808015908f1a9a991b9e9c179b9811949024a6a2016764006a67037471087f7c0c87840c8c880b8c880a8b860d8f8900645c00665f006d6601756e037c7604807b03827d03837e06888201695c026c61047368077c7108837809887e098b82088c84098e860a74640e7c6d138577178f811a988a1c9f921ba29619a198139d940c776513816e1a8b7b1f978622a19225a89925aea021ada118a49a'],
    8: ['#517bc1', BLUE],
    9: ['#a061c3', '7d3b8a844191934f9e9a53a59b56a7914d9e833f8f722f7e6525747d3b88833e8f8a44958f47998e46988740917b35866e2979622271793686773484783583793583783381732e7c6b277563216e5f206c76348372307d6f2d786e2a756b277367246f62206b5c1d665a1d64803c8c7b388577337f742e79702a756b277165256d5f22675b2164914a9d8f49998b4492863f8b80398479357f723278692e716228699750a49750a0934c9a8d469288418b7f3d85763b7e6c3775622c6b'],
    10: ['#bcac5a', '8276028b7d099d8a1bac9422b49729ac8f23a1841b927612886d0c8778039079099c7f13a5841ba8851ea4811c9b7916906f0f89690a8b73078a6c058e6c09926f0e946f10926d0f8e690c896509876409876b058464018662048963078a64098a6409886107865f068660078f710b8e6c0a916c0d936d10956d12956c11936a0f91670d90650ba0811aa6831fab8524ae8627af8628ae8326ab7f22a7791ca27117a68821ae8c28b4902fba9233ba9134ba8d2fb7882ab18023ab771a'],
    11: ['#7c6b4c', '533e145a451b6752286c552b70592f6c552b644e245b451b533e14543d155740185e471e644d23664f25644c235e471e574018523b144d35124d3611513914543d17563e18543d175139144d35114c3410452c0b442c0a462e0c48300d49310e49300d472e0b452c0a452b0a442a0a442a0a462b0b472d0c482d0d482d0c462c0b452a0a442a094a2f0f4d32125034145135155236165135155034144d32124a2e104c3012513517533719573b1c573b1c563a1b55391a5236184c3012'],
    12: ['#b04945', '7c2518882d219b4033a9483ab44f42b04a3da440349533268b2a1f7e271a852b1e953528a23f31a94336a741349e392c9230228b291e7c25187f25188a2b1e933124983428973326912e218b291b88271b7b23167c21158325188a291c8d2b1e8d2a1d8a281a862517862518852a1d882b1e8e2e21933124963225963225953023922e20912d2196382ba03f33a94538af483cb24a3db3493cb04639ab4234a23c2f9f3e32a64436b34d41ba5346c25749bd5345be5143b74b3dab4135']
  };
  // The same Original grey half an hour later, much darker towards the top
  // (stills/theme-applied/theme-classic.png, 19:36). SAMPLED[0] above is 19:03.
  const NIGHT = '2929292828282d2d2d2727272727272727272626262323232121213030302d2d2d2c2c2c2b2b2b2b2b2b2c2c2c2d2d2d2d2d2d2d2d2d3939393434343333333333333535353737373b3b3b4040404545454444443f3f3f3e3e3e3e3e3e4040404343434747474e4e4e5555555a5a5a5555555252525151515151515252525454545959595f5f5f7f7f7f7a7a7a7676767373736f6f6f6d6d6d6b6b6b6a6a6a6c6c6ca2a2a2a1a1a1a0a0a09d9d9d9797979090908b8b8b858585828282';

  // January..November are guesses (only December was captured): [light, middle, deep].
  const MONTHS = [
    ['#6f80ad', '#2f3b70', '#0b0e2c'], ['#a5648b', '#55285a', '#190a26'],
    ['#6f9a70', '#27584f', '#07201f'], ['#b9748f', '#6a3566', '#21102e'],
    ['#86a262', '#2f6248', '#0a221c'], ['#8c78bd', '#443383', '#130d35'],
    ['#4f9c93', '#1d5668', '#061a2b'], ['#c0795a', '#733445', '#240e22'],
    ['#a99a55', '#5b5130', '#1b1716'], ['#bc7a48', '#6d3a30', '#220f18'],
    ['#94758f', '#4a3553', '#170f23']
  ];
  // share and fixed amount taken from the background for each Brightness step
  const DIM = [0.148, 3.2 / 255];
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

  // Brightness follows the hour: brightest early afternoon, dimmest at night.
  function daylight(date) {
    const h = date.getHours() + date.getMinutes() / 60;
    return 0.62 + 0.38 * (0.5 + 0.5 * Math.cos(((h - 13) / 24) * Math.PI * 2));
  }

  // Spread three colours over the grid for the months that were not captured.
  function gridFrom(three) {
    const [a, b, c] = three.map(rgb);
    const out = new Float32Array(GW * GH * 3);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const u = i / (GW - 1), v = j / (GH - 1);
      const d = (1 - u) * 0.52 + v * 0.72;
      const glow = 0.16 * Math.exp(-Math.hypot((u - 0.55) * 1.6, v * 2.4) * 2.2);
      for (let k = 0; k < 3; k++) {
        let col = a[k] + (b[k] - a[k]) * smooth(0, 0.62, d);
        col += (c[k] - col) * smooth(0.55, 1.18, d);
        out[(j * GW + i) * 3 + k] = Math.min(1, col + a[k] * glow);
      }
    }
    return out;
  }
  // A palette is the grid followed by the side panel's colour, so both blend together.
  const join = (grid, panel) => Float32Array.from([...grid, ...panel]);
  const sampled = {};
  for (const [name, [panel, hex]] of Object.entries(SAMPLED)) {
    sampled[name] = join(hex.match(/.{6}/g).flatMap((h) => rgb('#' + h)), rgb(panel));
  }

  const night = join(NIGHT.match(/.{6}/g).flatMap((h) => rgb('#' + h)), rgb(SAMPLED[0][0]));

  // Returns the palette for the chosen colour ('original' or '1'..'12') at a time.
  function palette(choice, date) {
    if (choice !== 'original') return sampled[choice] || sampled[8];
    const month = date.getMonth();
    if (month === 11) {
      // measured at 19:03 and 19:36, blended between them; assumed: the 19:36
      // look lasts the night and the 19:03 look returns for the day by 07:00
      const h = date.getHours() + date.getMinutes() / 60;
      const n = h < 12 ? 1 - smooth(6.5, 7, h) : smooth(19.05, 19.6, h);
      return sampled[0].map((v, i) => v + (night[i] - v) * n);
    }
    // assumed: only December was captured
    const grid = gridFrom(MONTHS[month]), mid = (3 * GW + 4) * 3, k = daylight(date);
    return join(grid, [0, 1, 2].map((c) => Math.min(1, grid[mid + c] + 0.15))).map((v) => Math.min(1, v * k));
  }

  // Middle of the wave, fitted to captures/frames/wave (t = 0 is its first frame).
  // Main swing: 20.4 s, crest travelling left to right (also measured as about
  // 20 s in captures/clips/boot-full). A weaker 12.6 s ripple rides on it, and the
  // height drifts over minutes (boot-full shows it about 150 px higher). The
  // periods share no common multiple soon, so the motion does not visibly loop.
  // Shared by the wave and the sparkles, which ask for it at other times.
  const CENTRE = `
float centreAt(float u, float t){
  float level = 433.0 + 63.0 * cos((t - 10.0) * 0.03471) + 18.0 * (cos((t - 10.0) * 0.08850) - 1.0);
  float swing = 53.0 + 41.0 * smoothstep(0.12, 0.85, u);
  float phase = -0.96 + 4.9 * u - 1.25 * u * u;
  float ripple = (4.0 + 12.0 * u) * cos(0.4987 * t - 0.2 - 2.4 * u);
  return level - 22.0 * u * u * u + swing * cos(0.3080 * t - phase) + ripple;
}`;

  const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  const FS = `
precision highp float;
uniform vec2 res;
uniform vec3 view;      // scale, offset x, offset y (canvas px -> stage px)
uniform float t, grey, colour, lift, waveA, blur, dim;
uniform sampler2D wash;

float hash(float n){ return fract(sin(n * 91.3458) * 47453.5453); }
${CENTRE}
float centre(float u){ return centreAt(u, t); }

// Bright where a slow swell along the sheet peaks, almost gone elsewhere.
float swell(float phase){ float v = 0.5 + 0.5 * sin(phase); return v * v; }

// A thin bright line along the curve y = at.
float line(float y, float at, float soft){
  float d = y - at;
  return exp(-d * d / (2.0 + soft * soft)) / (1.0 + soft * 0.3);
}

// 1 between two edges, 0 outside them.
float between(float y, float e0, float e1, float soft){
  float lo = min(e0, e1), hi = max(e0, e1), aa = 0.9 + soft;
  return smoothstep(lo - aa, lo + aa, y) * (1.0 - smoothstep(hi - aa, hi + aa, y));
}

// A smooth translucent sheet between two edges. The edges may cross, which reads
// as the sheet twisting over. Light gathers along the edges and in the narrow
// parts, and thins out across the wide ones.
float sheet(float y, float e0, float e1, float soft){
  float lo = min(e0, e1), hi = max(e0, e1), w = hi - lo;
  float reach = 4.0 + w * 0.2;
  float near = exp(-max(y - lo, 0.0) / reach) + 0.75 * exp(-max(hi - y, 0.0) / reach);
  return between(y, e0, e1, soft) * (0.26 + 0.74 * near) * (0.55 + 22.0 / (w + 24.0));
}

// A crease inside a sheet: a sharp edge with light trailing off to one side.
// f places it across the sheet; at 0 or 1 it runs into an edge.
float crease(float y, float e0, float e1, float f, float side, float soft){
  float at = mix(e0, e1, clamp(f, 0.0, 1.0));
  float d = (y - at) * side;
  float trail = smoothstep(-1.0 - soft, 1.0 + soft, d) * exp(-max(d, 0.0) / 9.0);
  return between(y, e0, e1, soft) * trail * 0.7 + line(y, at, soft) * 0.45;
}

void main(){
  vec2 frag = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  vec2 s = (frag - view.yz) / view.x;

  // colour wash: the grid points sit at the centres of the texture's texels
  vec2 g = clamp(vec2(s.x / 1280.0, s.y / 720.0), 0.0, 1.0);
  vec3 col = texture2D(wash, (g * vec2(8.0, 6.0) + 0.5) / vec2(9.0, 7.0)).rgb;

  float lum = 0.18 + 0.20 * (1.0 - g.y) + 0.10 * (1.0 - abs(g.x - 0.6));
  vec3 gr = vec3(lum * (1.0 + lift * 0.28));
  vec3 bg = mix(vec3(0.0), gr, grey);
  bg = mix(bg, col, colour);

  if (waveA > 0.001) {
    float x = s.x, y = s.y;
    float u = x / 1280.0;
    float yc = centre(u);
    float soft = blur * 26.0;

    // Two wide sheets and one narrow one, each twisting where its width passes
    // through zero, inside a very faint outer veil.
    float midA = yc - 17.0 + 9.0 * sin(x * 0.0050 - t * 0.27);
    float halfA = 18.0 + 30.0 * cos(x * 0.0041 - t * 0.19 + 0.6) + 5.0 * sin(x * 0.0103 - t * 0.31);
    // small curls near the left edge, where the sheets are most creased
    float curl = exp(-x / 220.0) * (6.0 * sin(x * 0.019 - t * 0.43) + 1.5 * sin(x * 0.037 + t * 0.31));
    float a0 = midA - halfA + curl, a1 = midA + halfA + curl * 0.4;
    float midB = yc + 20.0 + 10.0 * sin(x * 0.0058 + t * 0.21 + 2.0);
    float halfB = 15.0 + 27.0 * cos(x * 0.0050 + t * 0.15 + 2.6) + 6.0 * sin(x * 0.0091 + t * 0.26 + 1.0);
    float b0 = midB - halfB - curl * 0.6, b1 = midB + halfB + 3.0 * sin(x * 0.019 + t * 0.29);
    float midC = yc + 4.0 + 18.0 * sin(x * 0.0043 - t * 0.23 + 4.0);
    float halfC = 3.0 + 13.0 * cos(x * 0.0067 + t * 0.17 + 1.2);
    float c0 = midC - halfC, c1 = midC + halfC;

    float veilTop = yc - 60.0 + 14.0 * sin(x * 0.0057 - t * 0.24 + 1.0);
    float veilBot = yc + 61.0 + 12.0 * sin(x * 0.0072 + t * 0.19 + 0.3);
    float light = sheet(y, veilTop, veilBot, soft + 3.0) * 0.045;

    // the body of the ribbon, which the sheets twist around
    float top = yc - 47.0 + 11.0 * sin(x * 0.0052 - t * 0.25 + 1.0) + 4.0 * sin(x * 0.0131 - t * 0.33);
    float bot = yc + 49.0 + 9.0 * sin(x * 0.0066 + t * 0.20 + 0.3);
    light += sheet(y, top, bot, soft + 0.6) * 0.215 * (0.7 + 0.5 * swell(x * 0.0039 - t * 0.16 + 4.0));

    light += sheet(y, a0, a1, soft) * 0.195 * (0.55 + 0.7 * swell(x * 0.0047 - t * 0.22 + 2.2));
    light += sheet(y, b0, b1, soft) * 0.195 * (0.55 + 0.7 * swell(x * 0.0055 + t * 0.18 + 0.4));
    light += sheet(y, c0, c1, soft) * 0.135;

    // long dark openings between the sheets
    float gap1 = (y - yc + 6.0 - 21.0 * sin(x * 0.0046 - t * 0.20 + 0.4)) / (6.0 + 11.0 * swell(x * 0.0083 + t * 0.12));
    float gap2 = (y - yc - 22.0 - 13.0 * sin(x * 0.0061 + t * 0.17 + 3.0)) / (4.0 + 7.0 * swell(x * 0.0071 - t * 0.19 + 2.0));
    light *= (1.0 - (0.35 + 0.45 * swell(x * 0.0068 - t * 0.27)) * exp(-gap1 * gap1 * gap1 * gap1))
           * (1.0 - (0.30 + 0.40 * swell(x * 0.0093 + t * 0.21 + 1.0)) * exp(-gap2 * gap2 * gap2 * gap2));

    // edges: each shines along part of its length only
    light += line(y, a0, soft) * (0.01 + 0.14 * swell(x * 0.0062 - t * 0.29 + 0.7));
    light += line(y, a1, soft) * (0.01 + 0.19 * swell(x * 0.0049 + t * 0.22 + 3.1));
    light += line(y, b0, soft) * (0.00 + 0.13 * swell(x * 0.0071 - t * 0.18 + 5.0));
    light += line(y, b1, soft) * (0.01 + 0.18 * swell(x * 0.0053 + t * 0.25 + 1.7));
    light += line(y, c0, soft) * 0.17 * swell(x * 0.0064 - t * 0.21 + 3.9);
    light += line(y, c1, soft) * 0.10 * swell(x * 0.0046 + t * 0.16 + 0.2);

    // creases that wander across a sheet and gather into its edges
    light += crease(y, a0, a1, 0.5 + 0.75 * sin(x * 0.0044 - t * 0.17 + 1.9), 1.0, soft)
      * (0.03 + 0.19 * swell(x * 0.0058 + t * 0.20 + 4.4));
    light += crease(y, b0, b1, 0.5 + 0.75 * sin(x * 0.0057 + t * 0.14 + 4.6), -1.0, soft)
      * (0.03 + 0.19 * swell(x * 0.0049 - t * 0.24 + 1.1));

    // broad soft highlights lying along the lower edges
    float g1 = (y - a1 + 6.0) / (6.0 + soft), g2 = (y - b1 + 5.0) / (5.0 + soft);
    float h1 = swell(x * 0.0073 - t * 0.23 + 2.6), h2 = swell(x * 0.0066 + t * 0.19 + 5.2);
    light += 0.13 * h1 * h1 * exp(-g1 * g1) + 0.11 * h2 * h2 * exp(-g2 * g2);

    // a soft flare where a sheet twists over
    light += 0.10 * exp(-abs(halfA) / 5.0) * exp(-abs(y - midA) / 7.0);
    light += 0.09 * exp(-abs(halfB) / 5.0) * exp(-abs(y - midB) / 7.0);

    // the wave takes its tint from the colour behind it, so it is white on grey,
    // lavender over deep blue and cyan over teal (frames/wave)
    vec3 hue = col / max(max(col.r, col.g), max(col.b, 0.004));
    vec3 tint = mix(vec3(1.0), hue, 0.42 * colour);
    // dimmer at the left edge, brighter towards the right, as measured
    light = clamp(light * mix(0.78, 1.18, smoothstep(0.0, 0.9, u)), 0.0, 0.8) * waveA;
    bg += (1.0 - bg) * tint * light;
  }
  // the Brightness setting takes a share and a fixed amount from every level
  // (stills/theme-applied/brightness-*)
  bg = max(bg * (1.0 - ${DIM[0]} * dim) - ${DIM[1]} * dim, 0.0);
  // a little noise hides banding in the wash
  bg += (hash(frag.x * 0.71 + frag.y * 13.13) - 0.5) / 255.0;
  gl_FragColor = vec4(bg, 1.0);
}`;

  // Sparkles of the Original background (frames/original-sparkles-grey and
  // -blue). One point each; the vertex shader works out where each one is from
  // its own random numbers and the time, so nothing is updated on the CPU.
  // Each lives a few seconds, is born near where the wave then is, drifts off
  // in its own direction (with a slight pull away from the wave) and twinkles.
  const SPARK_VS = `
precision highp float;
attribute vec4 a;          // this sparkle's random numbers
attribute float disc;      // 1 for the soft out-of-focus discs
uniform vec2 res;
uniform vec3 view;
uniform float t, speed;
varying float vAmp, vDisc, vShape, vSize, vTint;
${CENTRE}
float rnd(float k){ return fract(sin(dot(vec3(a.x, a.y, a.z + k * 0.0137), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }

void main(){
  float life = 7.0 + 9.0 * a.w;
  float shifted = t + a.z * life;
  float cycle = floor(shifted / life);
  float age = shifted - cycle * life;
  float born = t - age;
  float k = mod(cycle, 499.0) * 17.0 + 1.0;

  // a bell-shaped number, spread 1
  float g = (rnd(k + 2.0) + rnd(k + 3.0) + rnd(k + 4.0) - 1.5) * 2.0;
  float x0 = rnd(k + 1.0) * 1340.0 - 30.0;
  if (disc > 0.5) x0 = rnd(k + 1.0) < 0.62 ? 1290.0 - abs(g) * 140.0 : -10.0 + abs(g) * 170.0;
  float off = rnd(k + 5.0) < 0.2 ? g * 140.0 : g * 50.0 - 8.0;
  if (disc > 0.5) off = (rnd(k + 5.0) - 0.45) * 190.0;
  // a brighter clump gathers on the wave at the left edge (colour-*.png)
  float clump = disc < 0.5 && rnd(k + 15.0) < 0.07 ? 1.0 : 0.0;
  if (clump > 0.5) { x0 = -10.0 + abs(g) * 75.0; off = (rnd(k + 5.0) - 0.5) * 80.0; }
  vec2 p0 = vec2(x0, centreAt(x0 / 1280.0, born * speed) + off);

  float angle = rnd(k + 6.0) * 6.2832;
  float fast = disc > 0.5 ? 11.0 + 9.0 * rnd(k + 7.0) : 3.5 + 9.0 * rnd(k + 7.0) * rnd(k + 7.0);
  vec2 vel = vec2(cos(angle), sin(angle)) * fast + vec2(-3.0, sign(off) * 3.5);
  vec2 at = p0 + vel * age;

  float fade = smoothstep(0.0, 1.2, age) * smoothstep(0.0, 1.2, life - age);
  float tw = 0.5 + 0.5 * sin(t * 6.2832 / (0.9 + 1.6 * rnd(k + 8.0)) + rnd(k + 9.0) * 6.2832);
  float twinkle = rnd(k + 10.0) < 0.2 ? 0.1 + 0.9 * tw * tw * tw : 0.33 + 0.67 * tw * tw;
  float r = rnd(k + 11.0);
  float amp = disc > 0.5 ? 0.08 + 0.2 * r * r : 0.28 + 0.75 * r * r * r;
  if (rnd(k + 12.0) < 0.022) amp = disc > 0.5 ? 0.6 : 1.8;       // a bright flash
  vAmp = amp * twinkle * fade * (1.0 + 0.6 * clump);

  float s = rnd(k + 13.0);
  vShape = disc > 0.5 ? 5.0 + 7.0 * s : 0.5 + 0.65 * s * s * s + 0.15 * clump * s; // disc width, or a point's softness
  vSize = disc > 0.5 ? vShape + 3.0 : 2.0 + vShape * 4.0;
  vDisc = disc;
  vTint = rnd(k + 14.0);

  vec2 px = at * view.x + view.yz;
  gl_Position = vec4(px.x / res.x * 2.0 - 1.0, 1.0 - px.y / res.y * 2.0, 0.0, 1.0);
  gl_PointSize = vSize * view.x;
}`;
  const SPARK_FS = `
precision highp float;
uniform vec2 res;
uniform vec3 view;
uniform float colour, strength;
uniform sampler2D wash;
varying float vAmp, vDisc, vShape, vSize, vTint;
void main(){
  vec2 p = (gl_PointCoord - 0.5) * vSize;
  float a;
  if (vDisc > 0.5) {
    float r = length(p) / (vShape * 0.5);
    a = (1.0 - smoothstep(0.55, 1.2, r)) * (0.72 + 0.28 * min(r, 1.0));
  } else a = exp(-dot(p, p) / (2.0 * vShape * vShape));
  // tinted by the colour behind, as the wave is; a few are pink, gold or pale blue
  vec2 s = (vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) - view.yz) / view.x;
  vec2 g = clamp(s / vec2(1280.0, 720.0), 0.0, 1.0);
  vec3 col = texture2D(wash, (g * vec2(8.0, 6.0) + 0.5) / vec2(9.0, 7.0)).rgb;
  vec3 hue = col / max(max(col.r, col.g), max(col.b, 0.004));
  vec3 tint = mix(vec3(1.0), hue, 0.35 * colour);
  if (vTint < 0.025) tint = vec3(1.0, 0.68, 0.84);
  else if (vTint < 0.05) tint = vec3(1.0, 0.85, 0.48);
  else if (vTint < 0.09) tint = vec3(0.66, 0.84, 1.0);
  gl_FragColor = vec4(tint * min(a * vAmp, 1.0) * strength, 1.0);
}`;
  const DOTS = 950, DISCS = 48;

  let gl = null, canvas = null, uni = {}, waveProg = null, sparkProg = null;
  let triangle = null, sparks = null, sparkUni = {}, sparkAttr = {}, waveAttr = 0;

  function setup() {
    const shader = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    };
    const program = (vs, fs) => {
      const prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      return prog;
    };
    waveProg = program(VS, FS);
    triangle = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    waveAttr = gl.getAttribLocation(waveProg, 'p');
    for (const n of ['res', 'view', 't', 'grey', 'colour', 'lift', 'waveA', 'blur', 'dim']) {
      uni[n] = gl.getUniformLocation(waveProg, n);
    }

    sparkProg = program(SPARK_VS, SPARK_FS);
    // the same "random" sparkles every time
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const data = new Float32Array((DOTS + DISCS) * 5);
    for (let i = 0; i < DOTS + DISCS; i++) data.set([random(), random(), random(), random(), i < DOTS ? 0 : 1], i * 5);
    sparks = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, sparks);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    sparkAttr = { a: gl.getAttribLocation(sparkProg, 'a'), disc: gl.getAttribLocation(sparkProg, 'disc') };
    for (const n of ['res', 'view', 't', 'speed', 'colour', 'strength']) {
      sparkUni[n] = gl.getUniformLocation(sparkProg, n);
    }

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
  }

  function init(el) {
    canvas = el;
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' });
      if (gl) setup();
    } catch (e) {
      console.warn('WebGL wave unavailable:', e.message);
      gl = null;
    }
    if (!gl) canvas.style.display = 'none';
    else {
      canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
      canvas.addEventListener('webglcontextrestored', setup);
    }
    return !!gl;
  }

  // o: { time, scale, ox, oy, dpr, colors, grey, colour, lift, wave, blur, dim, sparkle }
  const bytes = new Uint8Array(GW * GH * 3);
  function draw(o) {
    if (!gl) {
      const at = (i, j) => {
        const k = (j * GW + i) * 3;
        return `rgb(${[0, 1, 2].map((c) => Math.round(o.colors[k + c] * 255 * o.colour)).join(',')})`;
      };
      document.body.style.background = `linear-gradient(200deg, ${at(5, 0)}, ${at(4, 3)} 50%, ${at(0, 6)})`;
      return;
    }
    if (gl.isContextLost()) return;
    const w = Math.round(window.innerWidth * o.dpr), h = Math.round(window.innerHeight * o.dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.useProgram(waveProg);
    gl.disable(gl.BLEND);
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
    gl.enableVertexAttribArray(waveAttr);
    gl.vertexAttribPointer(waveAttr, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(uni.dim, o.dim);
    gl.uniform2f(uni.res, w, h);
    gl.uniform3f(uni.view, o.scale * o.dpr, o.ox * o.dpr, o.oy * o.dpr);
    gl.uniform1f(uni.t, o.time * window.K.wave.speed);
    gl.uniform1f(uni.grey, o.grey);
    gl.uniform1f(uni.colour, o.colour);
    gl.uniform1f(uni.lift, o.lift);
    gl.uniform1f(uni.waveA, o.wave);
    gl.uniform1f(uni.blur, o.blur);
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.round(o.colors[i] * 255);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, GW, GH, 0, gl.RGB, gl.UNSIGNED_BYTE, bytes);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(waveAttr);
    if (o.sparkle <= 0.002) return;

    gl.useProgram(sparkProg);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE_MINUS_DST_COLOR, gl.ONE);   // light added towards white
    gl.bindBuffer(gl.ARRAY_BUFFER, sparks);
    gl.enableVertexAttribArray(sparkAttr.a);
    gl.enableVertexAttribArray(sparkAttr.disc);
    gl.vertexAttribPointer(sparkAttr.a, 4, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(sparkAttr.disc, 1, gl.FLOAT, false, 20, 16);
    gl.uniform2f(sparkUni.res, w, h);
    gl.uniform3f(sparkUni.view, o.scale * o.dpr, o.ox * o.dpr, o.oy * o.dpr);
    gl.uniform1f(sparkUni.t, o.time);
    gl.uniform1f(sparkUni.speed, window.K.wave.speed);
    gl.uniform1f(sparkUni.colour, o.colour);
    // they dim with the background, and soften behind dialogs
    gl.uniform1f(sparkUni.strength, o.sparkle * (1 - DIM[0] * o.dim) * (1 - 0.7 * o.blur));
    gl.drawArrays(gl.POINTS, 0, DOTS + DISCS);
    gl.disableVertexAttribArray(sparkAttr.a);
    gl.disableVertexAttribArray(sparkAttr.disc);
  }

  return { init, draw, palette, daylight, panelAt: GW * GH * 3 };
})();
