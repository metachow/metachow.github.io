// COPY of ~/Documents/notebook/imss-blog-figs/illus/kit.mjs (the flat illustration kit). Edit there; build.mjs copies it here.
// Shared drawing kit for the imss-ai-lab blog illustrations (flat style, no text).
// Every colour is a CSS variable with a light-theme fallback, so the same SVG works as a
// plain <img> (light) and, inlined by src/scripts/illus.ts, follows the blog's light/dark theme.

export const STYLE = `
.il-pa{fill:var(--il-paper,#fff);stroke:var(--il-ink,#2b2f36);stroke-width:2;stroke-linejoin:round}
.il-sh{fill:var(--il-shade,#e9edf2);stroke:var(--il-ink,#2b2f36);stroke-width:2;stroke-linejoin:round}
.il-sh2{fill:var(--il-shade2,#d3dae2);stroke:var(--il-ink,#2b2f36);stroke-width:2;stroke-linejoin:round}
.il-dk{fill:var(--il-ink,#2b2f36);stroke:var(--il-ink,#2b2f36);stroke-width:2;stroke-linejoin:round}
.il-scr{fill:var(--il-shade2,#d3dae2);stroke:var(--il-ink,#2b2f36);stroke-width:1.1}
.il-ln{fill:none;stroke:var(--il-ink,#2b2f36);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.il-lnt{fill:none;stroke:var(--il-ink,#2b2f36);stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}
.il-mu{fill:none;stroke:var(--il-muted,#9aa3ad);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.il-mut{fill:var(--il-muted,#9aa3ad)}
.il-cable{fill:none;stroke:var(--il-cable,#6b7480);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.il-panel{fill:var(--il-panel,#f1f3f6)}
.il-card{fill:var(--il-paper,#fff);stroke:var(--il-line,#dde2e8);stroke-width:1.5}
.il-shadow{fill:var(--il-shadow,rgba(30,40,55,.10))}
.il-hl{fill:var(--il-hl,rgba(255,255,255,.65))}
.il-screen{fill:var(--il-screen,#1f2a37);stroke:var(--il-ink,#2b2f36);stroke-width:2}
.il-b{fill:none;stroke:var(--il-blue,#2f74d0);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.il-bf{fill:var(--il-blue,#2f74d0)}
.il-bl{fill:var(--il-blue-l,#d6e6fb);stroke:var(--il-blue,#2f74d0);stroke-width:2;stroke-linejoin:round}
.il-o{fill:none;stroke:var(--il-orange,#ef7d2d);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.il-of{fill:var(--il-orange,#ef7d2d)}
.il-ol{fill:var(--il-orange-l,#fde3cf);stroke:var(--il-orange,#ef7d2d);stroke-width:2;stroke-linejoin:round}
.il-t{fill:none;stroke:var(--il-teal,#0ca678);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.il-tf{fill:var(--il-teal,#0ca678)}
.il-tl{fill:var(--il-teal-l,#c9f2e3);stroke:var(--il-teal,#0ca678);stroke-width:2;stroke-linejoin:round}
.il-v{fill:none;stroke:var(--il-violet,#6741d9);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.il-vf{fill:var(--il-violet,#6741d9)}
.il-vl{fill:var(--il-violet-l,#e5dbff);stroke:var(--il-violet,#6741d9);stroke-width:2;stroke-linejoin:round}
.il-af{fill:var(--il-amber,#f2a600)}
.il-al{fill:var(--il-amber-l,#fff1c4);stroke:var(--il-amber,#f2a600);stroke-width:2;stroke-linejoin:round}
.il-rf{fill:var(--il-red,#e03131)}
.il-gf{fill:var(--il-green,#37b24d)}
.il-liq{fill:var(--il-teal,#0ca678);opacity:.38}
.il-glass{fill:var(--il-glass,rgba(214,230,251,.35));stroke:var(--il-ink,#2b2f36);stroke-width:2;stroke-linejoin:round}
.il-dash{stroke-dasharray:6 6}
.il-tx{fill:var(--il-cable,#6b7480);font-family:'IBM Plex Sans Variable','Noto Sans SC','PingFang SC','Microsoft YaHei',system-ui,sans-serif;font-size:17px;font-weight:600;letter-spacing:.02em}
`;

export const svg = (w, h, body, label = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img"${label ? ` aria-label="${label}"` : ''}>` +
  `<style>${STYLE}</style>${body}</svg>\n`;

export const rect = (x, y, w, h, r, cls, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ''} class="${cls}"${extra}/>`;
export const circ = (cx, cy, r, cls, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}"${extra}/>`;
export const ell = (cx, cy, rx, ry, cls) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" class="${cls}"/>`;
export const path = (d, cls, extra = '') => `<path d="${d}" class="${cls}"${extra}/>`;
export const g = (tr, ...kids) => `<g transform="${tr}">${kids.join('')}</g>`;
// a short label (the figures keep text to a few words)
export const tx = (x, y, text, anchor = 'middle', extra = '') =>
  `<text x="${x}" y="${y}" class="il-tx" text-anchor="${anchor}"${extra}>${text}</text>`;
export const group = (cls, ...kids) => `<g class="${cls}">${kids.join('')}</g>`;

export const shadow = (cx, cy, rx, ry = rx * 0.12) => ell(cx, cy, rx, ry, 'il-shadow');
export const screw = (x, y, r = 2.6) => circ(x, y, r, 'il-scr') + path(`M${x - r * 0.6} ${y - r * 0.6}L${x + r * 0.6} ${y + r * 0.6}`, 'il-lnt');
export const led = (x, y, cls = 'il-gf', r = 2.8) => circ(x, y, r, cls) + circ(x - r * 0.3, y - r * 0.3, r * 0.35, 'il-hl');
export const slots = (x, y, n, w, gap, h = 3.4) =>
  Array.from({ length: n }, (_, i) => rect(x, y + i * gap, w, h, h / 2, 'il-dk')).join('');
export const vslots = (x, y, n, h, gap, w = 3.4) =>
  Array.from({ length: n }, (_, i) => rect(x + i * gap, y, w, h, w / 2, 'il-dk')).join('');
// rule lines standing in for printed text on a label plate
export const label = (x, y, w, rows = 3, gap = 5) =>
  rect(x, y, w, rows * gap + 6, 2.5, 'il-pa') +
  Array.from({ length: rows }, (_, i) => path(`M${x + 5} ${y + 6 + i * gap}H${x + w - 5 - (i === rows - 1 ? w * 0.3 : 0)}`, 'il-mu')).join('');
// a body box with a lighter top strip (gives volume) and a darker base strip
export const body = (x, y, w, h, r = 8, cls = 'il-pa') =>
  rect(x, y, w, h, r, cls) + path(`M${x + r} ${y + 4}H${x + w - r}`, 'il-hl', ' stroke="var(--il-hl,rgba(255,255,255,.65))" stroke-width="3" stroke-linecap="round" fill="none"');

// ---------- devices ----------

// laptop seen from the front, screen x..x+w, content drawn by fn(sx,sy,sw,sh)
export function laptop(x, y, w, content = () => '') {
  const h = w * 0.64, bez = 9;
  const sx = x + bez, sy = y + bez, sw = w - 2 * bez, sh = h - 2 * bez - 4;
  return (
    shadow(x + w / 2, y + h + 14, w * 0.62, 6) +
    rect(x, y, w, h, 10, 'il-dk') +
    rect(sx, sy, sw, sh, 3, 'il-screen') +
    content(sx, sy, sw, sh) +
    circ(x + w / 2, y + 4.6, 1.6, 'il-mut') +
    path(`M${x - w * 0.09} ${y + h}H${x + w * 1.09}L${x + w * 1.06} ${y + h + 9}Q${x + w * 1.05} ${y + h + 12} ${x + w * 1.0} ${y + h + 12}H${x}Q${x - w * 0.05} ${y + h + 12} ${x - w * 0.06} ${y + h + 9}Z`, 'il-sh2') +
    rect(x + w / 2 - w * 0.09, y + h, w * 0.18, 3.5, 1.5, 'il-sh')
  );
}

// chat on a screen: alternating bubbles + a tiny chart
export const chatScreen = (sx, sy, sw, sh) => {
  const pad = sw * 0.07, bw = sw * 0.5;
  return (
    rect(sx + pad, sy + sh * 0.12, bw, sh * 0.13, sh * 0.065, 'il-sh2', ' style="stroke:none;opacity:.55"') +
    rect(sx + sw - pad - bw * 0.85, sy + sh * 0.32, bw * 0.85, sh * 0.13, sh * 0.065, 'il-bf') +
    rect(sx + pad, sy + sh * 0.52, sw - 2 * pad, sh * 0.36, 4, 'il-sh2', ' style="stroke:none;opacity:.22"') +
    path(`M${sx + pad + 6} ${sy + sh * 0.8}h${sw * 0.12}l${sw * 0.05} ${-sh * 0.2}l${sw * 0.05} ${sh * 0.2}h${sw * 0.1}l${sw * 0.05} ${-sh * 0.14}l${sw * 0.05} ${sh * 0.14}h${sw * 0.18}`, 'il-b', ' style="stroke-width:2"')
  );
};

export const curveScreen = (sx, sy, sw, sh, cls = 'il-b') =>
  path(`M${sx + sw * 0.08} ${sy + sh * 0.72}H${sx + sw * 0.25}C${sx + sw * 0.28} ${sy + sh * 0.3} ${sx + sw * 0.4} ${sy + sh * 0.3} ${sx + sw * 0.48} ${sy + sh * 0.32}L${sx + sw * 0.5} ${sy + sh * 0.7}H${sx + sw * 0.6}C${sx + sw * 0.63} ${sy + sh * 0.22} ${sx + sw * 0.76} ${sy + sh * 0.2} ${sx + sw * 0.82} ${sy + sh * 0.22}L${sx + sw * 0.84} ${sy + sh * 0.7}H${sx + sw * 0.94}`, cls, ' style="stroke-width:2.2"') +
  path(`M${sx + sw * 0.08} ${sy + sh * 0.82}H${sx + sw * 0.94}`, 'il-mu', ' style="stroke-width:1;opacity:.6"');

// N2 cylinder with regulator, gauge and hand-wheel; base centre at (cx, by)
export function cylinder(cx, by, h = 150, w = 46) {
  const x = cx - w / 2, top = by - h;
  return (
    shadow(cx, by + 2, w * 0.9, 5) +
    path(`M${x} ${by - 6}V${top + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${top + w / 2}V${by - 6}Q${x + w} ${by} ${x + w - 6} ${by}H${x + 6}Q${x} ${by} ${x} ${by - 6}Z`, 'il-sh') +
    rect(x + 6, top + w / 2 + 8, 7, h - w / 2 - 24, 3.5, 'il-hl', ' style="stroke:none"') +
    rect(x - 1, by - 28, w + 2, 9, 3, 'il-sh2') +
    rect(cx - 7, top - 13, 14, 15, 2, 'il-sh2') + // valve neck
    rect(cx - 13, top - 19, 26, 7, 3, 'il-dk') + // hand-wheel
    rect(cx + 7, top - 9, 18, 8, 2, 'il-sh2') + // regulator body
    circ(cx + 28, top - 19, 9, 'il-pa') + path(`M${cx + 28} ${top - 19}l4.5 -4.5`, 'il-ln', ' style="stroke-width:1.6"') +
    circ(cx + 28, top - 19, 1.6, 'il-dk') + path(`M${cx + 28} ${top - 10}V${top - 5}`, 'il-ln')
  );
}

// mass flow controller, left port at (x, y+h/2)
export function mfc(x, y, w = 92, h = 34) {
  return (
    rect(x - 8, y + h / 2 - 5, 10, 10, 2, 'il-sh2') + rect(x + w - 2, y + h / 2 - 5, 10, 10, 2, 'il-sh2') +
    rect(x, y + h - 6, w, 10, 3, 'il-sh2') +
    body(x + 6, y, w - 12, h - 4, 6, 'il-pa') +
    rect(x + 13, y + 7, 30, 13, 2.5, 'il-screen') +
    path(`M${x + 17} ${y + 14}h4m3 0h4m3 0h4`, 'il-b', ' style="stroke-width:2.6"') +
    led(x + w - 20, y + 13, 'il-gf', 2.4) + screw(x + w - 20, y + 23, 2) + screw(x + 52, y + 23, 2)
  );
}

// NI cDAQ-style chassis with n modules
export function cdaq(x, y, w = 150, h = 74, n = 4) {
  const mw = (w - 28) / n;
  let s = shadow(x + w / 2, y + h + 6, w * 0.55, 5) + rect(x - 8, y + h - 12, 10, 12, 2, 'il-sh2') + rect(x + w - 2, y + h - 12, 10, 12, 2, 'il-sh2');
  s += body(x, y, w, h, 7, 'il-sh') + screw(x - 3, y + h - 6, 2) + screw(x + w + 3, y + h - 6, 2);
  for (let i = 0; i < n; i++) {
    const mx = x + 14 + i * mw;
    s += rect(mx + 2, y + 9, mw - 4, h - 18, 3, i < 2 ? 'il-pa' : 'il-sh2');
    if (i < 2) {
      s += rect(mx + 6, y + 15, mw - 12, h - 30, 2, 'il-dk');
      for (let k = 0; k < 4; k++) s += circ(mx + mw / 2, y + 21 + k * ((h - 42) / 3), 2.1, 'il-scr');
      s += led(mx + mw / 2, y + h - 14, 'il-gf', 2.2);
    } else s += path(`M${mx + mw / 2} ${y + 16}V${y + h - 16}`, 'il-mu');
  }
  return s + rect(x + 4, y + 20, 6, 10, 1.5, 'il-dk');
}

// the MSS: a sealed, vendor-made box with gas ports, USB, power button
export function mssBox(x, y, w = 150, h = 96, lock = false) {
  let s = shadow(x + w / 2, y + h + 6, w * 0.56, 5);
  s += rect(x + w * 0.22, y - 10, 14, 12, 2, 'il-sh2') + rect(x + w * 0.22 - 3, y - 15, 20, 6, 2, 'il-sh2');
  s += rect(x + w * 0.42, y - 10, 14, 12, 2, 'il-sh2') + rect(x + w * 0.42 - 3, y - 15, 20, 6, 2, 'il-sh2');
  s += body(x, y, w, h, 10, 'il-dk');
  s += rect(x + 12, y + 14, w * 0.5, h * 0.42, 4, 'il-screen', ' style="stroke:var(--il-paper,#fff);stroke-opacity:.15"');
  s += curveScreen(x + 12, y + 14, w * 0.5, h * 0.42, 'il-o');
  s += slots(x + 12, y + h * 0.66, 3, w * 0.5, 7, 3);
  s += circ(x + w - 28, y + 30, 11, 'il-sh2') + path(`M${x + w - 28} ${y + 24}v6M${x + w - 33.5} ${y + 27}a7 7 0 1 0 11 0`, 'il-ln', ' style="stroke-width:1.8"');
  s += led(x + w - 28, y + 52, 'il-gf', 2.6);
  s += rect(x + w - 2, y + h - 32, 8, 14, 2, 'il-sh2');
  s += screw(x + 7, y + 7, 2) + screw(x + w - 7, y + 7, 2) + screw(x + 7, y + h - 7, 2) + screw(x + w - 7, y + h - 7, 2);
  if (lock) s += padlock(x + w - 10, y - 6, 0.9);
  return s;
}

export function padlock(x, y, k = 1) {
  return g(`translate(${x} ${y}) scale(${k})`,
    path('M-9 0V-8a9 9 0 0 1 18 0V0', 'il-o', ' style="stroke-width:4"'),
    rect(-14, -2, 28, 24, 5, 'il-of'), circ(0, 8, 3.5, 'il-pa', ' style="stroke:none"'), rect(-1.4, 9, 2.8, 7, 1.2, 'il-pa', ' style="stroke:none"'));
}

// Arduino Nano on a PCA9685-style carrier
export function arduino(x, y, w = 120, h = 58) {
  let s = shadow(x + w / 2, y + h + 6, w * 0.55, 4);
  s += rect(x, y, w, h, 5, 'il-tl');
  for (let i = 0; i < 4; i++) s += circ(i % 2 ? x + w - 6 : x + 6, i < 2 ? y + 6 : y + h - 6, 2.4, 'il-pa');
  s += rect(x + 18, y + 12, w * 0.52, h - 24, 3, 'il-sh', ' style="fill:var(--il-teal,#0ca678);fill-opacity:.35"');
  s += rect(x + 18 + w * 0.14, y + 21, w * 0.22, h - 42, 2, 'il-dk');
  for (let i = 0; i < 12; i++) s += rect(x + 20 + i * ((w * 0.52 - 4) / 12), y + 9, 3, 4, 0.6, 'il-af');
  for (let i = 0; i < 12; i++) s += rect(x + 20 + i * ((w * 0.52 - 4) / 12), y + h - 13, 3, 4, 0.6, 'il-af');
  s += rect(x - 6, y + h / 2 - 6, 12, 12, 2, 'il-sh2');
  s += vslots(x + w - 26, y + 14, 4, 16, 5, 2.6) + vslots(x + w - 26, y + h - 30, 4, 16, 5, 2.6);
  s += led(x + w * 0.74, y + h / 2, 'il-rf', 2.2);
  return s;
}

// servo-driven 8-way valve: round manifold with 8 ports, servo above driving the stem
export function servoValve(x, y, k = 1) {
  const ports = Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 + 22.5);
    return g(`rotate(${a} 0 30)`, rect(-2.6, 30 - 44, 5.2, 18, 1.5, 'il-pa'), rect(-4.2, 30 - 36, 8.4, 5, 1.5, 'il-sh2'));
  }).join('');
  return g(`translate(${x} ${y}) scale(${k})`,
    shadow(0, 70, 34, 4),
    ports,
    circ(0, 30, 28, 'il-pa'), circ(0, 30, 17, 'il-sh'), circ(0, 30, 7, 'il-sh2'),
    rect(-3, -2, 6, 26, 2, 'il-sh2'),
    rect(-28, -24, 56, 7, 2.5, 'il-bl'), rect(-20, -34, 40, 26, 5, 'il-bl'),
    screw(-24, -20.5, 1.5), screw(24, -20.5, 1.5),
    circ(10, -34, 5, 'il-pa'), path('M10 -34L-8 -42', 'il-ln', ' style="stroke-width:4.5"'), circ(10, -34, 1.8, 'il-dk'),
    path('M-12 -14h14', 'il-b', ' style="stroke-width:1.6"'));
}

// a small sample bottle (bubbler); bottom centre at (cx, by)
export function bottle(cx, by, w = 34, h = 62, opts = {}) {
  const x = cx - w / 2, top = by - h;
  let s = shadow(cx, by + 2, w * 0.7, 3.5);
  s += path(`M${x} ${by - 6}V${top + 16}Q${x} ${top + 9} ${cx - 7} ${top + 7}V${top}H${cx + 7}V${top + 7}Q${x + w} ${top + 9} ${x + w} ${top + 16}V${by - 6}Q${x + w} ${by} ${x + w - 6} ${by}H${x + 6}Q${x} ${by} ${x} ${by - 6}Z`, 'il-glass');
  if (opts.liquid !== false) s += path(`M${x + 2.5} ${by - h * 0.45}H${x + w - 2.5}V${by - 6}Q${x + w - 2.5} ${by - 2.5} ${x + w - 7} ${by - 2.5}H${x + 7}Q${x + 2.5} ${by - 2.5} ${x + 2.5} ${by - 6}Z`, opts.liqCls || 'il-liq');
  s += rect(cx - 10, top - 7, 20, 9, 2.5, 'il-dk');
  s += rect(x + 4, top + 18, 4, h * 0.4, 2, 'il-hl', ' style="stroke:none"');
  if (opts.tubes) s += path(`M${cx - 4} ${top - 7}V${by - 10}`, 'il-ln') + path(`M${cx + 4} ${top - 7}V${top - 16}`, 'il-ln');
  if (opts.drops) for (const [dx, dy, r] of opts.drops) s += circ(cx + dx, top + dy, r, 'il-bl');
  if (opts.bubbles) for (const [dx, dy, r] of opts.bubbles) s += circ(cx + dx, by - dy, r, 'il-pa', ' style="stroke:var(--il-teal,#0ca678);stroke-width:1.2"');
  return s;
}

// browser window with a live chart
export function browser(x, y, w, h) {
  return (
    shadow(x + w / 2, y + h + 8, w * 0.5, 5) +
    rect(x, y, w, h, 9, 'il-pa') + path(`M${x} ${y + 22}H${x + w}`, 'il-ln') +
    circ(x + 13, y + 11, 3.4, 'il-rf') + circ(x + 25, y + 11, 3.4, 'il-af') + circ(x + 37, y + 11, 3.4, 'il-gf') +
    rect(x + 52, y + 6, w * 0.45, 10, 5, 'il-sh', ' style="stroke:none"') +
    rect(x + 10, y + 32, w * 0.24, h - 42, 4, 'il-sh', ' style="stroke:none"') +
    [0, 1, 2, 3].map((i) => rect(x + 16, y + 40 + i * 13, w * 0.24 - 12, 6, 3, 'il-pa', ' style="stroke:none"')).join('') +
    rect(x + 16, y + h - 26, w * 0.24 - 12, 12, 4, 'il-bf') +
    rect(x + w * 0.3, y + 32, w * 0.66, h - 42, 4, 'il-sh', ' style="stroke:none;opacity:.6"') +
    curveScreen(x + w * 0.3, y + 32, w * 0.66, h - 42, 'il-b')
  );
}

export function terminal(x, y, w, h) {
  let s = shadow(x + w / 2, y + h + 8, w * 0.5, 5) + rect(x, y, w, h, 9, 'il-dk') + rect(x + 4, y + 22, w - 8, h - 26, 5, 'il-screen');
  s += circ(x + 13, y + 11, 3.4, 'il-sh2') + circ(x + 25, y + 11, 3.4, 'il-sh2') + circ(x + 37, y + 11, 3.4, 'il-sh2');
  s += path(`M${x + 16} ${y + 36}l8 6l-8 6`, 'il-t', ' style="stroke-width:2.6"');
  const rows = [[0.55, 'il-t'], [0.4, 'il-mu'], [0.62, 'il-mu'], [0.3, 'il-b']];
  rows.forEach(([f, c], i) => (s += path(`M${x + (i ? 16 : 32)} ${y + 42 + i * 13}h${(w - 48) * f}`, c, ' style="stroke-width:3"')));
  s += sparkle(x + w - 26, y + h - 24, 9);
  return s;
}

export const sparkle = (x, y, r, cls = 'il-of') =>
  path(`M${x} ${y - r}C${x + r * 0.15} ${y - r * 0.15} ${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y}C${x + r * 0.15} ${y + r * 0.15} ${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r}C${x - r * 0.15} ${y + r * 0.15} ${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y}C${x - r * 0.15} ${y - r * 0.15} ${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r}Z`, cls);

export const person = (x, y, k = 1, cls = 'il-dk') =>
  g(`translate(${x} ${y}) scale(${k})`, circ(0, -14, 10, cls), path('M-18 16C-18 -2 18 -2 18 16Z', cls));

// small desktop PC: monitor + stand
export function pc(x, y, w = 96) {
  const h = w * 0.62;
  return (
    shadow(x + w / 2, y + h + 22, w * 0.45, 4) +
    rect(x, y, w, h, 7, 'il-dk') + rect(x + 6, y + 6, w - 12, h - 14, 3, 'il-screen') +
    curveScreen(x + 6, y + 6, w - 12, h - 14, 'il-b') +
    path(`M${x + w / 2 - 8} ${y + h}L${x + w / 2 - 12} ${y + h + 16}H${x + w / 2 + 12}L${x + w / 2 + 8} ${y + h}Z`, 'il-sh2') +
    rect(x + w / 2 - 24, y + h + 15, 48, 6, 3, 'il-sh2')
  );
}

// server / hub unit
export function hub(x, y, w, h) {
  let s = shadow(x + w / 2, y + h + 8, w * 0.5, 6) + body(x, y, w, h, 10, 'il-dk');
  s += rect(x + 14, y + 14, w * 0.34, h - 28, 4, 'il-screen');
  for (let i = 0; i < 4; i++) s += rect(x + 22, y + 20 + i * ((h - 40) / 3), w * 0.34 - 16, 4, 2, i === 0 ? 'il-bf' : 'il-mut');
  s += slots(x + w * 0.46, y + 16, 5, w * 0.26, (h - 32) / 4.4, 3.4);
  for (let i = 0; i < 3; i++) s += led(x + w - 40 + i * 12, y + h / 2, i === 1 ? 'il-af' : 'il-gf', 3);
  s += screw(x + 7, y + 7, 2) + screw(x + w - 7, y + 7, 2) + screw(x + 7, y + h - 7, 2) + screw(x + w - 7, y + h - 7, 2);
  return s;
}

// a cable with a plug at each end; d is the centreline
export const cable = (d, cls = 'il-cable') => path(d, cls);
export const plug = (x, y, dir = 'down', cls = 'il-sh2') => {
  const v = dir === 'down' || dir === 'up';
  return v ? rect(x - 6, y - 5, 12, 10, 2, cls) : rect(x - 5, y - 6, 10, 12, 2, cls);
};
export const arrowHead = (x, y, ang, cls = 'il-mut', s = 9) =>
  g(`translate(${x} ${y}) rotate(${ang})`, path(`M${-s} ${-s * 0.6}L0 0L${-s} ${s * 0.6}Z`, cls));
