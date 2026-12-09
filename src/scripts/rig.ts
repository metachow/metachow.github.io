// Interactive schematic of the iMSS gas rig, drawn as SVG (no text inside the figure).
// Markup in a post: <figure class="rig"><div class="rig-stage"></div><figcaption>…</figcaption></figure>
// Click (or Enter/Space on) a sample bottle to route the selector valves through it, or on the
// humidifier to put it in MFC-2's line. Gas is drawn as particles: white = carrier N2, orange =
// sample vapour, teal = water vapour; the pipe tint follows the mixture, so the dilution in the
// mixer shows as fewer orange particles and a paler pipe on the way to the sensors. Parts use the flat illustration kit (il-* classes,
// --il-* colour variables), so the figure matches the post's other drawings in light and dark.

// @ts-ignore: plain ESM shared with the figure build scripts
import * as K from './illus-kit.mjs';

const NS = 'http://www.w3.org/2000/svg';
// labels follow the page language (the Chinese and English posts share this figure)
const EN = typeof document !== 'undefined' && document.documentElement.lang.toLowerCase().startsWith('en');
const L = (zh: string, en: string) => (EN ? en : zh);

// geometry (viewBox 20 40 1080 470)
const Y_MFC = [180, 125, 70]; // MFC-1 (through the bottles), MFC-2, MFC-3 (dilution)
const X_MFC_OUT = 230;
const Y_U = 230; // upstream (U) rail
const Y_D = 380; // downstream (D) rail
const MIX = { x: 800, y: 380, r: 28 };
const BOTTLES = [
  { n: 2, x: 420 },
  { n: 3, x: 470 },
  { n: 4, x: 520 },
  { n: 5, x: 570 },
  { n: 6, x: 620 },
];
const MANUAL = [370, 670]; // branches 1 and 7: manual, not connected
const B_BOT = 344; // bottle bottom
const B_H = 50;
const GAS_IN = 'M87 297H110';

// gas routes for the selected bottle at x
const routeIn = (x: number) => `M${X_MFC_OUT} ${Y_MFC[0]}H300V${Y_U}H${x - 8}V334`;
const routeOut = (x: number) => `M${x + 5} 290V274H${x + 20}V${Y_D}H${MIX.x - MIX.r}`;
const DILUTE_2 = `M${X_MFC_OUT} ${Y_MFC[1]}H${MIX.x - 14}V${MIX.y - MIX.r + 2}`;
const DILUTE_3 = `M${X_MFC_OUT} ${Y_MFC[2]}H${MIX.x + 14}V${MIX.y - MIX.r + 2}`;
const TO_SENSOR = `M${MIX.x + MIX.r} ${MIX.y}H1072`;
const SUPPLY = `${GAS_IN}V${Y_MFC[2]}H150 M110 ${Y_MFC[1]}H150 M110 ${Y_MFC[0]}H150`;
// humidifier on MFC-2: dip tube in at x 708, out of the cap at x 722
const HUM = { x: 715, by: 204, w: 28, h: 46 };
const HUM_IN = `M${X_MFC_OUT} ${Y_MFC[1]}H690V150H708V${HUM.by - 8}`;
const HUM_OUT = `M722 ${HUM.by - HUM.h - 2}V150H740V${Y_MFC[1]}H${MIX.x - 14}V${MIX.y - MIX.r + 2}`;
const HUM_PIPE = `M690 ${Y_MFC[1]}V150H708V${HUM.by - 8} M722 ${HUM.by - HUM.h - 2}V150H740V${Y_MFC[1]}`;

// particle streams: route id, what it carries (c carrier, s sample, w humidified, m mixed)
const STREAMS: [string, string][] = [
  ['sup3', 'c'], ['sup2', 'c'], ['sup1', 'c'], ['in', 'c'], ['out', 's'],
  ['d2', 'c'], ['d2w', 'w'], ['d3', 'c'], ['sensor', 'm'],
];
const FIXED: Record<string, string> = {
  sup3: `${GAS_IN}V${Y_MFC[2]}H150`, sup2: `M110 ${Y_MFC[1]}H150`, sup1: `M110 ${Y_MFC[0]}H150`,
  d3: DILUTE_3, sensor: TO_SENSOR,
};
const SP = 13; // particle spacing
const SPEED = 40; // px per second
// the PC's screen: a live trace scrolling left; each exposure cycle rises, then decays in clean gas
const SCOPE = { x: 934, y: 450, w: 58, h: 29 };
const SCOPE_SPEED = 11; // trace px per second
const CYCLE = 36; // trace px per exposure cycle (first EXPO px: sample on)
const EXPO = 15;
const AMP: Record<number, number> = { 420: 0.55, 470: 0.95, 520: 0.7, 570: 1, 620: 0.62 };

// a valve on a vertical pipe; servo = automated (actuator beside it), otherwise a hand-wheel
const valveV = (x: number, y: number, state: string, servo: boolean, data = '') =>
  `<g class="valve ${state}"${data}>` +
  (servo
    ? K.rect(x + 6, y - 5, 9, 10, 2, 'il-sh2') + K.path(`M${x + 15} ${y}h3`, 'il-lnt')
    : K.path(`M${x + 6} ${y}h5`, 'il-ln') + K.circ(x + 15, y, 5.5, 'il-sh2') + K.path(`M${x + 15} ${y - 5.5}v11M${x + 9.5} ${y}h11`, 'il-lnt')) +
  K.rect(x - 7, y - 7.5, 14, 15, 3.5, 'il-pa') +
  K.path(`M${x} ${y - 4.5}V${y + 4.5}`, 'v-open') +
  K.path(`M${x - 4.5} ${y}H${x + 4.5}`, 'v-closed') +
  '</g>';

// a valve on a horizontal pipe (the two mains), servo above
const valveH = (x: number, y: number) =>
  `<g class="valve open">` +
  K.rect(x - 5, y - 17, 10, 9, 2, 'il-sh2') +
  K.rect(x - 7.5, y - 7, 15, 14, 3.5, 'il-pa') +
  K.path(`M${x - 4.5} ${y}H${x + 4.5}`, 'v-open') +
  '</g>';

const bottleShape = (cx: number, by: number, w: number, h: number) => {
  const x = cx - w / 2, top = by - h;
  return {
    glass: `M${x} ${by - 6}V${top + 16}Q${x} ${top + 9} ${cx - 7} ${top + 7}V${top}H${cx + 7}V${top + 7}Q${x + w} ${top + 9} ${x + w} ${top + 16}V${by - 6}Q${x + w} ${by} ${x + w - 6} ${by}H${x + 6}Q${x} ${by} ${x} ${by - 6}Z`,
    liquid: `M${x + 2.5} ${by - h * 0.45}H${x + w - 2.5}V${by - 6}Q${x + w - 2.5} ${by - 2.5} ${x + w - 7} ${by - 2.5}H${x + 7}Q${x + 2.5} ${by - 2.5} ${x + 2.5} ${by - 6}Z`,
    top,
  };
};

function build(stage: HTMLElement) {
  const bottle = (n: number, x: number) => {
    const b = bottleShape(x, B_BOT, 30, B_H);
    return `
    <g class="bottle" data-n="${n}" data-x="${x}" tabindex="0" role="button" aria-label="${L('样品瓶', 'Sample bottle')} ${n}">
      <rect class="hit" x="${x - 22}" y="244" width="52" height="128" />
      ${K.shadow(x, B_BOT + 2, 21, 3.5)}
      <path class="glass il-glass" d="${b.glass}" />
      <path class="liquid" d="${b.liquid}" />
      ${K.rect(x - 11, b.top + 18, 4, B_H * 0.38, 2, 'il-hl', ' style="stroke:none"')}
      ${K.rect(x - 10, b.top - 7, 20, 9, 2.5, 'il-dk')}
      <g class="bubbles">
        <circle cx="${x - 8}" cy="${B_BOT - 9}" r="2.8" style="animation-delay:0s" />
        <circle cx="${x - 5}" cy="${B_BOT - 9}" r="2.2" style="animation-delay:.45s" />
        <circle cx="${x - 10}" cy="${B_BOT - 9}" r="2.5" style="animation-delay:.9s" />
      </g>
      ${valveV(x - 8, 255, 'closed', true)}
      ${valveV(x + 20, 362, 'closed', true)}
    </g>`;
  };

  // branches 1 and 7: real sample bottles too, but on hand-turned valves the software does not drive
  const manual = (x: number) => {
    const c = x + 8; // bottle centre: dip tube at x, outlet at c + 5, same plumbing as the others
    const b = bottleShape(c, B_BOT, 30, B_H);
    return `
    <g class="manual">
      <path class="pipe" d="M${x} ${Y_U}V334 M${c + 5} 290V274H${c + 20}V${Y_D}" />
      ${K.shadow(c, B_BOT + 2, 21, 3.5)}
      <path class="il-glass" d="${b.glass}" />
      <path class="liquid" d="${b.liquid}" />
      ${K.rect(c - 11, b.top + 18, 4, B_H * 0.38, 2, 'il-hl', ' style="stroke:none"')}
      ${K.rect(c - 10, b.top - 7, 20, 9, 2.5, 'il-dk')}
      ${valveV(x, 255, 'closed', false)}${valveV(c + 20, 362, 'closed', false)}
    </g>`;
  };

  // three sensor chips on the board inside the thermostatic chamber
  const chip = (x: number) =>
    K.rect(x - 16, 346, 32, 60, 4, 'il-sh') +
    K.rect(x - 10, 352, 20, 4, 1.5, 'il-mut') +
    K.circ(x, MIX.y, 10, 'il-pa') + K.circ(x, MIX.y, 6, 'il-bl') +
    [0, 1, 2, 3].map((i) => K.rect(x - 11 + i * 6, 395, 4, 7, 1, 'il-af')).join('');

  // manual 8-way mixer: round body, 8 port holes, lever handle
  const mixer = () =>
    K.shadow(MIX.x, MIX.y + 30, 30, 4) +
    Array.from({ length: 8 }, (_, i) =>
      K.g(`rotate(${i * 45 + 22.5} ${MIX.x} ${MIX.y})`, K.rect(MIX.x - 2.5, MIX.y - MIX.r - 1, 5, 6, 1.2, 'il-sh2')),
    ).join('') +
    K.circ(MIX.x, MIX.y, MIX.r - 3, 'il-pa') +
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i * 45 + 22.5) * Math.PI) / 180;
      return K.circ(+(MIX.x + 16 * Math.sin(a)).toFixed(1), +(MIX.y - 16 * Math.cos(a)).toFixed(1), 2.2, 'il-mut');
    }).join('') +
    K.g(`rotate(-40 ${MIX.x} ${MIX.y})`, K.rect(MIX.x - 3.5, MIX.y - 34, 7, 34, 3.5, 'il-dk')) +
    K.circ(MIX.x, MIX.y, 7, 'il-sh2') + K.circ(MIX.x, MIX.y, 2, 'il-dk');

  const hb = bottleShape(HUM.x, HUM.by, HUM.w, HUM.h); // optional humidifier on MFC-2
  const humid = `
    <g class="humid" tabindex="0" role="button" aria-label="${L('加湿瓶（MFC-2 支路）', 'Humidifier (MFC-2 line)')}" aria-pressed="false">
      <rect class="hit" x="${HUM.x - 24}" y="${hb.top - 14}" width="48" height="${HUM.h + 24}" />
      ${K.shadow(HUM.x, HUM.by + 2, 20, 3.5)}
      <path class="glass il-glass" d="${hb.glass}" />
      <path class="liquid water" d="${hb.liquid}" />
      ${K.rect(HUM.x - 10, hb.top + 18, 4, HUM.h * 0.36, 2, 'il-hl', ' style="stroke:none"')}
      ${K.rect(HUM.x - 10, hb.top - 7, 20, 9, 2.5, 'il-dk')}
      <g class="bubbles">
        <circle cx="706" cy="${HUM.by - 9}" r="2.6" style="animation-delay:0s" />
        <circle cx="709" cy="${HUM.by - 9}" r="2" style="animation-delay:.45s" />
        <circle cx="704" cy="${HUM.by - 9}" r="2.3" style="animation-delay:.9s" />
      </g>
    </g>`;

  stage.innerHTML = `
  <svg xmlns="${NS}" viewBox="20 40 1080 470" role="img" aria-label="${L('iMSS 气路示意图', 'iMSS gas line')}">
    <style>${K.STYLE}</style>
    <rect class="il-panel" x="20" y="40" width="1080" height="470" rx="14" />
    <!-- plates -->
    ${K.rect(285, 205, 433, 190, 12, 'il-card')}
    ${K.rect(752, 330, 96, 100, 12, 'il-card')}
    <!-- thermostatic chamber -->
    ${K.shadow(963, 438, 96, 6)}
    ${K.rect(872, 316, 182, 116, 12, 'il-al')}
    ${K.rect(886, 330, 142, 88, 6, 'il-pa')}
    ${K.rect(1039.5, 326, 5, 30, 2.5, 'il-pa')}${K.rect(1040.8, 336, 2.4, 20, 1.2, 'il-rf')}${K.circ(1042, 360, 5.5, 'il-rf')}
    ${[1, 2, 3, 4, 5, 6].map((i) => K.path(`M${876 + i * 25} 425v4`, 'il-lnt')).join('')}
    <!-- signal wiring (thin) -->
    <g class="wire">
      <path d="M214 91V108 M214 146V163 M214 201V222" />
      <path d="M180 272V490H912V466H928" />
      <path d="M498 395V440 M546 460H580V490" />
      <path d="M963 432V444" />
    </g>
    <!-- static gas network -->
    <path class="pipe" d="${SUPPLY}" />
    <path class="pipe" d="${routeIn(BOTTLES[0].x)}" />
    <path class="pipe" d="M300 ${Y_U}H${MANUAL[1] + 12} M${MANUAL[0] + 28} ${Y_D}H${MIX.x - MIX.r}" />
    <path class="pipe" d="${DILUTE_2}" /><path class="pipe" d="${DILUTE_3}" />
    <path class="pipe" d="${TO_SENSOR}" />
    ${BOTTLES.map((b) => `<path class="pipe" d="M${b.x - 8} ${Y_U}V334 M${b.x + 5} 290V274H${b.x + 20}V${Y_D}" />`).join('')}
    <!-- humidifier branch on MFC-2 (dashed while bypassed) -->
    <path class="pipe hum-pipe" d="${HUM_PIPE}" />
    <!-- live gas: tinted pipes (paths set by setRoute), then the particles -->
    <g class="live">
      ${STREAMS.map(([r, k]) => `<path data-r="${r}" data-k="${k}" d="${FIXED[r] ?? ''}" />`).join('')}
    </g>
    <g class="particles"></g>
    ${humid}
    ${MANUAL.map(manual).join('')}
    ${BOTTLES.map((b) => bottle(b.n, b.x)).join('')}
    <!-- master valves -->
    ${valveH(325, Y_U)}${valveH(728, Y_D)}
    ${mixer()}
    <!-- N2 cylinder with regulator -->
    ${K.cylinder(62, 452, 150, 44)}
    <!-- MFCs and the NI chassis that drives them -->
    ${Y_MFC.map((y) => K.mfc(150, y - 17, 80, 34)).join('')}
    ${K.cdaq(146, 222, 84, 44, 4)}
    <!-- sensor chips -->
    ${[920, 963, 1006].map(chip).join('')}
    ${K.arrowHead(1088, Y_D, 0, 'il-bf', 11)}
    <!-- Arduino valve controller, PC -->
    ${K.arduino(452, 440, 94, 40)}
    <!-- a few labels -->
    ${K.tx(62, 480, 'N₂')}${K.tx(246, 58, L('流量控制器', 'Flow controllers'), 'start')}${K.tx(340, 222, L('选择阀 · 样品瓶', 'Selector valves · samples'), 'start')}
    ${K.tx(694, 192, L('加湿瓶', 'Humidifier'), 'end')}${K.tx(800, 450, L('混合阀', 'Mixer'))}${K.tx(963, 306, L('恒温箱 · 传感器', 'Thermostat · sensors'))}
    ${K.tx(436, 466, 'Arduino', 'end')}${K.tx(1004, 472, L('电脑', 'PC'), 'start')}
    ${K.pc(928, 444, 70)}
    ${K.rect(SCOPE.x, SCOPE.y, SCOPE.w, SCOPE.h + 0.4, 3, 'il-screen')}
    <path class="scope-grid" d="M${SCOPE.x + 3} ${SCOPE.y + SCOPE.h - 4}H${SCOPE.x + SCOPE.w - 3}" />
    <polyline class="scope" points="" />
  </svg>`;
}

type Stream = { path: SVGPathElement; kind: string; seed: number; len: number; dots: SVGCircleElement[]; tags: number[] };
type Rig = {
  stage: HTMLElement; x: number; humid: boolean; streams: Stream[]; t: number; draw: () => void;
  trace: number[]; tracePos: number; // signal history (one value per trace px), px written so far
};

// signal value for trace px k with the sample routed now (amplitude a): exposure rise, then decay
function signalAt(k: number, a: number) {
  const p = ((k % CYCLE) + CYCLE) % CYCLE;
  const peak = 1 - Math.exp(-EXPO / 3.6);
  const v = p < EXPO ? 1 - Math.exp(-p / 3.6) : peak * Math.exp(-(p - EXPO) / 4);
  return a * v;
}

function drawScope(rig: Rig) {
  const want = Math.floor((rig.t / SPEED) * SCOPE_SPEED);
  const a = AMP[rig.x] ?? 0.8;
  while (rig.tracePos < want) rig.trace.push(signalAt(rig.tracePos++, a));
  const n = SCOPE.w - 6;
  if (rig.trace.length > n) rig.trace.splice(0, rig.trace.length - n);
  const base = SCOPE.y + SCOPE.h - 4;
  const pts = rig.trace.map((v, i) => `${SCOPE.x + 3 + i + (n - rig.trace.length)},${(base - v * (SCOPE.h - 9)).toFixed(1)}`);
  rig.stage.querySelector('.scope')?.setAttribute('points', pts.join(' '));
}

const hash = (j: number) => {
  const v = Math.sin(j * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// what particle j of a stream is: N2 (plain), sample vapour (s) or water vapour (w)
function particle(kind: string, j: number, humid: boolean) {
  const h = hash(j);
  if (kind === 's') return h < 0.8 ? 'pt s' : 'pt';
  if (kind === 'w') return h < 0.6 ? 'pt w' : 'pt';
  if (kind === 'm') return h < 0.27 ? 'pt s' : humid && h < 0.47 ? 'pt w' : 'pt';
  return 'pt';
}

function setRoute(rig: Rig) {
  const { stage, x, humid } = rig;
  const d: Record<string, string> = {
    in: routeIn(x), out: routeOut(x),
    d2: humid ? HUM_IN : DILUTE_2, d2w: humid ? HUM_OUT : '',
  };
  for (const st of rig.streams) {
    const r = st.path.dataset.r!;
    if (r in d) st.path.setAttribute('d', d[r]);
    st.len = st.path.getAttribute('d') ? st.path.getTotalLength() : 0;
    st.tags.fill(NaN);
  }
  for (const b of stage.querySelectorAll<SVGGElement>('.bottle')) {
    const on = Number(b.dataset.x) === x;
    b.classList.toggle('sel', on);
    b.setAttribute('aria-pressed', String(on));
    for (const v of b.querySelectorAll('.valve')) {
      v.classList.toggle('open', on);
      v.classList.toggle('closed', !on);
    }
  }
  const h = stage.querySelector<SVGGElement>('.humid');
  h?.classList.toggle('on', humid);
  h?.setAttribute('aria-pressed', String(humid));
  stage.querySelector('.hum-pipe')?.classList.toggle('optional', !humid);
  stage.querySelector('svg')?.classList.toggle('humid-on', humid);
  rig.draw();
}

function streamsOf(stage: HTMLElement): Stream[] {
  return [...stage.querySelectorAll<SVGPathElement>('.live path')].map((path, i) => ({
    path, kind: path.dataset.k!, seed: i * 1000, len: 0, dots: [], tags: [],
  }));
}

// place every particle for the current time t (px travelled)
function drawParticles(rig: Rig) {
  const layer = rig.stage.querySelector<SVGGElement>('.particles')!;
  const base = Math.floor(rig.t / SP);
  const frac = rig.t - base * SP;
  for (const st of rig.streams) {
    const n = Math.ceil(st.len / SP) + 1;
    while (st.dots.length < n) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', '2.5');
      layer.appendChild(c);
      st.dots.push(c);
      st.tags.push(NaN);
    }
    st.dots.forEach((c, i) => {
      const s = frac + i * SP;
      if (i >= n || s > st.len || st.len <= 0) {
        c.setAttribute('visibility', 'hidden');
        return;
      }
      const p = st.path.getPointAtLength(s);
      c.setAttribute('cx', p.x.toFixed(1));
      c.setAttribute('cy', p.y.toFixed(1));
      c.removeAttribute('visibility');
      const j = base - i;
      if (st.tags[i] !== j) {
        st.tags[i] = j;
        c.setAttribute('class', particle(st.kind, j + st.seed, rig.humid));
      }
    });
  }
}

const still = matchMedia('(prefers-reduced-motion: reduce)');

for (const fig of document.querySelectorAll<HTMLElement>('figure.rig')) {
  const stage = fig.querySelector<HTMLElement>('.rig-stage');
  if (!stage) continue;
  build(stage);
  const rig: Rig = {
    stage, x: Number(fig.dataset.start ?? 470), humid: fig.dataset.humid === 'on',
    streams: streamsOf(stage), t: ((SCOPE.w - 6) / SCOPE_SPEED) * SPEED, trace: [], tracePos: 0, // screen starts full
    draw: () => {
      drawParticles(rig);
      drawScope(rig);
    },
  };
  setRoute(rig);

  const onKey = (pick: () => void) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick();
    }
  };
  for (const b of stage.querySelectorAll<SVGGElement>('.bottle')) {
    const pick = () => {
      rig.x = Number(b.dataset.x);
      setRoute(rig);
    };
    b.addEventListener('click', pick);
    b.addEventListener('keydown', onKey(pick));
  }
  const h = stage.querySelector<SVGGElement>('.humid');
  if (h) {
    const toggle = () => {
      rig.humid = !rig.humid;
      setRoute(rig);
    };
    h.addEventListener('click', toggle);
    h.addEventListener('keydown', onKey(toggle));
  }

  // animate only while visible, and not at all under reduced motion
  let visible = false;
  let last = 0;
  const frame = (now: number) => {
    if (!visible || still.matches) return;
    rig.t += (Math.min(now - (last || now), 50) / 1000) * SPEED;
    last = now;
    rig.draw();
    requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => {
    const was = visible;
    visible = e.isIntersecting;
    if (visible && !was) {
      last = 0;
      requestAnimationFrame(frame);
    }
  }).observe(stage);
}
