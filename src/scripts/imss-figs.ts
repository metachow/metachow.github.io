// Animated figures for the iMSS post, drawn as SVG in the metachow design system.
// Markup in a post:
//   <figure class="fig mcf" data-fig="run-toluene"><div class="mcf-stage" role="img" aria-label="…"></div><figcaption>…</figcaption></figure>
// Colours come from the --mc-* tokens in global.css (light / dark). Data figures play once when they
// scroll into view and then offer a replay button; schematics loop while visible. With
// prefers-reduced-motion every figure is drawn in its final state, without animation.

const NS = 'http://www.w3.org/2000/svg';
const DATA = '/posts/imss-ai-lab/data/';
const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 800; // every figure is 800 wide, so text has the same size in all of them
// language follows the page (<html lang>): the Chinese and English posts share these figures
export const EN = typeof document !== 'undefined' && document.documentElement.lang.toLowerCase().startsWith('en');
export const L = (zh: string, en: string) => (EN ? en : zh);

// ---------- small helpers ----------

type Attrs = Record<string, string | number>;
const add = <T extends SVGElement = SVGElement>(parent: Element, tag: string, a: Attrs = {}, html?: string): T => {
  const e = document.createElementNS(NS, tag) as T;
  for (const k in a) e.setAttribute(k, String(a[k]));
  if (html !== undefined) e.innerHTML = html;
  parent.appendChild(e);
  return e;
};
const raw = (parent: Element, html: string) => {
  const g = add(parent, 'g');
  g.innerHTML = html;
  return g;
};
const root = (stage: HTMLElement, h: number) => {
  const svg = add<SVGSVGElement>(stage, 'svg', { viewBox: `0 0 ${W} ${h}`, 'aria-hidden': 'true' });
  return svg;
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOut = (u: number) => 1 - Math.pow(1 - u, 3);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const f1 = (v: number) => Math.round(v * 10) / 10;
type Scale = ((v: number) => number) & { d: [number, number]; r: [number, number] };
const lin = (d0: number, d1: number, r0: number, r1: number): Scale => {
  const f = ((v: number) => r0 + ((v - d0) * (r1 - r0)) / (d1 - d0)) as Scale;
  f.d = [d0, d1];
  f.r = [r0, r1];
  return f;
};
const poly = (xs: number[], ys: number[], sx: Scale, sy: Scale) => {
  let d = '';
  for (let i = 0; i < xs.length; i++) d += (i ? 'L' : 'M') + f1(sx(xs[i])) + ' ' + f1(sy(ys[i]));
  return d;
};
// point along an SVG path, u in 0..1
const along = (p: SVGPathElement, u: number) => {
  const L = p.getTotalLength();
  return p.getPointAtLength(clamp(u) * L);
};
const show = (e: Element, on: boolean) => e.setAttribute('opacity', on ? '1' : '0');
const fade = (e: Element, u: number) => e.setAttribute('opacity', String(clamp(u)));
const getJSON = async (name: string) => (await fetch(DATA + name + '.json')).json();
// axis label pieces: symbol in the math font (italic letters, upright Greek capitals), unit in the text face
const m = (s: string) => `<tspan class="m">${s}</tspan>`;
const mu = (s: string) => `<tspan class="mu">${s}</tspan>`;
const DV = `${mu('Δ')}${m('V')}`;

// ---------- animation driver ----------

type Frame = (t: number) => void;
function drive(stage: HTMLElement, frame: Frame, o: { dur: number; loop?: boolean; still?: number }) {
  let cur = 0, last = 0, raf = 0, visible = false, done = false;
  frame(REDUCED ? (o.still ?? o.dur) : 0);
  if (REDUCED) return;
  const tick = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    cur += dt;
    if (!o.loop && cur >= o.dur) {
      frame(o.dur);
      done = true;
      raf = 0;
      stage.classList.add('done');
      return;
    }
    frame(o.loop ? cur % o.dur : cur);
    raf = requestAnimationFrame(tick);
  };
  const start = () => {
    if (raf || done || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
  new IntersectionObserver(
    (es) => {
      visible = es[0].isIntersecting;
      visible ? start() : stop();
    },
    { threshold: 0.35 },
  ).observe(stage);
  if (!o.loop) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mcf-replay';
    b.textContent = L('↻ 重播', '↻ Replay');
    b.addEventListener('click', () => {
      stop();
      cur = 0;
      done = false;
      stage.classList.remove('done');
      frame(0);
      start();
    });
    stage.appendChild(b);
  }
}

// ---------- axes: closed frame, inward ticks on all four sides ----------

interface AxOpt {
  x0: number; x1: number; y0: number; y1: number; // plot box (px)
  xd: [number, number]; yd: [number, number];
  xt: number[]; yt: number[]; xm?: number[]; ym?: number[];
  xfmt?: (v: number) => string; yfmt?: (v: number) => string;
  xlab: string; ylab: string;
}
function axes(svg: Element, o: AxOpt) {
  const sx = lin(o.xd[0], o.xd[1], o.x0, o.x1);
  const sy = lin(o.yd[0], o.yd[1], o.y1, o.y0);
  const g = add(svg, 'g');
  let s = '';
  const M = 6, N = 3;
  for (const v of o.xt) { const x = f1(sx(v)); s += `<path class="tk" d="M${x} ${o.y1}v${-M}M${x} ${o.y0}v${M}"/>`; }
  for (const v of o.xm ?? []) { const x = f1(sx(v)); s += `<path class="tk-mi" d="M${x} ${o.y1}v${-N}M${x} ${o.y0}v${N}"/>`; }
  for (const v of o.yt) { const y = f1(sy(v)); s += `<path class="tk" d="M${o.x0} ${y}h${M}M${o.x1} ${y}h${-M}"/>`; }
  for (const v of o.ym ?? []) { const y = f1(sy(v)); s += `<path class="tk-mi" d="M${o.x0} ${y}h${N}M${o.x1} ${y}h${-N}"/>`; }
  const xf = o.xfmt ?? ((v: number) => String(v));
  const yf = o.yfmt ?? ((v: number) => String(v));
  for (const v of o.xt) s += `<text class="tick-l" x="${f1(sx(v))}" y="${o.y1 + 18}" text-anchor="middle">${xf(v)}</text>`;
  for (const v of o.yt) s += `<text class="tick-l" x="${o.x0 - 7}" y="${f1(sy(v)) + 4}" text-anchor="end">${yf(v)}</text>`;
  s += `<text class="t" x="${(o.x0 + o.x1) / 2}" y="${o.y1 + 42}" text-anchor="middle">${o.xlab}</text>`;
  s += `<text class="t" transform="translate(${o.x0 - 44} ${(o.y0 + o.y1) / 2}) rotate(-90)" text-anchor="middle">${o.ylab}</text>`;
  g.innerHTML = s;
  // the frame goes on top of the data at the end (callers append it with frameOn)
  const frameOn = () => add(svg, 'rect', { class: 'frame', x: o.x0, y: o.y0, width: o.x1 - o.x0, height: o.y1 - o.y0 });
  const clip = (id: string) => {
    const defs = add(svg, 'defs');
    const cp = add(defs, 'clipPath', { id });
    return add(cp, 'rect', { x: o.x0, y: o.y0 - 2, width: o.x1 - o.x0, height: o.y1 - o.y0 + 4 });
  };
  return { sx, sy, frameOn, clip };
}
const range = (a: number, b: number, s: number) => {
  const out: number[] = [];
  for (let v = a; v <= b + 1e-9; v += s) out.push(Math.round(v * 1e6) / 1e6);
  return out;
};
let uid = 0;
const nid = (p: string) => `${p}-${++uid}`;

// ordered key: "涂层量  少 ▮▮▮▮ 多" (the colour strip of an ordered family)
function orderedKey(svg: Element, x: number, y: number, name = L('涂层量', 'Coating'), lo = L('少', 'less'), hi = L('多', 'more')) {
  const g = add(svg, 'g');
  const t1 = add<SVGTextElement>(g, 'text', { class: 't-mu', x, y: y + 4 }, name);
  const x1 = x + (t1.getComputedTextLength() || 42) + 14;
  const t2 = add<SVGTextElement>(g, 'text', { class: 't-mu', x: x1, y: y + 4 }, lo);
  const x2 = x1 + (t2.getComputedTextLength() || 13) + 5;
  for (let i = 0; i < 4; i++) add(g, 'rect', { class: `rf${i + 1}`, x: x2 + i * 14, y: y - 5, width: 14, height: 10 });
  add(g, 'text', { class: 't-mu', x: x2 + 4 * 14 + 5, y: y + 4 }, hi);
}

// a line family revealed left to right with a playhead
function revealFamily(svg: Element, ax: ReturnType<typeof axes>, t: number[], ys: number[][]) {
  const id = nid('clip');
  const cr = ax.clip(id);
  const g = add(svg, 'g', { 'clip-path': `url(#${id})` });
  ys.forEach((y, k) => add(g, 'path', { class: `curve r${k + 1}`, d: poly(t, y, ax.sx, ax.sy) }));
  const head = add(svg, 'g');
  const hl = add(head, 'path', { class: 'ln-mu', d: '' });
  const dots = ys.map((_, k) => add(head, 'circle', { r: 3.4, class: `rf${k + 1}` }));
  const dt = (t[t.length - 1] - t[0]) / (t.length - 1);
  const x0 = ax.sx.r[0];
  return (tv: number, headOn: boolean) => {
    const x = ax.sx(tv);
    cr.setAttribute('width', String(Math.max(0, x - x0)));
    show(head, headOn);
    if (!headOn) return;
    const i = clamp(Math.round((tv - t[0]) / dt), 0, t.length - 1);
    const yTop = ax.sy.r[1], yBot = ax.sy.r[0];
    hl.setAttribute('d', `M${f1(x)} ${yTop}V${yBot}`);
    dots.forEach((c, k) => {
      c.setAttribute('cx', String(f1(x)));
      c.setAttribute('cy', String(f1(ax.sy(ys[k][i]))));
    });
  };
}

// ---------- data figures ----------

async function runToluene(stage: HTMLElement) {
  const d = await getJSON('run-toluene');
  const svg = root(stage, 340);
  const ax = axes(svg, {
    x0: 76, x1: 780, y0: 22, y1: 276, xd: [0, 108], yd: [-1.5, 25],
    xt: range(0, 100, 20), xm: range(0, 108, 5), yt: range(0, 25, 5), ym: range(-1, 25, 1),
    xlab: `${m('t')} [min]`, ylab: `${DV} [mV]`,
  });
  const bands = add(svg, 'g');
  for (const [a, b] of d.exp) add(bands, 'rect', { class: 'band-s', x: f1(ax.sx(a)), y: 22, width: f1(ax.sx(b) - ax.sx(a)), height: 254 });
  const lab = add(svg, 'g');
  d.conc.forEach((c: number, i: number) => {
    const a = d.exp[i * 4][0], b = d.exp[i * 4 + 3][1];
    add(lab, 'text', { class: 't-mu', x: f1(ax.sx((a + b) / 2)), y: 40, 'text-anchor': 'middle' }, `${c} sccm`);
  });
  orderedKey(svg, 90, 66);
  const rev = revealFamily(svg, ax, d.t, d.y);
  ax.frameOn();
  const t0 = d.t[0], t1 = d.t[d.t.length - 1];
  drive(stage, (t) => {
    const u = ease(seg(t, 0.3, 9.3));
    rev(lerp(t0, t1, u) + (u >= 1 ? 1 : 0), u > 0 && u < 1);
  }, { dur: 9.6 });
}

async function waterCheck(stage: HTMLElement) {
  const d = await getJSON('water-check');
  const svg = root(stage, 340);
  const ax = axes(svg, {
    x0: 76, x1: 780, y0: 22, y1: 276, xd: [1, 10], yd: [-0.3, 2.7],
    xt: range(2, 10, 2), xm: range(1, 10, 0.5), yt: range(0, 2.5, 0.5), ym: range(-0.2, 2.7, 0.1),
    xlab: `${m('t')} [min]`, ylab: `${DV} [mV]`,
  });
  add(svg, 'rect', { class: 'band-w', x: f1(ax.sx(d.exp[0])), y: 22, width: f1(ax.sx(d.exp[1]) - ax.sx(d.exp[0])), height: 254 });
  add(svg, 'text', { class: 't-mu', x: f1(ax.sx(3.5)), y: 40, 'text-anchor': 'middle' }, L('水汽', 'water'));
  orderedKey(svg, 560, 50);
  const live = add(svg, 'g');
  const rec = add(live, 'circle', { cx: 566, cy: 78, r: 4.5, class: 'f-seal' });
  const recT = add(live, 'text', { class: 't-mu', x: 577, y: 82 }, L('远程采集中', 'recording remotely'));
  const rev = revealFamily(svg, ax, d.t, d.y);
  ax.frameOn();
  const t0 = d.t[0], t1 = d.t[d.t.length - 1];
  drive(stage, (t) => {
    const u = seg(t, 0.3, 8.3); // a live trace runs at constant speed
    rev(lerp(t0, t1, u) + (u >= 1 ? 1 : 0), u > 0 && u < 1);
    const on = u < 1;
    rec.setAttribute('opacity', on ? String(0.35 + 0.65 * (0.5 + 0.5 * Math.cos(t * 5))) : '0');
    recT.textContent = on ? L('远程采集中', 'recording remotely') : L('采集完成', 'done');
  }, { dur: 8.6 });
}

async function steadyCheck(stage: HTMLElement) {
  const d = await getJSON('steady-check');
  const svg = root(stage, 340);
  const ax = axes(svg, {
    x0: 76, x1: 780, y0: 22, y1: 276, xd: [-30, 480], yd: [-1.5, 25],
    xt: range(0, 400, 100), xm: range(-20, 480, 20), yt: range(0, 25, 5), ym: range(-1, 25, 1),
    xlab: `${m('t')} [s]`, ylab: `${DV} [mV]`,
  });
  const { sx, sy } = ax;
  add(svg, 'rect', { class: 'band-s', x: f1(sx(0)), y: 22, width: f1(sx(180) - sx(0)), height: 254 });
  add(svg, 'text', { class: 't-mu', x: f1(sx(90)), y: 40, 'text-anchor': 'middle' }, L('通样品', 'sample'));
  // the curve
  const id = nid('clip');
  const cr = ax.clip(id);
  add(add(svg, 'g', { 'clip-path': `url(#${id})` }), 'path', { class: 'curve', style: 'stroke:var(--mc-sky);stroke-width:2', d: poly(d.t, d.y, sx, sy) });
  // total response A: baseline to plateau
  const A = d.A, E = d.E;
  const ga = add(svg, 'g');
  const xa = f1(sx(-14));
  ga.innerHTML =
    `<path class="ln-t dot" d="M${xa} ${f1(sy(A))}H${f1(sx(180))}"/>` +
    `<path class="ln-t" d="M${xa} ${f1(sy(0)) - 1}V${f1(sy(A)) + 1}M${xa - 4} ${f1(sy(A)) + 7}L${xa} ${f1(sy(A)) + 1}L${xa + 4} ${f1(sy(A)) + 7}M${xa - 4} ${f1(sy(0)) - 7}L${xa} ${f1(sy(0)) - 1}L${xa + 4} ${f1(sy(0)) - 7}"/>` +
    `<text class="t" x="${xa - 8}" y="${f1(sy(A / 2)) + 5}" text-anchor="end">${m('A')}</text>`;
  // zoom: the last 30 s of the exposure, magnified in an inset
  const zx = [148, 184], zy = [A * 0.91, A * 1.09];
  const box = { x: f1(sx(250)), y: 52, w: f1(sx(470) - sx(250)), h: 150 };
  const isx = lin(zx[0], zx[1], box.x, box.x + box.w), isy = lin(zy[0], zy[1], box.y + box.h, box.y);
  const gz = add(svg, 'g');
  const sel = { x: f1(sx(zx[0])), y: f1(sy(zy[1])), w: f1(sx(zx[1]) - sx(zx[0])), h: f1(sy(zy[0]) - sy(zy[1])) };
  const pts = d.t.map((tt: number, i: number) => [tt, d.y[i]]).filter(([tt]: number[]) => tt >= zx[0] && tt <= 180.2);
  const mean = (a: number, b: number) => { const v = pts.filter(([tt]: number[]) => tt >= a && tt < b); return v.reduce((s: number, p: number[]) => s + p[1], 0) / v.length; };
  const e1 = mean(155, 160), a1 = mean(175, 180);
  gz.innerHTML =
    `<rect class="ln-t" x="${sel.x}" y="${sel.y}" width="${sel.w}" height="${sel.h}"/>` +
    `<path class="hair" d="M${sel.x + sel.w} ${sel.y}L${box.x} ${box.y}M${sel.x + sel.w} ${sel.y + sel.h}L${box.x} ${box.y + box.h}"/>` +
    `<rect class="card" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}"/>` +
    `<rect class="soft" x="${box.x}" y="${f1(isy(A * 1.05))}" width="${box.w}" height="${f1(isy(A * 0.95) - isy(A * 1.05))}"/>` +
    `<path class="ln-t dash" d="M${box.x} ${f1(isy(A * 1.05))}h${box.w}M${box.x} ${f1(isy(A * 0.95))}h${box.w}"/>` +
    `<text class="t-mu t-sm" x="${box.x + 6}" y="${f1(isy(A * 1.05)) - 5}">${m('A')} + 5 %</text>` +
    `<text class="t-mu t-sm" x="${box.x + 6}" y="${f1(isy(A * 0.95)) + 15}">${m('A')} − 5 %</text>` +
    `<path class="curve" style="stroke:var(--mc-sky);stroke-width:2" d="${poly(pts.map((p: number[]) => p[0]), pts.map((p: number[]) => p[1]), isx, isy)}"/>` +
    `<path class="hair" d="M${f1(isx(180))} ${box.y}V${box.y + box.h}"/>` +
    `<text class="t-mu t-sm" x="${f1(isx(180)) + 4}" y="${box.y + box.h - 8}">180 s</text>`;
  const gw = add(svg, 'g');
  const win = (a: number, b: number, v: number, lab: string) =>
    `<rect class="soft" style="fill:var(--mc-ink);opacity:.08" x="${f1(isx(a))}" y="${box.y}" width="${f1(isx(b) - isx(a))}" height="${box.h}"/>` +
    `<path class="ln" style="stroke-width:3" d="M${f1(isx(a))} ${f1(isy(v))}H${f1(isx(b))}"/>` +
    `<text class="t t-sm" x="${f1(isx((a + b) / 2))}" y="${box.y + 16}" text-anchor="middle">${lab}</text>`;
  gw.innerHTML = win(155, 160, e1, L('结束前 20–25 s', '20–25 s before end')) + win(175, 180, a1, L('最后 5 s', 'last 5 s'));
  const verdict = add(svg, 'text', { class: 't t-b', x: box.x + 8, y: box.y + box.h + 22, style: 'fill:var(--mc-seal)' },
    L(`变化 ${Math.abs(d.drift).toFixed(2)} % &lt; 5 %：已走平`, `change ${Math.abs(d.drift).toFixed(2)} % &lt; 5 %: levelled off`));
  ax.frameOn();
  drive(stage, (t) => {
    // 0.2–3.0 s: draw to the end of the exposure; 3.2–5.6 s: the check; 5.8–8.6 s: recovery
    const u1 = ease(seg(t, 0.2, 3.0)), u3 = ease(seg(t, 5.8, 8.6));
    const tv = u3 > 0 ? lerp(180.5, 481, u3) : lerp(-30, 180.5, u1);
    cr.setAttribute('width', String(Math.max(0, sx(tv) - sx(-30))));
    fade(ga, seg(t, 3.0, 3.5));
    fade(gz, seg(t, 3.4, 4.0));
    fade(gw, seg(t, 4.1, 4.6));
    fade(verdict, seg(t, 4.9, 5.4));
  }, { dur: 8.8 });
}

async function waterControl(stage: HTMLElement) {
  const d = await getJSON('water-control');
  const svg = root(stage, 340);
  const n = d.labels.length;
  const ax = axes(svg, {
    x0: 76, x1: 780, y0: 22, y1: 276, xd: [-0.5, n - 0.5], yd: [0, 1.7],
    xt: range(0, n - 1, 1), yt: [0, 0.5, 1, 1.5], ym: range(0, 1.7, 0.1),
    xfmt: (v) => d.labels[v], yfmt: (v) => v.toFixed(1),
    xlab: L('日期', 'Date'), ylab: `${DV} [mV]`,
  });
  const { sx, sy } = ax;
  // today: the one thing to look at
  const today = add(svg, 'g');
  today.innerHTML = `<path class="s-seal dash" style="stroke-width:1.2" d="M${f1(sx(n - 1))} 22V276"/>` +
    `<text class="t" style="fill:var(--mc-seal)" x="${f1(sx(n - 1)) - 8}" y="40" text-anchor="end">${L('今天（远程）', 'today (remote)')}</text>`;
  orderedKey(svg, 92, f1(sy(0.75)));
  const lines = d.y.map((_: number[], k: number) => add(svg, 'path', { class: `curve r${k + 1}`, d: '' }));
  const dots = d.y.map((ys: number[], k: number) => ys.map((v, i) => add(svg, 'circle', {
    cx: f1(sx(i)), cy: f1(sy(v)), r: 0, class: `rf${k + 1}`, style: 'stroke:var(--mc-raised);stroke-width:1.5',
  })));
  ax.frameOn();
  drive(stage, (t) => {
    d.y.forEach((ys: number[], k: number) => {
      let p = '';
      ys.forEach((v, i) => {
        const u = easeOut(seg(t, 0.4 + i * 0.75, 0.9 + i * 0.75));
        dots[k][i].setAttribute('r', String(4.5 * u));
        if (i === 0) { if (u > 0) p = `M${f1(sx(0))} ${f1(sy(v))}`; return; }
        if (u <= 0) return;
        const x = lerp(sx(i - 1), sx(i), u), y = lerp(sy(ys[i - 1]), sy(v), u);
        p += `L${f1(x)} ${f1(y)}`;
      });
      lines[k].setAttribute('d', p);
    });
    fade(today, seg(t, 3.9, 4.5));
  }, { dur: 4.8 });
}

async function timeline(stage: HTMLElement) {
  const d = await getJSON('timeline');
  const svg = root(stage, 330);
  const day = (s: string) => (Date.parse(s + 'T00:00:00Z') - Date.parse('2026-06-20T00:00:00Z')) / 864e5;
  const months = ['2026-07-01', '2026-08-01', '2026-09-01', '2026-10-01', '2026-11-01'];
  const weeks: number[] = [];
  for (let v = day('2026-06-24'); v <= day('2026-11-20'); v += 7) weeks.push(v);
  const ax = axes(svg, {
    x0: 76, x1: 780, y0: 58, y1: 270, xd: [0, day('2026-11-20')], yd: [0, 22],
    xt: months.map(day), xm: weeks, yt: range(0, 20, 5), ym: range(0, 22, 1),
    xfmt: (v) => { const mo = new Date(Date.parse('2026-06-20T00:00:00Z') + v * 864e5).getUTCMonth(); return EN ? 'JanFebMarAprMayJunJulAugSepOctNovDec'.slice(mo * 3, mo * 3 + 3) : `${mo + 1} 月`; },
    xlab: L('日期', 'Date'), ylab: L(`每日修改 ${m('N')}`, `Changes per day ${m('N')}`),
  });
  const { sx, sy } = ax;
  const PH: [string, string, string, string][] = [
    ['2026-06-24', '2026-06-29', 'var(--mc-sky)', L('和传感器对上话', 'Sensor driver')],
    ['2026-06-30', '2026-07-05', 'var(--mc-teal)', L('网页 + 流量控制器', 'Web UI + MFC')],
    ['2026-07-06', '2026-07-21', 'var(--mc-ochre)', L('阀门、批量、正式版', 'Valves, batches, v1')],
    ['2026-07-22', '2026-08-31', 'var(--mc-ctx)', L('日常打磨', 'Polish')],
    ['2026-10-01', '2026-10-20', 'var(--mc-seal)', L('交给 AI', 'AI takes over')],
    ['2026-10-21', '2026-11-30', 'var(--mc-plum)', L('远程、多人', 'Remote, shared')],
  ];
  const col = (s: string) => (PH.find(([a, b]) => s >= a && s <= b) ?? PH[3])[2];
  // legend row (categories that do not cross: a row of swatches reads fine)
  const lg = add(svg, 'g');
  let lx = 80;
  for (const [, , c, name] of PH) {
    add(lg, 'rect', { x: lx, y: 21, width: 10, height: 10, style: `fill:${c}` });
    const tx = add<SVGTextElement>(lg, 'text', { class: 't-mu', x: lx + 15, y: 30 }, name);
    lx += 15 + (tx.getComputedTextLength() || name.length * 13) + 20;
  }
  add(svg, 'text', { class: 't-mu', x: f1((sx(day('2026-08-05')) + sx(day('2026-10-08'))) / 2), y: f1(sy(11)), 'text-anchor': 'middle' }, L('在用它做实验', 'in use for experiments'));
  const counter = add(svg, 'text', { class: 't', x: 766, y: 82, 'text-anchor': 'end' }, '');
  const cur = add(svg, 'path', { class: 'ln-mu', d: '' });
  const stems = d.days.map(([s, n]: [string, number]) => {
    const x = f1(sx(day(s)));
    const ln = add(svg, 'path', { d: '', style: `stroke:${col(s)};stroke-width:3;stroke-linecap:butt` });
    const c = add(svg, 'circle', { cx: x, cy: 0, r: 0, style: `fill:${col(s)};stroke:var(--mc-raised);stroke-width:1.5` });
    return { x, n, at: day(s), ln, c };
  });
  ax.frameOn();
  const end = day('2026-11-20');
  drive(stage, (t) => {
    const dv = lerp(0, end, ease(seg(t, 0.3, 6.3)));
    let total = 0;
    for (const s of stems) {
      const passed = dv >= s.at;
      const u = passed ? easeOut(clamp((dv - s.at) / 6)) : 0;
      if (passed) total += s.n;
      const yTop = lerp(sy(0), sy(s.n), u);
      s.ln.setAttribute('d', u > 0 ? `M${s.x} ${sy(0)}V${f1(yTop)}` : '');
      s.c.setAttribute('cy', String(f1(yTop)));
      s.c.setAttribute('r', String(u > 0 ? 4 : 0));
    }
    const moving = t > 0.3 && t < 6.3;
    cur.setAttribute('d', moving ? `M${f1(sx(dv))} 58V270` : '');
    counter.textContent = t > 0.3 ? L(`累计 ${total} 次修改`, `${total} changes so far`) : '';
  }, { dur: 6.6 });
}

const FIGS: Record<string, (stage: HTMLElement) => Promise<void> | void> = {
  'run-toluene': runToluene,
  'water-check': waterCheck,
  'steady-check': steadyCheck,
  'water-control': waterControl,
  timeline,
};

export function registerFig(name: string, fn: (stage: HTMLElement) => Promise<void> | void) {
  FIGS[name] = fn;
}

export const kit = { add, raw, root, drive, seg, ease, easeOut, lerp, clamp, fade, show, along, f1, m };

function mountAll() {
  for (const fig of document.querySelectorAll<HTMLElement>('figure.mcf[data-fig]')) {
    const stage = fig.querySelector<HTMLElement>('.mcf-stage');
    const fn = FIGS[fig.dataset.fig ?? ''];
    if (!stage || !fn || stage.dataset.mounted) continue;
    stage.dataset.mounted = '1';
    Promise.resolve(fn(stage)).catch((e) => console.error('[imss-figs]', fig.dataset.fig, e));
  }
}

// schematics live in a second module; mount after both have registered
import('./imss-schematics').finally(mountAll);
