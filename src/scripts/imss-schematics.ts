// Looping schematics for the iMSS post (metachow line style: ink outlines on paper, near-square
// corners, no shadows; sky = data and the network, seal = the AI, ochre / teal = sample / water,
// the three hardware kinds = sky / ochre / teal). Registered with imss-figs.ts.
import { registerFig, kit, L, EN } from './imss-figs';

const { add, raw, root, drive, seg, ease, easeOut, lerp, clamp, fade, along, f1 } = kit;

// ---------- line-art kit (strings) ----------
const R = (x: number, y: number, w: number, h: number, cls = 'o', r = 2, st = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"${st ? ` style="${st}"` : ''}/>`;
const C = (cx: number, cy: number, r: number, cls = 'o', st = '') =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}"${st ? ` style="${st}"` : ''}/>`;
const P = (d: string, cls = 'ln', st = '') => `<path d="${d}" class="${cls}"${st ? ` style="${st}"` : ''}/>`;
const T = (x: number, y: number, s: string, cls = 't-mu', anchor = 'middle') =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${s}</text>`;

const sparkle = (x: number, y: number, r: number, cls = 'f-seal') => {
  const k = r * 0.18;
  return P(`M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`, cls);
};
const person = (x: number, y: number, k = 1, cls = 'f-ink') =>
  `<g transform="translate(${x} ${y}) scale(${k})">${C(0, -13, 8, cls)}${P('M-15 14C-15 -1 15 -1 15 14Z', cls)}</g>`;
const laptop = (x: number, y: number, w: number, screen = '') => {
  const h = w * 0.6;
  return R(x, y, w, h, 'o', 3) + R(x + 6, y + 6, w - 12, h - 12, 'scr', 1) + screen +
    P(`M${x - w * 0.08} ${y + h}H${x + w * 1.08}L${x + w * 1.03} ${y + h + 7}H${x - w * 0.03}Z`, 'o');
};
const monitor = (x: number, y: number, w: number, screen = '') => {
  const h = w * 0.6;
  return R(x, y, w, h, 'o', 3) + R(x + 6, y + 6, w - 12, h - 12, 'scr', 1) + screen +
    P(`M${x + w / 2} ${y + h}V${y + h + 12}M${x + w / 2 - 20} ${y + h + 12}H${x + w / 2 + 20}`, 'ln');
};
// a step-response trace on a screen area
const trace = (x: number, y: number, w: number, h: number, cls = 's-sky') =>
  P(`M${x + w * 0.06} ${y + h * 0.75}H${x + w * 0.22}C${x + w * 0.25} ${y + h * 0.3} ${x + w * 0.38} ${y + h * 0.28} ${x + w * 0.46} ${y + h * 0.3}L${x + w * 0.5} ${y + h * 0.72}H${x + w * 0.58}C${x + w * 0.61} ${y + h * 0.22} ${x + w * 0.74} ${y + h * 0.2} ${x + w * 0.82} ${y + h * 0.22}L${x + w * 0.86} ${y + h * 0.72}H${x + w * 0.94}`, cls, 'stroke-width:1.6');
const doc = (x: number, y: number, w = 40, h = 50) =>
  P(`M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`, 'o') + P(`M${x + w - 12} ${y}V${y + 12}H${x + w}`, 'ln-t') +
  [0, 1, 2, 3].map((i) => P(`M${x + 7} ${y + 20 + i * 7}h${i === 3 ? (w - 14) * 0.5 : w - 14}`, 'ln-mu')).join('');
const daq = (x: number, y: number, w = 120, h = 60) => {
  let s = R(x, y, w, h, 'o', 2);
  const mw = (w - 16) / 4;
  for (let i = 0; i < 4; i++) {
    s += R(x + 8 + i * mw + 2, y + 8, mw - 4, h - 16, i < 2 ? 'o-p' : 'o', 1);
    if (i < 2) for (let k = 0; k < 3; k++) s += C(x + 8 + i * mw + mw / 2, y + 18 + k * 12, 2, 'f-ink');
  }
  return s;
};
const mfc = (x: number, y: number, w = 70, h = 34) =>
  R(x - 6, y + h / 2 - 4, 6, 8, 'o', 1) + R(x + w, y + h / 2 - 4, 6, 8, 'o', 1) + R(x, y, w, h, 'o', 2) +
  R(x + 8, y + 8, 26, 12, 'scr', 1) + P(`M${x + 12} ${y + 14}h5m3 0h5m3 0h4`, 's-sky', 'stroke-width:2') + C(x + w - 12, y + 14, 2.5, 'f-sky');
const lock = (x: number, y: number, k = 1, cls = 'f-ochre', scls = 's-ochre') =>
  `<g transform="translate(${x} ${y}) scale(${k})">${P('M-6 0V-6a6 6 0 0 1 12 0V0', scls, 'stroke-width:2.6')}${R(-9, -1, 18, 15, cls, 2)}</g>`;
const mss = (x: number, y: number, w = 120, h = 70, locked = false) =>
  R(x + w * 0.22, y - 9, 12, 9, 'o', 1) + R(x + w * 0.42, y - 9, 12, 9, 'o', 1) +
  R(x, y, w, h, 'o', 2) + R(x + 10, y + 10, w * 0.52, h * 0.5, 'scr', 1) + trace(x + 10, y + 10, w * 0.52, h * 0.5, 's-sky') +
  C(x + w - 22, y + 22, 8, 'o') + P(`M${x + w - 22} ${y + 17}v5`, 'ln-t') + C(x + w - 22, y + 44, 2.6, 'f-sky') +
  [0, 1].map((i) => P(`M${x + 10} ${y + h * 0.72 + i * 7}h${w * 0.52}`, 'ln-mu')).join('') +
  (locked ? lock(x + w - 6, y - 4, 1) : '');
const arduino = (x: number, y: number, w = 100, h = 52) => {
  let s = R(x, y, w, h, 'o', 2) + R(x + 16, y + 12, w * 0.5, h - 24, 'o-p', 1) + R(x + 16 + w * 0.15, y + 19, w * 0.2, h - 38, 'o-ink', 1);
  for (let i = 0; i < 10; i++) s += R(x + 18 + i * (w * 0.5 - 4) / 10, y + 6, 2.4, 3.5, 'f-ink', 0) + R(x + 18 + i * (w * 0.5 - 4) / 10, y + h - 9, 2.4, 3.5, 'f-ink', 0);
  for (let i = 0; i < 4; i++) s += R(x + w - 24 + i * 5, y + 12, 2.6, h - 24, 'f-ink', 1);
  return s;
};
const valve8 = (cx: number, cy: number, r = 22) => {
  let s = '';
  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 + 22.5) * Math.PI) / 180;
    s += P(`M${f1(cx + Math.sin(a) * r)} ${f1(cy - Math.cos(a) * r)}L${f1(cx + Math.sin(a) * (r + 9))} ${f1(cy - Math.cos(a) * (r + 9))}`, 'ln', 'stroke-width:3');
  }
  return s + C(cx, cy, r, 'o') + C(cx, cy, r * 0.45, 'o-p') + R(cx - 16, cy - r - 26, 32, 18, 'o', 2) + P(`M${cx} ${cy - r - 8}V${cy - r * 0.45}`, 'ln');
};
const server = (x: number, y: number, w = 140, h = 60) =>
  R(x, y, w, h, 'o', 2) + R(x + 10, y + 10, w * 0.36, h - 20, 'scr', 1) +
  [0, 1, 2].map((i) => P(`M${x + 16} ${y + 18 + i * 10}h${w * 0.36 - 12}`, i ? 'ln-mu' : 's-sky', 'stroke-width:2')).join('') +
  [0, 1, 2, 3].map((i) => P(`M${x + w * 0.52} ${y + 14 + i * 9}h${w * 0.24}`, 'ln-mu')).join('');
const browserWin = (x: number, y: number, w: number, h: number) =>
  R(x, y, w, h, 'o', 2) + P(`M${x} ${y + 16}H${x + w}`, 'ln-t') + [0, 1, 2].map((i) => C(x + 9 + i * 9, y + 8, 2.2, 'f-mu')).join('') +
  R(x + 8, y + 24, w * 0.26, h - 32, 'o-p', 1) + [0, 1, 2].map((i) => P(`M${x + 13} ${y + 33 + i * 9}h${w * 0.26 - 10}`, 'ln-mu')).join('') +
  trace(x + w * 0.32, y + 22, w * 0.64, h - 28, 's-sky');
const termWin = (x: number, y: number, w: number, h: number) =>
  R(x, y, w, h, 'scr', 2) + P(`M${x + 12} ${y + 14}l7 6l-7 6`, 's-seal', 'stroke-width:2.2');
const bottleShape = (cx: number, by: number, w: number, h: number) => {
  const x = cx - w / 2, top = by - h;
  return P(`M${x} ${by - 4}V${top + 22}Q${x} ${top + 14} ${cx - 10} ${top + 12}V${top}H${cx + 10}V${top + 12}Q${x + w} ${top + 14} ${x + w} ${top + 22}V${by - 4}Q${x + w} ${by} ${x + w - 4} ${by}H${x + 4}Q${x} ${by} ${x} ${by - 4}Z`, 'o');
};

// ---------- 1. chat AI vs agent ----------
registerFig('agent', (stage) => {
  const svg = root(stage, 330);
  raw(svg,
    R(12, 12, 382, 306, 'card', 4) + R(406, 12, 382, 306, 'card', 4) +
    T(203, 302, L('聊天式 AI：它出主意，你动手', 'Chat AI: it advises, you do the work')) + T(597, 302, L('Agent：自己动手、看结果，不对再来一轮', 'Agent: acts, checks, and goes again if wrong')) +
    // left: chat window
    R(32, 40, 214, 170, 'o', 3) + P('M32 58H246', 'ln-t') + [0, 1, 2].map((i) => C(42 + i * 9, 49, 2.2, 'f-mu')).join('') +
    // left: person + instrument
    mss(262, 214, 104, 58),
  );
  const user1 = raw(svg, R(150, 68, 84, 22, 'o-p', 2) + P('M160 79h60', 'ln-mu'));
  const ai = raw(svg, R(44, 100, 150, 76, 'card', 2, 'stroke:var(--mc-line-strong)') + sparkle(56, 112, 6));
  const code = [0, 1, 2].map((i) => add(svg, 'path', { class: 's-sky', d: '', style: 'stroke-width:2.2' }));
  const user2 = raw(svg, R(150, 182, 84, 22, 'o-p', 2) + T(192, 197, L('报错了……', 'error…'), 't-mu t-sm'));
  const arrow = add<SVGPathElement>(svg, 'path', { class: 'ln-mu dash', d: 'M246 128C276 128 290 132 304 146' });
  const hand = raw(svg, person(318, 170, 1.15));
  const arm = add(svg, 'path', { class: 'ln', d: 'M330 176L312 210', style: 'stroke-width:3' });
  const scr = raw(svg, trace(272, 224, 54, 29, 's-ochre'));
  const pk = add(svg, 'rect', { width: 9, height: 9, class: 'f-ink' });
  // right: agent
  raw(svg,
    doc(436, 50) + T(456, 116, L('文件', 'File')) +
    R(694, 44, 72, 54, 'o', 2) + P('M704 52V88H758', 'ln-t') + T(730, 116, L('结果', 'Result')) +
    mss(546, 222, 100, 56) + T(676, 262, L('仪器', 'Instrument'), 't-mu', 'start'),
  );
  const P1 = add<SVGPathElement>(svg, 'path', { class: 'hair', d: 'M520 118C500 112 488 104 480 98' });
  const P2 = add<SVGPathElement>(svg, 'path', { class: 'hair', d: 'M596 196V218' });
  const P3 = add<SVGPathElement>(svg, 'path', { class: 'hair', d: 'M646 246C716 246 730 190 730 100' });
  const P4 = add<SVGPathElement>(svg, 'path', { class: 'hair', d: 'M716 98C706 112 694 120 678 124' });
  raw(svg, termWin(514, 104, 166, 92) + sparkle(664, 178, 7));
  const tl = [0, 1, 2].map(() => add(svg, 'path', { class: 's-sky', d: '', style: 'stroke-width:2.2' }));
  const chart = add(svg, 'path', { class: 's-sky', d: '', style: 'stroke-width:2' });
  const mark = add(svg, 'text', { class: 't t-b', x: 752, y: 64, 'text-anchor': 'middle' }, '');
  const round = add(svg, 'text', { class: 't', x: 597, y: 72, 'text-anchor': 'middle' }, '');
  const led = add(svg, 'circle', { cx: 624, cy: 252, r: 5, class: 'f-seal', opacity: 0 });
  const dot = add(svg, 'circle', { r: 5, class: 'f-seal' });
  const curves = [
    'M708 84C716 60 722 80 730 66S744 82 752 58',
    'M708 84C716 70 724 74 732 66S744 70 752 62',
    'M708 84C712 64 720 60 730 60S746 60 752 60',
  ];
  drive(stage, (t) => {
    // left loop (9 s)
    fade(user1, seg(t, 0.2, 0.6));
    fade(ai, seg(t, 0.9, 1.3));
    code.forEach((c, i) => {
      const u = seg(t, 1.3 + i * 0.35, 1.65 + i * 0.35);
      c.setAttribute('d', u > 0 ? `M70 ${126 + i * 16}h${f1([100, 74, 110][i] * u)}` : '');
    });
    const goU = seg(t, 2.6, 3.4), backU = seg(t, 5.2, 6.0);
    const moving = (goU > 0 && goU < 1) || (backU > 0 && backU < 1);
    const p = along(arrow, goU > 0 && goU < 1 ? ease(goU) : 1 - ease(backU));
    pk.setAttribute('x', String(f1(p.x - 4.5)));
    pk.setAttribute('y', String(f1(p.y - 4.5)));
    fade(pk, moving ? 1 : 0);
    fade(arm, seg(t, 3.5, 3.8) * (1 - seg(t, 4.9, 5.1)));
    fade(scr, seg(t, 3.8, 4.4) * (1 - seg(t, 8.75, 9)));
    fade(user2, seg(t, 6.1, 6.5));
    const out = 1 - seg(t, 8.75, 9);
    [user1, ai, user2, ...code].forEach((e) => e.setAttribute('opacity', String(Math.min(Number(e.getAttribute('opacity') ?? 1), out))));
    fade(hand, 1);
    // right loop: three rounds of 3 s
    const r = Math.min(2, Math.floor(t / 3)), u = t - r * 3;
    round.textContent = L(`第 ${r + 1} 轮`, `Round ${r + 1}`);
    let q: DOMPoint | null = null;
    if (u < 0.7) { const v = seg(u, 0, 0.7); q = along(P1, v < 0.5 ? ease(v * 2) : 1 - ease(v * 2 - 1)); }
    else if (u < 1.2) q = along(P2, ease(seg(u, 0.7, 1.2)));
    else if (u < 2.0) q = along(P3, ease(seg(u, 1.2, 2.0)));
    else if (u < 2.5) q = along(P4, ease(seg(u, 2.0, 2.5)));
    if (q) { dot.setAttribute('cx', String(f1(q.x))); dot.setAttribute('cy', String(f1(q.y))); }
    fade(dot, q ? 1 : 0);
    fade(led, u > 1.15 && u < 1.9 ? 0.5 + 0.5 * Math.cos(u * 18) : 0);
    const cu = seg(u, 1.9, 2.3);
    chart.setAttribute('d', cu > 0 || u > 2.3 ? curves[r] : '');
    fade(chart, cu > 0 ? cu : 0);
    mark.textContent = u > 2.2 ? (r < 2 ? '✕' : '✓') : '';
    mark.setAttribute('style', r < 2 ? 'fill:var(--mc-muted)' : 'fill:var(--mc-ink)');
    tl.forEach((e, i) => {
      const done = i < r || (i === r && u > 2.6);
      const w = i === r ? seg(u, 2.4, 2.6) : done ? 1 : 0;
      e.setAttribute('d', w > 0 ? `M${532} ${140 + i * 14}h${f1([110, 84, 124][i] * w)}` : '');
    });
  }, { dur: 9, loop: true, still: 8.7 });
});

// ---------- 2. three kinds of hardware, one computer ----------
registerFig('hardware-kinds', (stage) => {
  const svg = root(stage, 372);
  const cards: [number, string, string, string, string][] = [
    [16, 'var(--mc-sky)', L('商用', 'Commercial'), L('NI 采集卡 + 流量控制器', 'NI DAQ + flow controllers'), daq(36, 104, 112, 58) + mfc(168, 116, 64, 32)],
    [278, 'var(--mc-ochre)', L('厂家私有', 'Closed vendor device'), L('MSS 传感器', 'MSS sensor'), mss(338, 96, 124, 70, true)],
    [540, 'var(--mc-teal)', L('自制', 'Home-made'), L('Arduino + 舵机阀', 'Arduino + servo valves'), arduino(556, 106, 100, 52) + valve8(724, 136, 20)],
  ];
  let s = '';
  for (const [x, c, a, b, dev] of cards) {
    s += R(x, 16, 244, 172, 'card', 4) + `<rect x="${x}" y="16" width="244" height="4" style="fill:${c}"/>` +
      T(x + 16, 46, a, 't t-b', 'start') + T(x + 16, 66, b, 't-mu', 'start') + dev;
  }
  s += monitor(352, 266, 96) + T(400, 362, L('同一台电脑', 'One computer'));
  raw(svg, s);
  const cab = [
    'M138 188C138 252 330 236 372 270',
    'M400 188V264',
    'M662 188C662 252 470 236 428 270',
  ].map((d) => add<SVGPathElement>(svg, 'path', { class: 'ln-mu', d }));
  // three traces on the screen, stepping together
  const scrX = 360, scrY = 274, scrW = 80, scrH = 42;
  const tr = ['var(--mc-sky)', 'var(--mc-ochre)', 'var(--mc-teal)'].map((c) => add(svg, 'path', { d: '', style: `fill:none;stroke:${c};stroke-width:1.6` }));
  const shapes = ['sq', 'tri', 'ci'];
  const cols = ['f-sky', 'f-ochre', 'f-teal'];
  const pk = cab.map((_, k) => [0, 1, 2].map(() => {
    const sh = shapes[k];
    return sh === 'sq' ? add(svg, 'rect', { width: 9, height: 9, class: cols[k] })
      : sh === 'tri' ? add(svg, 'path', { d: 'M0 6L6 -5H-6Z', class: cols[k] })
      : add(svg, 'circle', { r: 4.8, class: cols[k] });
  }));
  drive(stage, (t) => {
    pk.forEach((ps, k) => ps.forEach((e, i) => {
      const u = ((t / 2.4 + i / 3 + k * 0.11) % 1);
      const p = along(cab[k], u);
      if (e.tagName === 'rect') { e.setAttribute('x', String(f1(p.x - 4.5))); e.setAttribute('y', String(f1(p.y - 4.5))); }
      else if (e.tagName === 'circle') { e.setAttribute('cx', String(f1(p.x))); e.setAttribute('cy', String(f1(p.y))); }
      else e.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y)})`);
      fade(e, Math.min(seg(u, 0, 0.08), 1 - seg(u, 0.9, 1)));
    }));
    // a shared clock: every 1.2 s all three traces take the same step
    const ph = (t % 4.8) / 4.8;
    tr.forEach((e, k) => {
      let d = '';
      const n = 40;
      for (let i = 0; i <= n; i++) {
        const x = scrX + 4 + (i / n) * (scrW - 8);
        const v = Math.floor(((i / n) + ph) * 4) % 2;
        const y = scrY + 8 + k * 11 + (v ? 0 : 7);
        d += (i ? 'L' : 'M') + f1(x) + ' ' + y;
      }
      e.setAttribute('d', d);
    });
  }, { dur: 4.8, loop: true, still: 1 });
});

// ---------- 3. one conductor, three translators ----------
registerFig('layers', (stage) => {
  const svg = root(stage, 432);
  raw(svg,
    R(16, 16, 768, 112, 'card', 4) + R(16, 140, 768, 98, 'card', 4) + R(16, 250, 768, 166, 'card', 4) +
    T(30, 38, L('人 · AI', 'People · AI'), 't-mu', 'start') + T(30, 162, L('服务程序（唯一的指挥）', 'Server (the one conductor)'), 't-mu', 'start') + T(30, 272, L('驱动（翻译） · 设备', 'Drivers (translators) · devices'), 't-mu', 'start') +
    person(92, 96, 1.1) + browserWin(126, 40, 196, 78) +
    termWin(478, 40, 196, 78) + [0, 1, 2].map((i) => P(`M${498} ${66 + i * 13}h${[120, 90, 140][i]}`, 's-sky', 'stroke-width:2')).join('') + sparkle(704, 80, 9) +
    server(330, 168, 140, 58) + R(496, 156, 272, 76, 'o-p', 2) +
    [[160, 'var(--mc-sky)'], [400, 'var(--mc-ochre)'], [640, 'var(--mc-teal)']].map(([x, c]) =>
      R((x as number) - 44, 286, 88, 24, 'o', 2, `stroke:${c};stroke-width:2`) + T(x as number, 303, L('驱动', 'driver'), 't t-sm')).join('') +
    daq(100, 334, 120, 58) + mss(344, 334, 112, 62) + arduino(560, 340, 90, 48) + valve8(712, 372, 18) +
    P('M400 226V256M160 256H640M160 256V286M400 256V286M640 256V286M160 310V334M400 310V325M640 310V340', 'ln-mu'),
  );
  const toServerH = add<SVGPathElement>(svg, 'path', { class: 'ln-mu', d: 'M224 118C224 146 368 140 368 168' });
  const toServerA = add<SVGPathElement>(svg, 'path', { class: 'ln-mu', d: 'M576 118C576 146 432 140 432 168' });
  const down = ['M400 226V256H160V334', 'M400 226V325', 'M400 226V256H640V340'].map((d) => add<SVGPathElement>(svg, 'path', { d, style: 'fill:none;stroke:none' }));
  const ledAt = [[200, 344], [412, 378], [636, 350]].map(([x, y]) => add(svg, 'circle', { cx: x, cy: y, r: 4, class: 'f-sky', opacity: 0 }));
  const flashH = add(svg, 'rect', { x: 126, y: 40, width: 196, height: 78, rx: 2, style: 'fill:none;stroke:var(--mc-sky);stroke-width:3', opacity: 0 });
  const flashA = add(svg, 'rect', { x: 478, y: 40, width: 196, height: 78, rx: 2, style: 'fill:none;stroke:var(--mc-sky);stroke-width:3', opacity: 0 });
  const dH = add(svg, 'circle', { r: 5.5, class: 'f-ink' });
  const dA = add(svg, 'circle', { r: 5.5, class: 'f-seal' });
  const dDown = down.map(() => add(svg, 'circle', { r: 5, class: 'f-sky' }));
  const upH = add(svg, 'circle', { r: 5, class: 'f-sky' });
  const upA = add(svg, 'circle', { r: 5, class: 'f-sky' });
  const reject = add(svg, 'text', { class: 't t-b', x: 452, y: 160, style: 'fill:var(--mc-seal);font-size:22px', 'text-anchor': 'middle' }, '✕');
  const LOG: [number, string, string][] = [
    [1.1, 'f-ink', L('人：开始测量 方案 A', 'Person: start run plan A')],
    [2.4, 'f-seal', L('AI：查询状态', 'AI: query status')],
    [2.9, 'f-sky', L('同步下发：阀门、流量、采集', 'In step: valves, flows, acquisition')],
    [4.2, 'f-sky', L('状态同步给人和 AI', 'State sent to person and AI')],
    [6.0, 'f-seal', L('AI：切换阀门 → 拒绝（测量中）', 'AI: switch valve → refused (running)')],
  ];
  const logG = add(svg, 'g');
  const put = (c: SVGElement, p: DOMPoint) => { c.setAttribute('cx', String(f1(p.x))); c.setAttribute('cy', String(f1(p.y))); };
  let lastN = -1;
  drive(stage, (t) => {
    const a = seg(t, 0.3, 1.1); put(dH, along(toServerH, ease(a))); fade(dH, a > 0 && a < 1 ? 1 : 0);
    const b = seg(t, 1.6, 2.4), b2 = seg(t, 5.2, 6.0);
    put(dA, along(toServerA, ease(b > 0 && b < 1 ? b : b2))); fade(dA, (b > 0 && b < 1) || (b2 > 0 && b2 < 1) ? 1 : 0);
    const c = seg(t, 2.9, 3.8);
    dDown.forEach((e, i) => { put(e, along(down[i], ease(c))); fade(e, c > 0 && c < 1 ? 1 : 0); });
    ledAt.forEach((e) => fade(e, t > 3.8 && t < 4.6 ? 1 : 0));
    const d = seg(t, 4.2, 5.0);
    put(upH, along(toServerH, 1 - ease(d))); put(upA, along(toServerA, 1 - ease(d)));
    fade(upH, d > 0 && d < 1 ? 1 : 0); fade(upA, d > 0 && d < 1 ? 1 : 0);
    fade(flashH, t > 5.0 && t < 5.6 ? 1 - seg(t, 5.0, 5.6) : 0); fade(flashA, t > 5.0 && t < 5.6 ? 1 - seg(t, 5.0, 5.6) : 0);
    fade(reject, t > 6.0 && t < 7.4 ? 1 : 0);
    const n = LOG.filter(([at]) => t >= at).length;
    if (n !== lastN) {
      lastN = n;
      const show = LOG.slice(0, n).slice(-3);
      logG.innerHTML = show.map(([, cls, s], i) => R(508, 171 + i * 21, 8, 8, cls, 1) + T(524, 179 + i * 21, s, 't t-sm', 'start')).join('');
    }
  }, { dur: 8, loop: true, still: 6.5 });
});

// ---------- 4. the private network ----------
registerFig('tailscale', (stage) => {
  const svg = root(stage, 360);
  raw(svg,
    `<path d="M60 76Q60 30 106 30H566Q612 30 612 76V276Q612 322 566 322H106Q60 322 60 276Z" class="s-sky dash" style="stroke-width:1.6;fill:var(--mc-sky-soft);fill-opacity:.35"/>` +
    T(82, 56, L('私有网络（加密）', 'Private network (encrypted)'), 't', 'start') +
    laptop(104, 104, 112, trace(110, 110, 100, 55, 's-sky')) + R(228, 140, 26, 32, 'o', 3) + P('M236 140v-6h10v6', 'ln') + T(166, 196, L('出差中', 'Travelling')) +
    monitor(410, 76, 100, trace(416, 82, 88, 48, 's-sky')) + mss(522, 98, 66, 44) + T(500, 174, L('实验室', 'Lab')) +
    laptop(264, 222, 112, trace(270, 228, 100, 55, 's-sky')) + T(320, 314, L('同事', 'Colleague')) +
    person(728, 198, 1.1, 'f-ctx') + T(728, 244, L('外部', 'Outside')),
  );
  const links = [
    'M222 134C300 116 344 108 406 108',
    'M460 168C452 214 426 242 384 254',
    'M170 202C182 232 220 252 258 258',
  ].map((d) => add<SVGPathElement>(svg, 'path', { class: 'ln-mu', d }));
  raw(svg, T(318, 104, 'SSH', 't-mu t-sm') + T(462, 230, L('数据只读', 'read-only data'), 't-mu t-sm', 'start'));
  const out = add<SVGPathElement>(svg, 'path', { d: 'M706 196H614', style: 'fill:none;stroke:none' });
  const pk = links.flatMap((_, k) => [0, 1].map((i) => ({ k, i, e: add(svg, 'circle', { r: 4.5, class: 'f-sky' }) })));
  const intr = add(svg, 'circle', { r: 4.5, class: 'f-ctx' });
  const x = add(svg, 'text', { class: 't t-b', x: 612, y: 203, 'text-anchor': 'middle', style: 'fill:var(--mc-seal);font-size:18px' }, '✕');
  drive(stage, (t) => {
    for (const { k, i, e } of pk) {
      const u = (t / 3 + i * 0.5 + k * 0.17) % 1;
      const p = along(links[k], i ? 1 - u : u);
      e.setAttribute('cx', String(f1(p.x)));
      e.setAttribute('cy', String(f1(p.y)));
      fade(e, Math.min(seg(u, 0, 0.1), 1 - seg(u, 0.9, 1)));
    }
    const u = (t % 6) / 6;
    const v = u < 0.4 ? ease(u / 0.4) : u < 0.6 ? 1 - ease((u - 0.4) / 0.2) * 0.5 : 0.5;
    const p = along(out, v);
    intr.setAttribute('cx', String(f1(p.x)));
    intr.setAttribute('cy', String(f1(p.y)));
    fade(intr, u < 0.6 ? Math.min(1, u * 10) : 1 - seg(u, 0.6, 0.7));
    fade(x, u > 0.38 && u < 0.62 ? 1 : 0);
  }, { dur: 6, loop: true, still: 2.4 });
});

// ---------- 5. idle bottles take up water; purge first ----------
registerFig('fresh-bottle', (stage) => {
  const svg = root(stage, 300);
  const cx = 196, by = 238, bw = 76, bh = 126;
  raw(svg,
    T(46, 82, 'N₂', 't', 'middle') + P('M60 90H184V224', 'ln-mu', 'stroke-width:3') + P('M208 112V90H318V146', 'ln-mu', 'stroke-width:3') +
bottleShape(cx, by, bw, bh) +
    `<path d="M${cx - bw / 2 + 2} ${by - 52}H${cx + bw / 2 - 2}V${by - 4}Q${cx + bw / 2 - 2} ${by - 2} ${cx + bw / 2 - 6} ${by - 2}H${cx - bw / 2 + 6}Q${cx - bw / 2 + 2} ${by - 2} ${cx - bw / 2 + 2} ${by - 4}Z" style="fill:var(--mc-ochre);fill-opacity:.22"/>` +
    R(cx - 14, by - bh - 8, 28, 10, 'o-ink', 1) +
    R(284, 146, 70, 44, 'o', 2) + T(319, 210, L('空白通道', 'Blank channel'), 't-mu t-sm') + C(319, 168, 5, 'o') +
    R(420, 40, 362, 228, 'card', 4) + T(436, 64, L('空白通道的信号（示意）', 'Blank-channel signal (schematic)'), 't-mu', 'start') +
    P('M444 226H762', 'ln-t') + T(522, 250, L('直接测', 'Measured directly'), 't-mu') + T(686, 250, L('先吹扫', 'Purged first'), 't-mu'),
  );
  const phase = add(svg, 'text', { class: 't t-b', x: cx, y: 40, 'text-anchor': 'middle' }, '');
  const inlet = add<SVGPathElement>(svg, 'path', { d: 'M60 90H184V224', style: 'fill:none;stroke:none' });
  const outlet = add<SVGPathElement>(svg, 'path', { d: 'M208 112V90H318V146', style: 'fill:none;stroke:none' });
  // water molecules: home inside the bottle, start outside
  const rnd = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const N = 14;
  const dots = Array.from({ length: N }, (_, i) => ({
    hx: cx - 26 + rnd(i, 1) * 52, hy: by - 92 + rnd(i, 2) * 80,
    ox: i % 2 ? 96 + rnd(i, 3) * 40 : 252 + rnd(i, 3) * 24, oy: 140 + rnd(i, 4) * 90,
    e: add(svg, 'circle', { r: 4, class: 'f-teal' }),
  }));
  // which injection carries each molecule out (direct measurement: 5, 3, 2, 1, 1, 0 per injection)
  const leaveAt: number[] = [];
  [5, 3, 2, 1, 1, 0].forEach((n, j) => { for (let k = 0; k < n; k++) leaveAt.push(j); });
  while (leaveAt.length < N) leaveAt.push(-1);
  const carriers = Array.from({ length: 8 }, () => add(svg, 'circle', { r: 3.4, class: 'f-raised', style: 'stroke:var(--mc-ink);stroke-width:1' }));
  const H = [1, 0.62, 0.42, 0.28, 0.21, 0.17], FLAT = 0.16;
  const bars = [...H.map((h, i) => ({ x: 456 + i * 22, h, at: 3.3 + i * 0.66 })), ...H.map((_, i) => ({ x: 620 + i * 22, h: FLAT, at: 11.3 + i * 0.45 }))]
    .map((b) => ({ ...b, e: add(svg, 'rect', { x: b.x, width: 14, y: 226, height: 0, class: 'f-teal' }) }));
  const inj = (t: number) => { for (let j = 0; j < 6; j++) { const a = 3 + j * 0.66; if (t >= a && t < a + 0.6) return j; } return -1; };
  drive(stage, (t) => {
    phase.textContent = t < 3 ? L('闲置：瓶子吸进水汽', 'Idle: the bottle takes up water') : t < 7 ? L('直接测：空白信号逐次衰减', 'Measured directly: blank decays') : t < 9 ? L('再闲置', 'Idle again') : t < 11 ? L('先吹扫 15–20 min', 'Purge first, 15–20 min') : L('再测：空白一直是平的', 'Measured again: blank stays flat');
    const flowing = (t >= 3 && t < 7 && inj(t) >= 0) || (t >= 9 && t < 11) || (t >= 11 && t < 14);
    carriers.forEach((c, i) => {
      const u = (t * 0.9 + i / carriers.length) % 1;
      const p = u < 0.55 ? along(inlet, u / 0.55) : along(outlet, (u - 0.55) / 0.45);
      c.setAttribute('cx', String(f1(p.x)));
      c.setAttribute('cy', String(f1(p.y)));
      fade(c, flowing ? 1 : 0);
    });
    dots.forEach((d, i) => {
      // in: 0 outside -> 1 home; out: 0 home -> 1 at the sensor
      const enter1 = easeOut(seg(t, 0.2 + i * 0.15, 1.0 + i * 0.15));
      const j = leaveAt[i];
      const leave1 = j >= 0 ? ease(seg(t, 3 + j * 0.66, 3.6 + j * 0.66)) : 0;
      const enter2 = j >= 0 ? easeOut(seg(t, 7.2 + i * 0.1, 8.0 + i * 0.1)) : 1;
      const leave2 = ease(seg(t, 9.2 + i * 0.1, 9.9 + i * 0.1));
      let x: number, y: number, o = 1;
      if (t < 3 || (leave1 === 0 && t < 9.2)) { x = lerp(d.ox, d.hx, enter1); y = lerp(d.oy, d.hy, enter1); }
      else if (t < 7.2) {
        if (leave1 >= 1) { x = d.ox; y = d.oy; o = 0; }
        else { const p = along(outlet, leave1); x = lerp(d.hx, p.x, Math.min(1, leave1 * 3)); y = lerp(d.hy, p.y, Math.min(1, leave1 * 3)); }
      } else if (t < 9.2) { x = lerp(d.ox, d.hx, enter2); y = lerp(d.oy, d.hy, enter2); o = j >= 0 ? clamp(enter2 * 2) : 1; }
      else {
        if (leave2 >= 1) { x = d.ox; y = d.oy; o = 0; }
        else { const p = along(outlet, leave2); x = lerp(d.hx, p.x, Math.min(1, leave2 * 3)); y = lerp(d.hy, p.y, Math.min(1, leave2 * 3)); }
      }
      if (t > 14) o = 0;
      d.e.setAttribute('cx', String(f1(x)));
      d.e.setAttribute('cy', String(f1(y)));
      fade(d.e, t < 0.2 ? 0 : o * clamp(t * 4));
    });
    bars.forEach((b) => {
      const u = easeOut(seg(t, b.at, b.at + 0.35)) * (1 - seg(t, 14.4, 14.9));
      const h = b.h * 140 * u;
      b.e.setAttribute('y', String(f1(226 - h)));
      b.e.setAttribute('height', String(f1(h)));
    });
  }, { dur: 15, loop: true, still: 13.5 });
});

// shared arrow marker (identical in every figure, so a repeated id is harmless)
const ARROW = `<defs><marker id="mcf-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0.5L8 4L0 7.5Z" style="fill:var(--mc-line-strong)"/></marker></defs>`;
const link = (d: string, extra = '') => `<path d="${d}" class="ln-mu${extra}" marker-end="url(#mcf-arr)"/>`;
const HL: Record<string, string> = { h: 'var(--mc-ink)', a: 'var(--mc-seal)', s: 'var(--mc-sky)' };

// ---------- 6. where the person sits in the decision chain ----------
registerFig('decision', (stage) => {
  const svg = root(stage, 404);
  raw(svg, ARROW +
    R(16, 16, 768, 96, 'card', 4) + R(16, 124, 768, 170, 'card', 4) + R(16, 306, 768, 82, 'card', 4) +
    `<text x="32" y="70" class="t t-b">${L('人', 'People')}</text>` +
    `<text x="32" y="214" class="t t-b" style="fill:var(--mc-seal)">AI</text>` +
    `<text x="32" y="345" class="t t-b" style="fill:var(--mc-sky)">${L('软件', 'Software')}</text><text x="32" y="364" class="t t-b" style="fill:var(--mc-sky)">${L('仪器', 'instrument')}</text>` +
    // the fence: what the rules let the AI decide by itself
    `<rect x="112" y="136" width="592" height="246" rx="6" class="ln-mu dash" style="stroke-width:1.5"/>` +
    T(124, 154, L('规则之内：AI 自己决定', 'Within the rules: the AI decides'), 't-mu t-sm', 'start') +
    link('M215 66H251') + link('M320 84V134') + T(312, 106, L('划定范围', 'sets the bounds'), 't-mu t-sm', 'end') +
    link('M720 48V32H320V46', ' dash') + T(462, 50, L('必要时改规则', 'revise the rules if needed'), 't-mu t-sm') +
    link('M220 206H236') + link('M290 224C290 300 310 348 346 348') + link('M450 348C490 348 510 300 510 228') + link('M560 206H586') +
    link('M615 188V166Q615 160 609 160H176Q170 160 170 166V186') + T(392, 180, L('没走平：延长通气，自己重跑', 'Not level: lengthen, rerun by itself'), 't-mu t-sm') +
    link('M660 188C660 130 590 130 590 88') + link('M690 206C716 206 720 150 720 88'),
  );
  const node = (cx: number, cy: number, w: number, label: string, kind: string) => {
    const r = add(svg, 'rect', { x: cx - w / 2, y: cy - 18, width: w, height: 36, rx: 2, class: 'o' });
    add(svg, 'text', { x: cx, y: cy + 5, class: 't t-sm', 'text-anchor': 'middle' }, label);
    return { r, kind };
  };
  const N = {
    goal: node(160, 66, 110, L('定目标', 'Set goals'), 'h'), rule: node(320, 66, 130, L('定规则 · 划边界', 'Rules · bounds'), 'h'),
    review: node(590, 66, 100, L('审核结果', 'Review'), 'h'), beyond: node(720, 66, 120, L('规则之外的问题', 'Beyond the rules'), 'h'),
    design: node(170, 206, 100, L('设计方案', 'Design run'), 'a'), check: node(290, 206, 100, L('检查 · 空跑', 'Dry-run check'), 'a'),
    run: node(400, 348, 100, L('运行 · 记录', 'Run · record'), 's'), analyze: node(510, 206, 100, L('分析数据', 'Analyse'), 'a'), decide: node(640, 206, 100, L('决定下一步', 'Decide next'), 'a'),
  };
  const runTrace = add(svg, 'path', { class: 's-sky', d: '', style: 'stroke-width:1.6' });
  const H = [
    'M220 206H240', 'M290 224C290 300 310 348 350 348', 'M450 348C490 348 510 300 510 224', 'M560 206H590',
    'M615 188V166Q615 160 609 160H176Q170 160 170 166V188', 'M660 188C660 130 590 130 590 84', 'M690 206C716 206 720 150 720 84',
  ].map((d) => add<SVGPathElement>(svg, 'path', { d, style: 'fill:none;stroke:none' }));
  const callout = add(svg, 'text', { x: 596, y: 254, class: 't t-sm', 'text-anchor': 'middle' }, '');
  const ok = add(svg, 'text', { x: 534, y: 104, class: 't t-sm', 'text-anchor': 'end' }, L('✓ 进入正式分析', '✓ into formal analysis'));
  const ruleEdit = add(svg, 'path', { d: 'M720 48V32H320V46', class: 's-seal dash', style: 'stroke-width:2', opacity: 0 });
  const tok = add(svg, 'circle', { r: 6, class: 'f-seal' });
  // timeline: [start, end, what] — a node to light up, or a hop index to travel
  type Step = [number, number, keyof typeof N | number];
  const S: Step[] = [
    [0.3, 0.8, 'design'], [0.8, 1.2, 0], [1.2, 1.7, 'check'], [1.7, 2.4, 1], [2.4, 3.4, 'run'], [3.4, 4.1, 2],
    [4.1, 4.6, 'analyze'], [4.6, 5.0, 3], [5.0, 5.8, 'decide'], [5.8, 6.8, 4],
    [6.8, 7.1, 'design'], [7.1, 7.4, 0], [7.4, 7.7, 'check'], [7.7, 8.2, 1], [8.2, 8.9, 'run'], [8.9, 9.4, 2],
    [9.4, 9.7, 'analyze'], [9.7, 10.0, 3], [10.0, 10.6, 'decide'], [10.6, 11.3, 5], [11.3, 12.2, 'review'],
    [12.3, 12.9, 'decide'], [12.9, 13.6, 6], [13.6, 14.8, 'beyond'],
  ];
  const CENTER = (k: keyof typeof N) => {
    const r = N[k].r;
    return { x: +r.getAttribute('x')!, y: +r.getAttribute('y')! + 18 }; // sits on the node's left edge, off the label
  };
  drive(stage, (t) => {
    const cur = S.find(([a, b]) => t >= a && t < b);
    for (const k in N) {
      const n = N[k as keyof typeof N];
      const on = cur && cur[2] === k;
      n.r.setAttribute('style', on ? `stroke:${HL[n.kind]};stroke-width:3` : '');
    }
    let p: { x: number; y: number } | null = null;
    if (cur) p = typeof cur[2] === 'number' ? along(H[cur[2]], ease(seg(t, cur[0], cur[1]))) : CENTER(cur[2]);
    if (p) { tok.setAttribute('cx', String(f1(p.x))); tok.setAttribute('cy', String(f1(p.y))); }
    fade(tok, p ? 1 : 0);
    const ru = t >= 2.4 && t < 3.4 ? seg(t, 2.4, 3.3) : t >= 8.2 && t < 8.9 ? seg(t, 8.2, 8.8) : 0;
    runTrace.setAttribute('d', ru > 0 ? `M362 360H372C376 340 384 338 ${f1(lerp(372, 438, ru))} 338` : '');
    callout.textContent = t >= 5.0 && t < 6.8 ? L('没走平 → 在规则之内', 'Not level → within the rules') : t >= 10.0 && t < 11.3 ? L('全部合格 → 写报告', 'All pass → report') : t >= 12.3 && t < 14.8 ? L('延长也没用 → 规则里没有答案', 'No rule covers this') : '';
    fade(ok, t >= 11.6 && t < 12.3 ? 1 : 0);
    fade(ruleEdit, t >= 14.0 && t < 14.9 ? 0.5 + 0.5 * Math.sin((t - 14) * 9) : 0);
  }, { dur: 15, loop: true, still: 11.8 });
});

// ---------- 7. that night (opening timeline) ----------
registerFig('night', (stage) => {
  const svg = root(stage, 290);
  const hr = (h: number, m = 0) => ((h < 12 ? h + 24 : h) - 20) + m / 60; // hours after 20:00
  const X0 = 112, X1 = 772, sx = (v: number) => X0 + (v / 13) * (X1 - X0);
  let ticks = '';
  for (let h = 0; h <= 13; h++) {
    const x = f1(sx(h));
    ticks += `<path class="${h % 2 ? 'tk-mi' : 'tk'}" d="M${x} 246v${h % 2 ? -3 : -6}"/>`;
    if (h % 2 === 0) ticks += `<text class="tick-l" x="${x}" y="264" text-anchor="middle">${String((20 + h) % 24).padStart(2, '0')}:00</text>`;
  }
  raw(svg,
    `<rect x="${X0}" y="20" width="${f1(sx(hr(6, 30)) - X0)}" height="226" class="soft" style="opacity:.7"/>` +
    T(X0 + 8, 36, L('夜里', 'Night'), 't-mu t-sm', 'start') +
    `<path class="tk" d="M${X0} 246H${X1}"/>` + ticks +
    `<text x="24" y="74" class="t t-b">${L('人', 'People')}</text><text x="24" y="138" class="t t-b" style="fill:var(--mc-seal)">AI</text>` +
    `<text x="24" y="214" class="t t-b" style="fill:var(--mc-sky)">${L('仪器', 'Instrument')}</text>`,
  );
  // what happens, revealed by the playhead
  const id = 'night-clip-' + Math.random().toString(36).slice(2, 7);
  const cr = add(add(add(svg, 'defs'), 'clipPath', { id }), 'rect', { x: X0, y: 0, width: 0, height: 290 });
  const g = add(svg, 'g', { 'clip-path': `url(#${id})` });
  const block = (a: number, b: number, y: number, fill: string, label: string, dash = false) =>
    `<rect x="${f1(sx(a))}" y="${y}" width="${f1(sx(b) - sx(a))}" height="30" rx="2" style="fill:${fill};stroke:var(--mc-ink);stroke-width:1${dash ? ';stroke-dasharray:4 3' : ''}"/>` +
    `<text x="${f1((sx(a) + sx(b)) / 2)}" y="${y + 20}" class="t t-sm" text-anchor="middle">${label}</text>`;
  raw(g,
    block(hr(20, 40), hr(7, 30), 58, 'var(--mc-raised)', L('睡觉', 'Asleep'), true) +
    block(0, hr(1, 27), 196, 'color-mix(in srgb, var(--mc-ochre) 22%, var(--mc-raised))', L('原方案：5 种气体', 'Original plan: 5 gases')) +
    block(hr(1, 31), hr(3, 31), 196, 'var(--mc-raised)', L('氮气吹扫 2 h', 'N₂ purge, 2 h')) +
    block(hr(3, 32), 13, 196, 'color-mix(in srgb, var(--mc-ochre) 40%, var(--mc-raised))', L('拉长时间，5 种气体重跑（约 9 h）→', 'Rerun, longer timings (≈ 9 h) →')),
  );
  const ev = (h: number, m: number, y: number, html: string, anchor: string, dx: number, cls = 'f-seal', dy = 0) => {
    const x = f1(sx(hr(h, m)));
    const e = raw(svg, `<circle cx="${x}" cy="${y}" r="5" class="${cls}"/><text x="${x + dx}" y="${y + 5 + dy}" class="t t-sm" text-anchor="${anchor}">${html}</text>`);
    return { at: hr(h, m), e };
  };
  const E = [
    ev(20, 30, 73, L('交代两条规则，下班', 'Agree two rules, go home'), 'start', 10, 'f-ink', -24),
    ev(1, 29, 118, L('01:29 检查：有通道没走平，基线在漂 → 先吹扫', '01:29 not level, drifting → purge'), 'end', -10),
    ev(3, 31, 154, L('03:31 基线稳了 → 延长通气和恢复时间，重跑', '03:31 stable → rerun with longer times'), 'start', 10),
    EN ? ev(7, 50, 73, 'reads the messages', 'end', 8, 'f-ink', -26) : ev(7, 50, 73, '看到留言', 'start', 10, 'f-ink'),
  ];
  const head = add(svg, 'path', { class: 'ln-mu', d: '' });
  const clock = add(svg, 'text', { x: 772, y: 36, class: 't t-b', 'text-anchor': 'end' }, '');
  drive(stage, (t) => {
    const v = 13 * seg(t, 0.3, 9.3);
    cr.setAttribute('width', String(f1(sx(v) - X0)));
    for (const { at, e } of E) fade(e, seg(v, at, at + 0.4));
    const moving = t > 0.3 && t < 9.3;
    head.setAttribute('d', moving ? `M${f1(sx(v))} 20V246` : '');
    const mins = Math.round((20 * 60 + v * 60) % (24 * 60));
    clock.textContent = moving ? `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}` : '';
  }, { dur: 9.6 });
});

// ---------- 8. the stand-in instrument ----------
registerFig('twin', (stage) => {
  const svg = root(stage, 262);
  raw(svg,
    laptop(334, 44, 132, trace(340, 50, 120, 67, 's-sky')) + sparkle(492, 60, 9) + T(400, 150, L('同一套软件', 'Same software')) +
    mss(54, 132, 130, 74) + P('M36 214H202', 'ln') + T(119, 238, L('真仪器', 'Real instrument')) +
    `<g style="stroke-dasharray:4 3">${mss(616, 132, 130, 74)}</g>` + T(681, 238, L('替身（模拟数据）', 'Stand-in (simulated data)')) +
    T(358, 202, L('真机', 'real'), 't-mu t-sm', 'end') + T(442, 202, L('替身', 'stand-in'), 't-mu t-sm', 'start') + R(372, 186, 56, 24, 'o-p', 12),
  );
  const toReal = add<SVGPathElement>(svg, 'path', { class: 'ln-mu', d: 'M334 100C260 100 240 150 190 156' });
  const toTwin = add<SVGPathElement>(svg, 'path', { class: 'ln-mu dash', d: 'M466 100C540 100 560 150 610 156' });
  const knob = add(svg, 'circle', { cy: 198, r: 9, class: 'f-ink' });
  const cmd = add(svg, 'circle', { r: 5.5, class: 'f-seal' });
  const back = add(svg, 'circle', { r: 5, class: 'f-sky' });
  const mark = add(svg, 'text', { x: 681, y: 118, class: 't t-b', 'text-anchor': 'middle', style: 'font-size:18px' }, '');
  const note = add(svg, 'text', { x: 681, y: 100, class: 't-mu t-sm', 'text-anchor': 'middle' }, '');
  const realOk = add(svg, 'text', { x: 119, y: 118, class: 't t-b', 'text-anchor': 'middle' }, L('✓ 真机确认', '✓ confirmed on the real one'));
  const ledR = add(svg, 'circle', { cx: 162, cy: 176, r: 4, class: 'f-sky', opacity: 0 });
  const tries = [0.4, 1.6, 2.8, 4.0];
  const res = ['✕', '✕', '✕', '✓'];
  drive(stage, (t) => {
    const onReal = t >= 6.2;
    // knob right = stand-in, left = real; back to the stand-in at the end of the loop
    knob.setAttribute('cx', String(f1(t < 6.2 ? 416 : lerp(416, 384, seg(t, 6.2, 6.6)) + 32 * seg(t, 9.6, 10))));
    toReal.setAttribute('class', onReal ? 'ln' : 'ln-mu dash');
    toTwin.setAttribute('class', onReal ? 'ln-mu dash' : 'ln');
    let c: DOMPoint | null = null, b: DOMPoint | null = null;
    if (!onReal) {
      const i = tries.findIndex((a) => t >= a && t < a + 1.2);
      if (i >= 0) {
        const u = t - tries[i];
        if (u < 0.5) c = along(toTwin, ease(u / 0.5));
        else if (u > 0.6 && u < 1.1) b = along(toTwin, 1 - ease((u - 0.6) / 0.5));
        mark.textContent = u > 0.5 ? res[i] : '';
        mark.setAttribute('style', `font-size:18px;fill:${res[i] === '✓' ? 'var(--mc-ink)' : 'var(--mc-muted)'}`);
      } else mark.textContent = t > 5.2 && t < 6.2 ? '✓' : '';
      note.textContent = L('怎么试都弄不坏', 'can\'t break anything');
    } else {
      mark.textContent = '';
      note.textContent = '';
      const u = t - 6.8;
      if (u > 0 && u < 0.6) c = along(toReal, ease(u / 0.6));
      else if (u > 0.9 && u < 1.5) b = along(toReal, 1 - ease((u - 0.9) / 0.6));
    }
    if (c) { cmd.setAttribute('cx', String(f1(c.x))); cmd.setAttribute('cy', String(f1(c.y))); }
    if (b) { back.setAttribute('cx', String(f1(b.x))); back.setAttribute('cy', String(f1(b.y))); }
    fade(cmd, c ? 1 : 0); fade(back, b ? 1 : 0);
    fade(ledR, t > 7.4 && t < 7.9 ? 1 : 0);
    fade(realOk, seg(t, 8.4, 8.7) * (1 - seg(t, 9.6, 10)));
  }, { dur: 10, loop: true, still: 9 });
});
